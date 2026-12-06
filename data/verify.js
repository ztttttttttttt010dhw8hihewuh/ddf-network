// Run with: node data/verify.js
// Checks the schema of data/ddf_network.js and prints counts plus every
// low/medium-confidence row. Exits with code 1 if any check fails.
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, 'ddf_network.js'), 'utf8');
const window = {};
new Function('window', src)(window);
const D = window.DDF_DATA;

const errors = [];
const warn = [];
const isUrl = (s) => typeof s === 'string' && /^https?:\/\/\S+$/.test(s);
const CONF = ['high', 'medium', 'low'];
const STRUCT = ['pooled', 'co-funded'];
const KINDS = Object.keys(D.meta.amount_kinds);

if (!D || !Array.isArray(D.programs) || !Array.isArray(D.funders)) {
  console.error('FAIL: DDF_DATA.programs / funders missing');
  process.exit(1);
}

// --- funders ---
const funderIds = new Map();
const funderNames = new Map();
for (const f of D.funders) {
  for (const k of ['id', 'name', 'label']) {
    if (!f[k] || typeof f[k] !== 'string') errors.push(`funder ${f.id}: missing ${k}`);
  }
  if (funderIds.has(f.id)) errors.push(`duplicate funder id: ${f.id}`);
  funderIds.set(f.id, f);
  const norm = f.name.toLowerCase().replace(/^the\s+/, '').replace(/[^a-z0-9]/g, '');
  if (funderNames.has(norm)) errors.push(`duplicate funder name: "${f.name}" vs "${funderNames.get(norm)}"`);
  funderNames.set(norm, f.name);
  if (!('website' in f)) errors.push(`funder ${f.id}: website key missing (use null)`);
  if (f.website !== null && !isUrl(f.website)) errors.push(`funder ${f.id}: bad website`);
  if (!('endowment' in f)) errors.push(`funder ${f.id}: endowment key missing (use null)`);
  if (f.endowment !== null) {
    if (typeof f.endowment.amount_usd !== 'number') errors.push(`funder ${f.id}: endowment.amount_usd not a number`);
    if (!isUrl(f.endowment.source)) errors.push(`funder ${f.id}: endowment has no source URL`);
    if (f.endowment.year === null) warn.push(`funder ${f.id}: endowment year unknown`);
  }
}
if (!funderIds.has(D.meta.ddf_id)) errors.push('DDF funder record missing');

// --- programs ---
const progIds = new Set();
const used = new Set();
let claims = 0;
for (const p of D.programs) {
  if (progIds.has(p.id)) errors.push(`duplicate program id: ${p.id}`);
  progIds.add(p.id);
  for (const k of ['id', 'name', 'area', 'structure', 'confidence', 'notes']) {
    if (!p[k] || typeof p[k] !== 'string') errors.push(`program ${p.id}: missing ${k}`);
  }
  if (!D.meta.areas.includes(p.area)) errors.push(`program ${p.id}: unknown area "${p.area}"`);
  if (!Number.isInteger(p.year) || p.year < 1990 || p.year > 2026) errors.push(`program ${p.id}: bad year`);
  if (!STRUCT.includes(p.structure)) errors.push(`program ${p.id}: bad structure`);
  if (!CONF.includes(p.confidence)) errors.push(`program ${p.id}: bad confidence`);
  if (!CONF.includes(p.area_confidence)) errors.push(`program ${p.id}: bad area_confidence`);
  if (p.amount_usd !== null) {
    if (typeof p.amount_usd !== 'number') errors.push(`program ${p.id}: amount not a number`);
    if (!KINDS.includes(p.amount_kind)) errors.push(`program ${p.id}: amount has no valid amount_kind`);
  }
  if (!('ddf_share_usd' in p)) errors.push(`program ${p.id}: ddf_share_usd key missing (use null)`);
  if (!Array.isArray(p.sources) || p.sources.length === 0 || !p.sources.every(isUrl)) {
    errors.push(`program ${p.id}: needs at least one valid source URL`);
  }
  if (!Array.isArray(p.funders) || p.funders.length < 2) errors.push(`program ${p.id}: needs 2+ funders`);
  const seen = new Set();
  for (const c of p.funders || []) {
    claims++;
    if (!funderIds.has(c.id)) errors.push(`program ${p.id}: unknown funder id "${c.id}"`);
    if (seen.has(c.id)) errors.push(`program ${p.id}: funder "${c.id}" listed twice`);
    seen.add(c.id);
    used.add(c.id);
    if (!isUrl(c.source)) errors.push(`program ${p.id}: claim for "${c.id}" has no source URL`);
    if (c.confidence && !CONF.includes(c.confidence)) errors.push(`program ${p.id}: bad claim confidence for ${c.id}`);
  }
  if (!seen.has(D.meta.ddf_id)) errors.push(`program ${p.id}: DDF is not listed as a funder`);
}
for (const id of funderIds.keys()) if (!used.has(id)) errors.push(`funder ${id} is not used by any program`);

// --- report ---
const withEndow = D.funders.filter((f) => f.endowment).length;
console.log('Programs:              ', D.programs.length);
console.log('Funders (incl. DDF):   ', D.funders.length);
console.log('Funder-program claims: ', claims);
console.log('Funders with endowment:', withEndow, '/', D.funders.length);
console.log('Funders with website:  ', D.funders.filter((f) => f.website).length, '/', D.funders.length);
console.log('Programs with amount:  ', D.programs.filter((p) => p.amount_usd !== null).length, '/', D.programs.length);
console.log('Programs with DDF share:', D.programs.filter((p) => p.ddf_share_usd !== null).length, '/', D.programs.length);

console.log('\n--- Programs with medium/low confidence ---');
for (const p of D.programs) if (p.confidence !== 'high') console.log(`[${p.confidence}] ${p.name}: ${p.notes}`);
console.log('\n--- Program areas with medium/low confidence ---');
for (const p of D.programs) if (p.area_confidence !== 'high') console.log(`[${p.area_confidence}] ${p.name} -> ${p.area}`);
console.log('\n--- Funder claims with medium/low confidence ---');
for (const p of D.programs) for (const c of p.funders) {
  if (c.confidence && c.confidence !== 'high') console.log(`[${c.confidence}] ${funderIds.get(c.id).name} -> ${p.name}: ${c.note || ''}`);
}
if (warn.length) { console.log('\n--- Warnings ---'); warn.forEach((w) => console.log(w)); }

if (errors.length) {
  console.log('\n--- ERRORS ---');
  errors.forEach((e) => console.log(e));
  console.log(`\nFAIL: ${errors.length} error(s)`);
  process.exit(1);
}
console.log('\nPASS: all schema checks passed');
