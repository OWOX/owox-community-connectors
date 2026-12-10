#!/usr/bin/env node
// Checks every connector in connectors/ against the rules in CONTRIBUTING.md.
// Usage: npm run validate [-- --base <git ref>]
// With --base (CI passes the pull request's base branch), a connector whose manifest
// changed must also carry a higher version than on that ref.

import { existsSync, readdirSync, readFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const { Core } = require('@owox/connectors');

const ROOT = new URL('..', import.meta.url).pathname;
const CONNECTORS = join(ROOT, 'connectors');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const REQUIRED_SECTIONS = ['Tables', 'Parameters', 'Get the credentials', 'Changelog'];
const SECRET_NAME = /(key|token|secret|password)/i;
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
  return host.split('.').slice(-2).join('.');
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
    if (!/\]\(https:\/\/github\.com\/[A-Za-z0-9-]+\/?\)/.test(person)) {
      fail(where, `Author "${person.trim()}" has no GitHub profile link`);
    }
    for (const link of person.matchAll(/\]\((https?:\/\/[^)]*linkedin[^)]*)\)/g)) {
      if (!/^https:\/\/www\.linkedin\.com\/in\/[^/]+\/?$/.test(link[1])) {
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

  if (manifest.version !== '1.0') fail(where, '"version" must be "1.0" (the manifest format, not the connector version)');
  if (typeof manifest.name !== 'string' || manifest.name.replace(/_/g, '').toLowerCase() !== slug.replace(/-/g, '')) {
    fail(where, `"name" must be the folder name in PascalCase (got "${manifest.name}")`);
  }
  for (const key of ['title', 'description', 'docUrl']) {
    if (!manifest[key] || typeof manifest[key] !== 'string') fail(where, `"${key}" is missing`);
  }
  if (manifest.docUrl && !manifest.docUrl.startsWith('https://')) fail(where, '"docUrl" must use HTTPS');

  // Hosts the connector sends requests (and keys) to.
  const hosts = new Set();
  for (const url of [manifest.baseUrl, ...urlsIn(manifest.authentication ?? {})]) {
    if (typeof url !== 'string' || url.includes('{{')) continue;
    if (!url.startsWith('https://')) fail(where, `"${url}" must use HTTPS`);
    const host = hostOf(url);
    if (host) hosts.add(host);
  }
  if (!manifest.baseUrl) fail(where, '"baseUrl" is missing');
  for (const [name, node] of Object.entries(manifest.nodes ?? {})) {
    const paths = [node?.request?.path, node?.partitionRouter?.parent?.request?.path];
    for (const path of paths) {
      if (typeof path === 'string' && /^[a-z]+:\/\//i.test(path)) fail(where, `node "${name}" requests an absolute URL; use a path under baseUrl`);
    }
    if (!node?.overview) fail(where, `node "${name}" has no "overview"`);
  }

  // Secrets.
  const params = manifest.parameters ?? {};
  const authText = JSON.stringify(manifest.authentication ?? {});
  for (const [name, param] of Object.entries(params)) {
    const secret = Array.isArray(param.attributes) && param.attributes.includes('SECRET');
    const usedInAuth = authText.includes(`parameters.${name}`);
    if ((usedInAuth || SECRET_NAME.test(name)) && !secret) fail(where, `parameter "${name}" holds a key, so it needs "attributes": ["SECRET"]`);
    if (secret && param.default !== undefined) fail(where, `secret parameter "${name}" must have no default`);
    if (typeof param.default === 'string') {
      const value = param.default.trim();
      if (/^[0-9a-f]{20,}$/i.test(value) || /^[A-Za-z0-9_-]{32,}$/.test(value)) {
        fail(where, `parameter "${name}" defaults to an ID-like value "${value}"; remove account-specific defaults`);
      }
      const host = hostOf(value.includes('://') ? value : `https://${value}`);
      const looksLikeHost = /^(https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$)/i.test(value);
      if (looksLikeHost && host && !EXAMPLE_HOST.test(host) && ![...hosts].some(h => registrable(h) === registrable(host))) {
        fail(where, `parameter "${name}" defaults to the site "${value}"; use example.com or no default`);
      }
    }
  }
  for (const [pattern, label] of SECRET_SHAPES) {
    if (pattern.test(text)) fail(where, `contains ${label}`);
  }

  return { manifest, hosts: [...hosts], secrets: Object.keys(params).filter(n => params[n].attributes?.includes('SECRET')) };
}

function checkReadme(slug, readme, manifest) {
  const where = `connectors/${slug}/README.md`;
  const firstLine = readme.split('\n').find(l => l.trim()) ?? '';
  if (manifest?.title && firstLine.trim() !== `# ${manifest.title}`) fail(where, `the first line must be "# ${manifest.title}"`);

  const meta = metadata(readme, where);
  const parts = sections(readme);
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
  }

  const credentials = parts['Get the credentials'] ?? '';
  if ('Get the credentials' in parts && (credentials.trim().length < 200 || !/\]\(https:\/\//.test(credentials))) {
    fail(where, '"## Get the credentials" must give the steps and link to the provider\'s documentation');
  }

  if (meta && 'Changelog' in parts) {
    const first = (parts.Changelog.split('\n').find(l => l.startsWith('- ')) ?? '').trim();
    if (!first.startsWith(`- ${meta.version} · ${meta.updated} · `)) {
      fail(where, `the first Changelog line must start with "- ${meta.version} · ${meta.updated} · "`);
    }
  }
  return meta;
}

function checkAgainstBase(slug, manifestText, meta) {
  const where = `connectors/${slug}`;
  const oldManifest = gitShow(baseRef, `connectors/${slug}/manifest.json`);
  if (oldManifest === null || !meta) return;
  let same = false;
  try {
    same = JSON.stringify(JSON.parse(oldManifest)) === JSON.stringify(JSON.parse(manifestText));
  } catch {
    same = false;
  }
  const oldReadme = gitShow(baseRef, `connectors/${slug}/README.md`) ?? '';
  const oldVersion = /^\|\s*Version[\s\S]*?\n\|[-| ]+\|\n\|\s*([0-9.]+)\s*\|/m.exec(oldReadme)?.[1];
  if (!oldVersion) return;
  if (!same && compareVersions(meta.version, oldVersion) <= 0) {
    fail(where, `the manifest changed, so the version must be higher than ${oldVersion} on ${baseRef} (see "Versions" in CONTRIBUTING.md)`);
  }
}

// --- run ---
const slugs = readdirSync(CONNECTORS, { withFileTypes: true })
  .filter(d => d.isDirectory() && !d.name.startsWith('_') && !d.name.startsWith('.'))
  .map(d => d.name)
  .sort();

const rootReadme = readFileSync(join(ROOT, 'README.md'), 'utf8');
for (const listed of rootReadme.matchAll(/\]\(connectors\/([^/)]+)\/?\)/g)) {
  if (!slugs.includes(listed[1])) fail('README.md', `lists connectors/${listed[1]}/, which does not exist`);
}

for (const slug of slugs) {
  const dir = join(CONNECTORS, slug);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) fail(`connectors/${slug}`, 'the folder name must be lower case with hyphens');
  if (!rootReadme.includes(`](connectors/${slug}/)`)) fail('README.md', `the Connectors table does not link connectors/${slug}/`);
  const manifestPath = join(dir, 'manifest.json');
  const readmePath = join(dir, 'README.md');
  if (!existsSync(manifestPath)) fail(`connectors/${slug}`, 'manifest.json is missing');
  if (!existsSync(readmePath)) fail(`connectors/${slug}`, 'README.md is missing');
  if (!existsSync(manifestPath) || !existsSync(readmePath)) continue;

  const manifestText = readFileSync(manifestPath, 'utf8');
  const checked = checkManifest(slug, manifestText);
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
