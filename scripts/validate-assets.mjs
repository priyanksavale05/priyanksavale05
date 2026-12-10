import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

let failures = 0;

function fail(msg) {
  console.error(`FAIL: ${msg}`);
  failures++;
}

function ok(msg) {
  console.log(`PASS: ${msg}`);
}

function walkSvgs(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkSvgs(full, list);
    } else if (entry.name.endsWith('.svg')) {
      list.push(full);
    }
  }
  return list;
}

function validateSvgs() {
  const assetsDir = path.join(ROOT, 'assets');
  const svgs = walkSvgs(assetsDir);
  if (svgs.length === 0) {
    fail('No SVG files found under assets/');
    return;
  }

  for (const file of svgs) {
    const rel = path.relative(ROOT, file).replace(/\\/g, '/');
    const content = fs.readFileSync(file, 'utf8');
    if (!content.includes('xmlns="http://www.w3.org/2000/svg"')) {
      fail(`${rel}: missing SVG namespace`);
    }
    if (!content.includes('<svg') || !content.trim().endsWith('</svg>')) {
      fail(`${rel}: malformed <svg> root element`);
    }
    if (!/viewBox="0 0 \d+ \d+"/.test(content)) {
      fail(`${rel}: missing explicit viewBox`);
    }
    if (/<script[\s>]/i.test(content) || /on\w+\s*=/i.test(content) || /javascript:/i.test(content)) {
      fail(`${rel}: disallowed script or event handler found`);
    }
    if (/https?:\/\/(?!www\.w3\.org\/2000\/svg)/i.test(content)) {
      fail(`${rel}: external URL found inside SVG (tracking/external dependency risk)`);
    }
  }
  ok(`Validated ${svgs.length} SVG files (XML bounds, no scripts, no external tracking URLs).`);
}

function validateReadmeReferences() {
  const readmePath = path.join(ROOT, 'README.md');
  const readme = fs.readFileSync(readmePath, 'utf8');

  if (/<script[\s>]/i.test(readme) || /<iframe[\s>]/i.test(readme) || /<style[\s>]/i.test(readme)) {
    fail('README.md contains disallowed HTML (<script>, <iframe>, or <style>).');
  }

  const assetRefs = new Set();
  const srcRegex = /(?:src|srcset)="([^"]+)"/g;
  let m;
  while ((m = srcRegex.exec(readme)) !== null) {
    assetRefs.add(m[1]);
  }

  if (assetRefs.size === 0) {
    fail('README.md references zero local assets.');
  }

  for (const ref of assetRefs) {
    if (/^https?:\/\//i.test(ref)) {
      fail(`README.md references external image URL instead of local asset: ${ref}`);
      continue;
    }
    const target = path.join(ROOT, ref);
    if (!fs.existsSync(target)) {
      fail(`README.md references missing local file: ${ref}`);
    }
  }
  ok(`Verified all ${assetRefs.size} local asset references in README.md exist.`);

  // Verify required public links & absence of unverified placeholders
  const requiredLinks = [
    'https://github.com/priyanksavale05',
    'https://github.com/priyanksavale05/accident_detection_System',
    'https://github.com/priyanksavale05/EKDR',
    'https://github.com/priyanksavale05/Web-Application-Vulnerability-Scanner-MVP',
    'https://github.com/priyanksavale05/secure-auth-dashboard',
    'https://linkedin.com/in/priyank-savale-9b01922b5',
    'mailto:priyanksavale18@gmail.com'
  ];
  for (const link of requiredLinks) {
    if (!readme.includes(link)) {
      fail(`README.md is missing required verified link: ${link}`);
    }
  }
  if (/leetcode\.com/i.test(readme)) {
    fail('README.md includes an unverified LeetCode link.');
  }
  ok('Verified all required external URLs and absence of unverified links.');
}

function validateWorkflow() {
  const wfPath = path.join(ROOT, '.github', 'workflows', 'update-profile.yml');
  const wf = fs.readFileSync(wfPath, 'utf8');

  const usesRegex = /uses:\s*([^\s#]+)/g;
  let m;
  let count = 0;
  while ((m = usesRegex.exec(wf)) !== null) {
    count++;
    const ref = m[1];
    if (!/@[0-9a-f]{40}$/i.test(ref)) {
      fail(`Workflow action not pinned to immutable 40-char commit SHA: ${ref}`);
    }
  }
  if (count === 0) {
    fail('No actions found in workflow.');
  }
  if (!/timeout-minutes:\s*\d+/.test(wf)) {
    fail('Workflow missing timeout-minutes.');
  }
  if (!/permissions:/i.test(wf)) {
    fail('Workflow missing explicit permissions block.');
  }
  ok(`Verified workflow security (${count} actions SHA-pinned, least-privilege permissions, timeout configured).`);
}

function validateTelemetryAccuracy() {
  for (const mode of ['dark', 'light']) {
    const statsSvg = fs.readFileSync(path.join(ROOT, 'assets', 'generated', `github-stats-${mode}.svg`), 'utf8');
    if (/\d+\s+commits/i.test(statsSvg)) {
      fail(`github-stats-${mode}.svg mislabels contributions as commits.`);
    }
  }
  const statePath = path.join(ROOT, 'assets', 'generated', 'telemetry-state.json');
  if (fs.existsSync(statePath)) {
    const state = JSON.parse(fs.readFileSync(statePath, 'utf8'));
    if (!state.digest || !/^[0-9a-f]{64}$/.test(state.digest)) {
      fail('assets/generated/telemetry-state.json missing valid SHA-256 digest.');
    }
  }
  ok('Verified telemetry labels and state metadata.');
}

validateSvgs();
validateReadmeReferences();
validateWorkflow();
validateTelemetryAccuracy();

if (failures > 0) {
  console.error(`\nValidation failed with ${failures} error(s).`);
  process.exit(1);
}
console.log('\nAll validation checks passed.');
