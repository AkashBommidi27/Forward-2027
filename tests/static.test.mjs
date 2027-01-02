import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = file => readFileSync(resolve(root, file), 'utf8');
const html = read('index.html');
const manifest = JSON.parse(read('manifest.webmanifest'));

// Dependency-free, static contract checks. Browser end-to-end tests are planned.
test('HTML entrypoint loads existing local assets', () => {
  for (const file of ['app.css', 'enhancements.css', 'design-system.css', 'editorial.css', 'blueprint.css', 'editorial.js', 'daily-questions.js', 'learning.js', 'app.js', 'companion.js', 'media.js', 'cloud-config.js', 'cloud.js', 'icon.svg', 'manifest.webmanifest']) {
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
  for (const file of ['index.html', 'app.css', 'enhancements.css', 'design-system.css', 'editorial.css', 'blueprint.css', 'editorial.js', 'daily-questions.js', 'learning.js', 'app.js', 'companion.js', 'media.js', 'cloud-config.js', 'cloud.js', 'manifest.webmanifest', 'icon.svg']) {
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


test('privacy and assistant wiring stay explicitly scoped', () => {
  const js = read('app.js');
  const companion = read('companion.js');
  const html = read('index.html');
  assert.match(html, /Content-Security-Policy/);
  assert.match(html, /connect-src 'self' https:\/\/\*\.supabase\.co/);
  assert.ok(!html.includes('service_role'));
  assert.ok(html.includes('cloud.js'));
  assert.ok(js.includes('window.ForwardAPI'));
  assert.ok(js.includes("'notes'"));
  assert.ok(companion.includes('function renderNotes()'));
  assert.ok(companion.includes('function execute(text)'));
  assert.ok(!companion.includes('eval('));
  assert.ok(!companion.includes('new Function('));
});


test('repository uses Vercel as the sole automated production host', () => {
 assert.equal(existsSync(resolve(root, '.github/workflows/deploy-pages.yml')), false, 'obsolete Pages Action should be removed');
 const readme=read('README.md');
 assert.match(readme, /only configured production host/);
 assert.ok(!readme.includes('backend deployment required'));
});

test('settings distinguish offline guest data from private cloud accounts', () => {
 const app=read('app.js');
 assert.match(app, /Signed-in accounts synchronize to a private cloud workspace/);
 assert.ok(!app.includes('There is no cloud sync or user account in this version.'));
});

test('Quiet Momentum visual layer ships in PWA and Vercel and supports both themes',()=>{
 const css=read('design-system.css');
 const sw=read('sw.js');
 const build=read('scripts/build.mjs');
 assert.match(css,/Quiet Momentum visual system/);
 assert.match(html,/href="design-system\.css"/);
 assert.match(sw,/design-system\.css/);
 assert.match(build,/design-system\.css/);
 assert.match(css,/body\[data-theme='light'\]/);
 assert.match(css,/prefers-reduced-motion/);
 assert.match(css,/--sidebar-accent/);
 assert.match(sw,/forward-2027-v22/);
 assert.ok(!css.includes('@import'),'Do not introduce third-party font requests in a private offline-first app');
});

test('Blueprint ships locally hosted DM Sans and the directional icon offline', () => {
 const css=read('blueprint.css'),sw=read('sw.js'),build=read('scripts/build.mjs');
 for(const asset of ['blueprint.css','dm-sans-regular.ttf','dm-sans-bold.ttf']){
  assert.ok(existsSync(resolve(root,asset)));
  assert.ok(sw.includes('./'+asset));
  assert.ok(build.includes(asset));
 }
 assert.match(css,/font-family:'DM Sans'/);
 assert.ok(!css.includes('@import'));
 assert.ok(existsSync(resolve(root,'DM-Sans-OFL.txt')));
 assert.equal(manifest.start_url,'./index.html');
 assert.equal(manifest.theme_color,'#ffffff');
 assert.match(read('icon.svg'),/#164DCE/);
 assert.match(read('app.js'),/let visualDesign='blueprint',blueprintTheme='light'/);
});


test('Projects and UPSC workspaces are first-class, persistent routes', () => {
 const app=read('app.js'), html=read('index.html'), sw=read('sw.js');
 assert.match(app,/projects:renderProjects/);
 assert.match(app,/upsc:renderUpsc/);
 assert.match(app,/function createUpscData\(/);
 assert.match(app,/merged\.upsc=normalizeUpsc\(d\.upsc\)/);
 assert.match(app,/UPSC_COLLECTIONS/);
 assert.match(html,/id="nav-builder"/);
 assert.match(html,/BUILD & PREPARE/);
 assert.match(sw,/forward-2027-v22/);
});
test('Mobile goal actions wrap and task checkboxes stay compact', () => {
 const css=read('blueprint.css');
 assert.match(css,/managed-goal-actions\{display:flex;flex-wrap:wrap/);
 assert.match(css,/\.task-check\{min-width:30px;min-height:30px;width:30px;height:30px\}/);
 assert.match(css,/managed-goal-progress\{width:100%;min-width:0\}/);
});

test('Blueprint responsive polish removes duplicate actions and exposes goal editing', () => {
 const css=read('blueprint.css'), app=read('app.js');
 assert.match(css,/dashboard-blueprint \.dashboard-metrics\{display:none/);
 assert.match(css,/overflow-wrap:break-word/);
 assert.match(css,/reminder-row\{display:grid/);
 assert.match(css,/note-empty \.btn\{display:none/);
 assert.match(css,/\[hidden\]\{display:none!important\}/);
 assert.match(app,/class=\"dash-goal-edit\"/);
 assert.match(app,/class=\"reminder-actions\"/);
 assert.match(app,/Your journal is ready/);
 assert.match(app,/panel-sub">\$\{escapeHTML\(dayName\(d\)\)\}<\/div>/);
 assert.match(app,/aria-label=\"Edit goal:/);
});

test('Roadmap alignment, Focus stopwatch, UPSC analytics, Project time and Command search ship cleanly', () => {
 const app=read('app.js'), css=read('blueprint.css'), html=read('index.html');
 assert.match(app,/function roadmapGoalRow\(/);
 assert.match(app,/function formatClock\(/);
 assert.match(app,/function stopFocus\(/);
 assert.match(app,/function recordFocusSession\(/);
 assert.match(app,/function upscStudyChart\(/);
 assert.match(app,/function upscPaperProgressGrid\(/);
 assert.match(app,/data-kind="upsc-syllabus" data-id="/);
 assert.match(app,/data-action="focus-project"/);
 assert.match(app,/kind==='project-time'/);
 assert.match(app,/function openCommandSearch\(/);
 assert.match(html,/id="open-search"/);
 assert.match(css,/\.check-button\{min-width:32px;min-height:32px;width:32px;height:32px\}/);
 assert.doesNotMatch(css,/flex-wrap:nowrap;gap:5px;padding-top:8px;overflow-x:auto/);
});

test('Journal drafts, date-grouped timeline, sticky search fix, inline media/video and topbar progress ship cleanly', () => {
 const app=read('app.js'), media=read('media.js'), cloud=read('cloud.js'), html=read('index.html'), sql=read('supabase/migrations/20270102000100_forward_files_video.sql');
 assert.match(app,/forward2027-journal-draft-v1/);
 assert.match(app,/journal-draft-card/);
 assert.match(app,/journal-month-group/);
 assert.match(app,/journal-clear-search/);
 assert.match(app,/journal-attach-mount/);
 assert.match(media,/mountJournalModal/);
 assert.match(media,/refreshJournalAttachments/);
 assert.match(cloud,/VIDEO_LIMIT=25\*1024\*1024/);
 assert.match(sql,/video\/mp4/);
 assert.match(sql,/26214400/);
 assert.match(html,/header-year-fill/);
 assert.match(html,/topbar-year-fill/);
});

test('Home daily sparks bank ships offline with zero duplicates across all 365 days of 2027', async () => {
 const sw=read('sw.js'), html=read('index.html'), build=read('scripts/build.mjs');
 assert.ok(html.includes('daily-sparks.js'));
 assert.ok(sw.includes('./daily-sparks.js'));
 assert.ok(build.includes('daily-sparks.js'));
 const vm=await import('node:vm');
 const seen=new Set();
 const store=new Map();
 const ctx={window:{},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},Date,Math,Array,Number,JSON,Object};
 vm.runInNewContext(read('daily-sparks.js'),ctx);
 const api=ctx.window.ForwardDailySparks;
 assert.ok(api.SPARKS.length>=365,'must cover a full year without repeats');
 const uniqueTexts=new Set(api.SPARKS.map(x=>x[2].toLowerCase().trim()));
 assert.equal(uniqueTexts.size,api.SPARKS.length,'every spark must be unique');
 for(let i=0;i<365;i++){seen.add(api.dailyIndex(new Date(2027,0,1+i)))}
 assert.equal(seen.size,365,'all 365 days of 2027 must show distinct sparks');
 const picks=new Set();
 api.today(new Date(2027,0,2));
 for(let i=0;i<25;i++)picks.add(api.next().idx);
 assert.equal(picks.size,25,'next() must not repeat recent sparks');
});

test('Favorites tab, Learning tracker, and per-task 6-tone alarms ship cleanly', () => {
 const app=read('app.js');
 assert.match(app,/function renderFavorites\(/);
 assert.match(app,/function renderLearning\(/);
 assert.match(app,/function isTaskAlarmDue\(/);
 assert.match(app,/const TONE_PATTERNS=/);
 for(const tone of ['chime','bell','sunrise','pulse','marimba','ring'])assert.ok(app.includes(`${tone}:`),`missing tone ${tone}`);
 assert.match(app,/UID:task-/);
 assert.match(app,/focus-learning/);
 assert.match(app,/learningItems/);
});

test('2027 Plan merges My Goals and 2027 Roadmap with preserved route aliases', () => {
 const app=read('app.js');
 assert.match(app,/function renderPlan\(/);
 assert.match(app,/function resolveRoute\(/);
 assert.match(app,/data-action="plan-tab"/);
 assert.match(app,/plan:'2027 Plan'/);
 assert.match(app,/roadmap:'2027 Plan'/);
 assert.match(app,/goals:'2027 Plan'/);
});
