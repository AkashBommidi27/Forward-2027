import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = file => readFileSync(resolve(root, file), 'utf8');
const html = read('index.html');
const manifest = JSON.parse(read('manifest.webmanifest'));

test('HTML entrypoint loads existing local assets', () => {
  for (const file of ['app.css', 'app.js', 'icon.svg', 'manifest.webmanifest']) {
    assert.ok(existsSync(resolve(root, file)), `${file} must exist`);
    assert.ok(html.includes(`"${file}"`), `${file} must be referenced by index.html`);
  }
  assert.ok(html.includes('id="main"'), 'app mounting point must exist');
});

test('PWA manifest has a valid local start and icon', () => {
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.start_url.startsWith('./'), 'must be safe for GitHub Pages subpath');
  assert.ok(manifest.icons.length > 0);
  for (const icon of manifest.icons) assert.ok(existsSync(resolve(root, icon.src)));
});

test('service worker precaches the app shell', () => {
  const sw = read('sw.js');
  for (const file of ['index.html', 'app.css', 'app.js', 'manifest.webmanifest', 'icon.svg']) {
    assert.ok(sw.includes(`./${file}`), `${file} must be precached`);
  }
});

test('existing local data key and backup workflows remain defined', () => {
  const js = read('app.js');
  assert.ok(js.includes("forward2027-data-v1"), 'changing storage key requires migration');
  for (const fn of ['exportBackup', 'restoreFile', 'normalizeData']) {
    assert.ok(js.includes(`function ${fn}(`), `${fn} must remain defined`);
  }
});

test('publication documentation and contributor guidance exist', () => {
  for (const file of ['README.md', 'ROADMAP.md', 'CHANGELOG.md', 'AGENTS.md', 'CONTRIBUTING.md', 'docs/GIT_WORKFLOW.md']) {
    assert.ok(existsSync(resolve(root, file)), `${file} missing`);
  }
});
