#!/usr/bin/env node
// Checks every connector in connectors/ against the rules in CONTRIBUTING.md.
// Usage: npm run validate [-- --base <git ref>]
// With --base (CI passes the pull request's base branch), a connector whose manifest
// changed must also carry a higher version than on that ref.

import { existsSync, readdirSync, readFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const { Core } = require('@owox/connectors');

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CONNECTORS = join(ROOT, 'connectors');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const REQUIRED_SECTIONS = ['Tables', 'Parameters', 'Use this connector', 'Get the credentials', 'Changelog'];
// A parameter name that looks like a key: ApiKey, AccessKey, ApiToken, ClientSecret, Password.
// Not PageToken, SortKey, Keywords: those are not keys.
const looksLikeSecretName = name => {
  const n = name.toLowerCase().replace(/[-_]/g, '');
  return /(apikey|accesskey|secretkey|privatekey|secret|password|passwd)/.test(n)
    || (/token$/.test(n) && !/(page|next|continuation|cursor|sync)token$/.test(n))
    || n === 'key' || n === 'sid' || /^(licen[cs]e|pass(phrase)?|sessionid|sessiontoken)/.test(n);
};
// Header or query names that carry a credential.
const CRED_NAME = /(authorization|^x-auth|api[-_]?key|access[-_]?key|token|secret|password|passphrase|signature|cookie|^key$|^sid$|session|licen[cs]e|^auth([-_]?(key|token))?$)/i;
// Headers that never carry a key, such as an API version or revision (Klaviyo). Any other header that takes its value from a parameter
// treats that parameter as a key.
const PLAIN_HEADER = /^(accept(-[a-z]+)?|content-type|user-agent|[a-z-]*version|revision|x-request-id|prefer)$/i;
// Text an agent reads but a reviewer may not see on the rendered page: HTML comments,
// zero-width and direction characters, Unicode tag characters.
const HIDDEN_TEXT = /<!--|[\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]|[\u{E0000}-\u{E007F}]/u;
// The only files a connector folder may hold.
const CONNECTOR_FILES = ['manifest.json', 'README.md', 'CHANGELOG.md'];
// Manifest keys the parser ignores, with the key that was meant.
const WRONG_KEYS = { auth: 'authentication', queryParams: 'queryParameters', query: 'queryParameters', params: 'parameters', fieldPath: 'recordPath' };
const SECRET_SHAPES = [
  [/\[REDACTED\]/, 'a [REDACTED] placeholder'],
  [/Bearer\s+(?!\{\{)[A-Za-z0-9._~+/-]{16,}/, 'a literal Bearer token'],
  [/\b[sr]k_(live|test)_[A-Za-z0-9]{10,}/, 'a Stripe-style key'],
  [/\bsk-[A-Za-z0-9_-]{20,}/, 'an sk- API key'],
  [/\bgh[pousr]_[A-Za-z0-9]{20,}/, 'a GitHub token'],
  [/\bxox[abprs]-[A-Za-z0-9-]{10,}/, 'a Slack token'],
  [/\bAKIA[0-9A-Z]{16}\b/, 'an AWS access key'],
  [/\bAIza[0-9A-Za-z_-]{30,}/, 'a Google API key'],
  [/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/, 'a JWT'],
];
const EXAMPLE_HOST = /(^|\.)example\.(com|org|net)$/i;

const args = process.argv.slice(2);
const baseRef = args.includes('--base') ? args[args.indexOf('--base') + 1] : null;
if (args.includes('--base')) {
  if (!baseRef || baseRef.startsWith('--')) {
    console.error('--base needs a git ref');
    process.exit(2);
  }
  try {
    execFileSync('git', ['rev-parse', '--verify', `${baseRef}^{commit}`], { cwd: ROOT, stdio: 'ignore' });
  } catch {
    console.error(`--base: git does not know the ref "${baseRef}"`);
    process.exit(2);
  }
}

const errors = [];
const summary = [];
const fail = (where, message) => errors.push(`${where}: ${message}`);

function hostOf(url) {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
}

function registrable(host) {
  const labels = host.split('.');
  const keep = labels.length > 2 && /^(co|com|org|net|gov|ac|edu)$/.test(labels[labels.length - 2]) ? 3 : 2;
  return labels.slice(-keep).join('.');
}

const isLiteral = v => typeof v === 'string' && v.trim() !== '' && !v.includes('{{');
const paramRefs = v => [...String(v ?? '').matchAll(/parameters\.([A-Za-z0-9_]+)/g)].map(m => m[1]);

// Positions in an authentication block that carry a key, as [label, value] pairs.
// clientId, and username next to a password, are not keys.
function credentialPositions(auth, at = 'authentication', found = []) {
  if (!auth || typeof auth !== 'object') return found;
  const fields = ['password', 'clientSecret', 'refreshToken'];
  if (auth.type === 'basic' && auth.password === undefined) fields.push('username');
  for (const f of fields) if (auth[f] !== undefined) found.push([`${at}.${f}`, auth[f]]);
  if (auth.inject?.format !== undefined) found.push([`${at}.inject.format`, auth.inject.format]);
  for (const part of ['body', 'headers', 'queryParameters']) {
    for (const [k, v] of Object.entries(auth.exchange?.[part] ?? {})) found.push([`${at}.exchange.${part}.${k}`, v]);
  }
  for (const [branch, a] of Object.entries(auth.authenticators ?? {})) credentialPositions(a, `${at}.authenticators.${branch}`, found);
  return found;
}

// Collects every string under keys that name a URL, so authentication token URLs are found too.
function urlsIn(value, found = []) {
  if (Array.isArray(value)) value.forEach(v => urlsIn(v, found));
  else if (value && typeof value === 'object') {
    for (const [key, v] of Object.entries(value)) {
      if (typeof v === 'string' && /url$/i.test(key)) found.push(v);
      else urlsIn(v, found);
    }
  }
  return found;
}

function parseDate(text) {
  const m = /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (\d{4})$/.exec(text.trim());
  if (!m) return null;
  const date = new Date(Date.UTC(Number(m[3]), MONTHS.indexOf(m[1]), Number(m[2])));
  return date.getUTCDate() === Number(m[2]) ? date : null;
}

function compareVersions(a, b) {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] - pb[i];
  return 0;
}

function sections(readme) {
  const result = {};
  let current = null;
  for (const line of readme.split('\n')) {
    const heading = /^## (.+?)\s*$/.exec(line);
    if (heading) {
      current = heading[1];
      result[current] = '';
    } else if (current) result[current] += `${line}\n`;
  }
  return result;
}

// The metadata table right under the title: | Version | Updated | Author |.
function metadata(readme, where) {
  const head = readme.split(/^## /m)[0].split('\n');
  const at = head.findIndex(l => /^\|\s*Version\s*\|\s*Updated\s*\|\s*Author\s*\|\s*$/.test(l));
  if (at < 0 || !head[at + 2]) {
    fail(where, 'no "| Version | Updated | Author |" table under the title');
    return null;
  }
  const cells = head[at + 2].split('|').slice(1, -1).map(c => c.trim());
  const [version, updated, author] = cells;
  if (!/^\d+\.\d+\.\d+$/.test(version ?? '')) fail(where, `Version "${version}" is not MAJOR.MINOR.PATCH`);
  const date = parseDate(updated ?? '');
  if (!date) fail(where, `Updated "${updated}" is not a date written as "Mon D, YYYY"`);
  else if (date.getTime() > Date.now() + 36 * 3600 * 1000) fail(where, `Updated "${updated}" is in the future`);
  for (const person of (author ?? '').split(';')) {
    if (!/^[^·[\]()]*[A-Za-z][^·[\]()]*·/.test(person.trim())) fail(where, `Author "${person.trim()}" must start with a name, then " · " and the links`);
    const hasGitHub = /\]\(https:\/\/github\.com\/[A-Za-z0-9-]+\/?\)/.test(person);
    const hasLinkedIn = /\]\(https:\/\/([a-z]{2,3}|www)\.linkedin\.com\/in\/[^/)]+\/?\)/.test(person);
    if (!hasGitHub && !hasLinkedIn) {
      fail(where, `Author "${person.trim()}" has neither a GitHub nor a LinkedIn profile link`);
    }
    for (const link of person.matchAll(/\]\((https?:\/\/[^)]*linkedin[^)]*)\)/g)) {
      if (!/^https:\/\/([a-z]{2,3}|www)\.linkedin\.com\/in\/[^/]+\/?$/.test(link[1])) {
        fail(where, `LinkedIn link "${link[1]}" is not https://www.linkedin.com/in/<profile>/`);
      }
    }
  }
  return { version, updated };
}

function gitShow(ref, path) {
  try {
    return execFileSync('git', ['show', `${ref}:${path}`], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return null;
  }
}

// The address of the newest version of a connector manifest; the README button uses it too.
const manifestUrlOf = slug => `https://raw.githubusercontent.com/OWOX/owox-community-connectors/refs/heads/main/connectors/${slug}/manifest.json`;

function checkManifest(slug, text) {
  const where = `connectors/${slug}/manifest.json`;
  let manifest;
  try {
    manifest = JSON.parse(text);
  } catch (e) {
    fail(where, `not valid JSON: ${e.message}`);
    return null;
  }

  // The same parser and field schema the OWOX backend uses when you import a manifest.
  try {
    const model = new Core.ManifestParser().parse(text);
    const context = new Core.AbstractContext({
      source: { name: 'custom', config: {} },
      storage: { name: 'unused', config: {} },
      runConfig: {},
      env: { datamartId: null, runId: null },
    });
    new Core.DeclarativeSource(context, model).getFieldsSchema();
  } catch (e) {
    fail(where, `the OWOX connector engine rejects it: ${e.message}`);
  }

  if (Buffer.byteLength(text) > 120 * 1024) fail(where, 'the manifest is larger than 120 KiB, the OWOX limit');
  if (manifest.version !== '1.0') fail(where, '"version" must be "1.0" (the manifest format, not the connector version)');
  if (typeof manifest.name !== 'string' || !/^[A-Z][A-Za-z0-9]*$/.test(manifest.name) || manifest.name.toLowerCase() !== slug.replace(/-/g, '')) {
    fail(where, `"name" must be the folder name in PascalCase (got "${manifest.name}")`);
  }
  for (const key of ['title', 'description', 'docUrl']) {
    if (!manifest[key] || typeof manifest[key] !== 'string') fail(where, `"${key}" is missing`);
  }
  if (manifest.docUrl && !manifest.docUrl.startsWith('https://')) fail(where, '"docUrl" must use HTTPS');
  if (manifest.manifestUrl !== manifestUrlOf(slug)) fail(where, `"manifestUrl" must be ${manifestUrlOf(slug)}`);

  // Hosts the connector sends requests (and keys) to.
  const hosts = new Set();
  for (const url of [manifest.baseUrl, ...urlsIn(manifest.authentication ?? {})]) {
    if (typeof url !== 'string' || url.includes('{{')) continue;
    if (!url.startsWith('https://')) fail(where, `"${url}" must use HTTPS`);
    const host = hostOf(url);
    if (host) hosts.add(host);
  }
  if (!manifest.baseUrl) fail(where, '"baseUrl" is missing');
  const baseHost = hostOf(manifest.baseUrl ?? '');
  for (const h of hosts) {
    if (baseHost && registrable(h) !== registrable(baseHost)) {
      console.warn(`WARNING ${where}: sends requests to ${h}, a different domain from baseUrl ${baseHost}. The reviewer must confirm the provider documents it.`);
    }
  }

  // Keys the parser ignores: a typo there fails only at the first test.
  for (const [k] of Object.entries(manifest)) if (WRONG_KEYS[k]) fail(where, `the parser ignores "${k}"; the key is "${WRONG_KEYS[k]}"`);

  const tables = new Map();
  for (const [name, node] of Object.entries(manifest.nodes ?? {})) {
    for (const k of Object.keys(node ?? {})) if (WRONG_KEYS[k]) fail(where, `node "${name}": the parser ignores "${k}"; the key is "${WRONG_KEYS[k]}"`);
    for (const k of Object.keys(node?.request ?? {})) if (WRONG_KEYS[k]) fail(where, `node "${name}": the parser ignores request.${k}; the key is "${WRONG_KEYS[k]}"`);
    const paths = [node?.request?.path, node?.partitionRouter?.parent?.request?.path, node?.retriever?.submit?.path, node?.retriever?.poll?.path];
    for (const path of paths) {
      if (typeof path === 'string' && !/^\/(?!\/)/.test(path)) fail(where, `node "${name}": path "${path}" must start with one "/" and stay under baseUrl`);
    }
    if (!node?.overview) fail(where, `node "${name}" has no "overview"`);
    const fields = Object.keys(node?.fields ?? {});
    if (!Array.isArray(node?.uniqueKeys) || !node.uniqueKeys.length) fail(where, `node "${name}" has no "uniqueKeys"; OWOX does not publish it`);
    else for (const k of node.uniqueKeys) if (!fields.includes(k)) fail(where, `node "${name}": uniqueKeys lists "${k}", which is not one of its fields`);
    for (const [f, def] of Object.entries(node?.fields ?? {})) {
      if (def?.dataPath !== undefined && typeof def.dataPath !== 'string') fail(where, `node "${name}", field "${f}": "dataPath" must be a dot-separated string`);
    }
    const table = node?.destinationName ?? name;
    if (tables.has(table)) fail(where, `nodes "${tables.get(table)}" and "${name}" write the same table "${table}"`);
    tables.set(table, name);
  }

  // Secrets.
  const params = manifest.parameters ?? {};
  const isSecret = name => Array.isArray(params[name]?.attributes) && params[name].attributes.includes('SECRET');
  const keyParams = new Set();
  for (const [label, value] of credentialPositions(manifest.authentication)) {
    if (isLiteral(value) && !/\{\{\s*auth\./.test(value)) fail(where, `${label} holds a literal value; refer to a SECRET parameter`);
    paramRefs(value).forEach(n => keyParams.add(n));
  }
  for (const [name, node] of Object.entries(manifest.nodes ?? {})) {
    for (const part of ['headers', 'queryParameters']) {
      for (const [k, v] of Object.entries(node?.request?.[part] ?? {})) {
        const viaHeader = part === 'headers' && !PLAIN_HEADER.test(k) && paramRefs(v).length > 0;
        if (!viaHeader && (!CRED_NAME.test(k) || /(page|next|cursor|continuation|sync)[-_]?token/i.test(k))) continue;
        if (isLiteral(v)) fail(where, `node "${name}" sends a literal value in ${part}.${k}; use a SECRET parameter`);
        paramRefs(v).forEach(n => keyParams.add(n));
      }
    }
    for (const t of node?.transformations ?? []) {
      for (const n of paramRefs(t?.value)) if (isSecret(n)) fail(where, `node "${name}" writes the key parameter "${n}" into a field`);
    }
  }
  for (const [name, param] of Object.entries(params)) {
    if (!param || typeof param !== 'object') {
      fail(where, `parameter "${name}" must be an object`);
      continue;
    }
    const secret = isSecret(name);
    if (!secret && keyParams.has(name)) fail(where, `parameter "${name}" is sent as a credential, so it needs "attributes": ["SECRET"]`);
    else if (!secret && looksLikeSecretName(name)) fail(where, `parameter "${name}" looks like a key, so it needs "attributes": ["SECRET"]. If it is not a key, rename it so the name does not look like one.`);
    if (secret && param.default !== undefined) fail(where, `secret parameter "${name}" must have no default`);
    if (typeof param.default === 'string' || typeof param.default === 'number') {
      const value = String(param.default).trim();
      if (/^\d{6,}$/.test(value) || /^[0-9a-f]{20,}$/i.test(value) || /^(?=.*\d)(?=.*[A-Za-z])[A-Za-z0-9_-]{20,}$/.test(value)) {
        fail(where, `parameter "${name}" defaults to an ID-like value "${value}"; remove account-specific defaults`);
      }
      const looksLikeHost = /^(https?:\/\/|www\.)/i.test(value)
        || /^[a-z0-9-]+(\.[a-z0-9-]+)*\.(com|net|org|io|co|dev|app|ai|uk|de|fr|ua|eu|us|ca|au|nl|es|it|pl|br|in|jp)(:\d+)?(\/|$)/i.test(value);
      const host = looksLikeHost ? hostOf(value.includes('://') ? value : `https://${value}`) : null;
      if (host && !EXAMPLE_HOST.test(host) && ![...hosts].some(h => registrable(h) === registrable(host))) {
        fail(where, `parameter "${name}" defaults to the site "${value}"; use example.com or no default`);
      }
    }
  }
  for (const [pattern, label] of SECRET_SHAPES) {
    if (pattern.test(text)) fail(where, `contains ${label}`);
  }

  return { manifest, hosts: [...hosts], secrets: Object.keys(params).filter(isSecret) };
}

const UNSAFE_SVG = /<script|\son[a-z]+\s*=|<foreignObject|@import|<iframe|<embed|<object|href\s*=\s*["']\s*(?!#)[a-z]+:/i;

// Every local <img> must exist, and an SVG must not carry scripts or event handlers.
function checkImages(where, markdown, dir) {
  for (const m of markdown.matchAll(/<img[^>]*\ssrc="([^"]+)"/g)) {
    if (/^[a-z]+:/i.test(m[1])) continue;
    const file = join(dir, m[1]);
    if (!existsSync(file)) {
      fail(where, `image "${m[1]}" does not exist`);
      continue;
    }
    if (file.endsWith('.svg') && UNSAFE_SVG.test(readFileSync(file, 'utf8'))) {
      fail(where, `image "${m[1]}" contains a script, an event handler, embedded content or an external link`);
    }
  }
}

function checkReadme(slug, readme, manifest) {
  const where = `connectors/${slug}/README.md`;
  const firstLine = readme.split('\n').find(l => l.trim()) ?? '';
  const titleText = firstLine.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  if (manifest?.title && titleText !== `# ${manifest.title}`) fail(where, `the first line must be "# ${manifest.title}" (a logo <img> before the title is fine)`);
  checkImages(where, readme, join(CONNECTORS, slug));

  const meta = metadata(readme, where);
  const button = `[![Add to OWOX Data Marts](../../assets/add-to-owox-data-marts.svg)](https://app.owox.com/ui/none/connectors/builder/install?url=${manifestUrlOf(slug)})`;
  if (!readme.includes(button)) fail(where, `the "Add to OWOX Data Marts" button is missing or does not link to connectors/${slug}/manifest.json`);
  const parts = sections(readme.replace(/^```[\s\S]*?^```/gm, ''));
  for (const name of REQUIRED_SECTIONS) {
    if (!(name in parts)) fail(where, `section "## ${name}" is missing`);
  }

  if (manifest) {
    for (const node of Object.keys(manifest.nodes ?? {})) {
      if (!(parts.Tables ?? '').includes(`\`${node}\``)) fail(where, `"## Tables" does not list node \`${node}\``);
    }
    for (const param of Object.keys(manifest.parameters ?? {})) {
      if (!(parts.Parameters ?? '').includes(`\`${param}\``)) fail(where, `"## Parameters" does not list parameter \`${param}\``);
    }
    for (const row of (parts.Tables ?? '').matchAll(/^\|\s*`([^`]+)`\s*\|/gm)) {
      if (!(row[1] in (manifest.nodes ?? {}))) fail(where, `"## Tables" lists \`${row[1]}\`, which is not a node of the manifest`);
    }
  }

  const credentials = parts['Get the credentials'] ?? '';
  const needsKey = Boolean(manifest?.authentication) || Object.values(manifest?.parameters ?? {}).some(p => p?.attributes?.includes('SECRET'));
  if ('Get the credentials' in parts && needsKey && (credentials.trim().length < 200 || !/\]\(https:\/\//.test(credentials))) {
    fail(where, '"## Get the credentials" must give the steps (at least 200 characters) and link to the provider\'s documentation');
  }

  if ('Use this connector' in parts && !parts['Use this connector'].includes(`/tree/main/connectors/${slug}`)) {
    fail(where, `"## Use this connector" must give a prompt with the link https://github.com/OWOX/owox-community-connectors/tree/main/connectors/${slug}`);
  }
  if ('Changelog' in parts && !/\]\(CHANGELOG\.md\)/.test(parts.Changelog)) {
    fail(where, '"## Changelog" must link to [CHANGELOG.md](CHANGELOG.md)');
  }
  if (meta) checkChangelog(slug, meta);
  return meta;
}

// CHANGELOG.md: newest entry first, each "## <version> · <Mon D, YYYY> · <who>",
// with a "**Changed:**" line, and a "**Why:**" line in every entry but the oldest.
function checkChangelog(slug, meta) {
  const where = `connectors/${slug}/CHANGELOG.md`;
  const file = join(CONNECTORS, slug, 'CHANGELOG.md');
  if (!existsSync(file)) {
    fail(where, 'is missing: copy connectors/_template/CHANGELOG.md');
    return;
  }
  const entries = readFileSync(file, 'utf8').split(/^## /m).slice(1);
  if (!entries.length) {
    fail(where, 'has no entry: each starts with "## <version> · <date> · <who>"');
    return;
  }
  let previous = null;
  entries.forEach((entry, i) => {
    const heading = entry.split('\n')[0].trim();
    const m = /^(\d+\.\d+\.\d+) · (\S+ \d{1,2}, \d{4}) · (.*[A-Za-z].*)$/.exec(heading);
    if (!m) {
      fail(where, `heading "## ${heading}" must be "## <version> · <Mon D, YYYY> · <who>"`);
      return;
    }
    if (i === 0 && (m[1] !== meta.version || m[2] !== meta.updated)) {
      fail(where, `the newest entry is "${m[1]} · ${m[2]}", but the README says ${meta.version} · ${meta.updated}`);
    }
    if (previous && compareVersions(m[1], previous) >= 0) {
      fail(where, `${m[1]} comes after ${previous}: list versions newest first, each once`);
    }
    previous = m[1];
    if (!/\*\*Changed:\*\*\s*\S/.test(entry)) fail(where, `entry ${m[1]} has no "**Changed:**" line`);
    if (i < entries.length - 1 && !/\*\*Why:\*\*\s*\S/.test(entry)) fail(where, `entry ${m[1]} has no "**Why:**" line: say why the change was made`);
  });
}

function checkAgainstBase(slug, manifestText, meta) {
  const where = `connectors/${slug}`;
  const oldManifest = gitShow(baseRef, `connectors/${slug}/manifest.json`);
  if (oldManifest === null || !meta) return;
  const canonical = v => Array.isArray(v) ? v.map(canonical)
    : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canonical(v[k])])) : v;
  let same = false;
  try {
    same = JSON.stringify(canonical(JSON.parse(oldManifest))) === JSON.stringify(canonical(JSON.parse(manifestText)));
  } catch {
    same = false;
  }
  const oldReadme = gitShow(baseRef, `connectors/${slug}/README.md`) ?? '';
  const oldRow = /^\|\s*Version[\s\S]*?\n\|[-| :]+\|\n\|\s*([0-9.]+)\s*\|\s*([^|]+?)\s*\|/m.exec(oldReadme);
  if (!oldRow || !/^\d+\.\d+\.\d+$/.test(meta.version ?? '')) return;
  const [, oldVersion, oldUpdated] = oldRow;
  if (compareVersions(meta.version, oldVersion) < 0) fail(where, `the version went down from ${oldVersion} on ${baseRef} to ${meta.version}`);
  if (!same && compareVersions(meta.version, oldVersion) <= 0) {
    fail(where, `the manifest changed, so the version must be higher than ${oldVersion} on ${baseRef} (see "Versions" in CONTRIBUTING.md)`);
  }
  const oldDate = parseDate(oldUpdated);
  const newDate = parseDate(meta.updated ?? '');
  if (oldDate && newDate && newDate < oldDate) fail(where, `Updated "${meta.updated}" is earlier than "${oldUpdated}" on ${baseRef}`);
}

// --- run ---
const entries = readdirSync(CONNECTORS, { withFileTypes: true }).filter(d => d.name !== '_template');
for (const d of entries) {
  if (!d.isDirectory()) fail(`connectors/${d.name}`, 'only connector folders belong in connectors/');
  else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.name)) fail(`connectors/${d.name}`, 'the folder name must be lower case with hyphens (only _template is skipped)');
}
const slugs = entries
  .filter(d => d.isDirectory() && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.name))
  .map(d => d.name)
  .sort();

// Hidden text in any Markdown or JSON file of the repository.
const scanHidden = dir => {
  for (const d of readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.git'].includes(d.name)) continue;
    const path = join(dir, d.name);
    if (d.isDirectory()) scanHidden(path);
    else if (/\.(md|json)$/i.test(d.name) && d.name !== 'package-lock.json' && HIDDEN_TEXT.test(readFileSync(path, 'utf8'))) {
      fail(path.slice(ROOT.length), 'contains an HTML comment or invisible characters; write everything as visible text');
    }
  }
};
scanHidden(ROOT);

// Every icon, referenced or not.
const ICONS = join(ROOT, 'assets', 'icons');
if (existsSync(ICONS)) {
  for (const f of readdirSync(ICONS)) {
    if (f.endsWith('.svg') && UNSAFE_SVG.test(readFileSync(join(ICONS, f), 'utf8'))) {
      fail(`assets/icons/${f}`, 'contains a script, an event handler, embedded content or an external link');
    }
  }
}

const rootReadme = readFileSync(join(ROOT, 'README.md'), 'utf8');
checkImages('README.md', rootReadme, ROOT);
for (const listed of rootReadme.matchAll(/\]\(connectors\/([^/)]+)\/?\)/g)) {
  if (!slugs.includes(listed[1])) fail('README.md', `lists connectors/${listed[1]}/, which does not exist`);
}

const seenNames = new Map();
for (const slug of slugs) {
  const dir = join(CONNECTORS, slug);
  for (const f of readdirSync(dir)) {
    if (!CONNECTOR_FILES.includes(f)) fail(`connectors/${slug}/${f}`, `a connector folder holds only ${CONNECTOR_FILES.join(', ')}`);
  }
  if (!new RegExp(`\\]\\(connectors/${slug}/?\\)`).test(rootReadme)) fail('README.md', `the Connectors table does not link connectors/${slug}/`);
  const manifestPath = join(dir, 'manifest.json');
  const readmePath = join(dir, 'README.md');
  if (!existsSync(manifestPath)) fail(`connectors/${slug}`, 'manifest.json is missing');
  if (!existsSync(readmePath)) fail(`connectors/${slug}`, 'README.md is missing');
  if (!existsSync(manifestPath) || !existsSync(readmePath)) continue;

  const manifestText = readFileSync(manifestPath, 'utf8');
  const checked = checkManifest(slug, manifestText);
  const mname = checked?.manifest?.name;
  if (mname && seenNames.has(mname)) fail(`connectors/${slug}`, `manifest name "${mname}" is already used by connectors/${seenNames.get(mname)}`);
  if (mname) seenNames.set(mname, slug);
  const meta = checkReadme(slug, readFileSync(readmePath, 'utf8'), checked?.manifest);
  if (baseRef) checkAgainstBase(slug, manifestText, meta);
  summary.push({
    slug,
    version: meta?.version ?? '?',
    updated: meta?.updated ?? '?',
    nodes: Object.keys(checked?.manifest?.nodes ?? {}).length,
    hosts: checked?.hosts.join(', ') ?? '?',
    secrets: checked?.secrets.join(', ') || 'none',
  });
}

const table = [
  '| Connector | Version | Updated | Nodes | Sends requests to | Secret parameters |',
  '|---|---|---|---|---|---|',
  ...summary.map(s => `| ${s.slug} | ${s.version} | ${s.updated} | ${s.nodes} | ${s.hosts} | ${s.secrets} |`),
].join('\n');
console.log(table);
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Connectors\n\n${table}\n\nReview every host above: a connector sends its keys there.\n`);
}

if (errors.length) {
  console.error(`\n${errors.length} problem(s):`);
  for (const e of errors) console.error(`- ${e}`);
  process.exit(1);
}
console.log(`\nAll ${slugs.length} connector(s) pass.`);
