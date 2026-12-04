/* Builds mockup.html: static snapshots of the DSW screens rendered by the real prototype code. Run: node tools/build-mockup.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..');
const els = {};
const el = id => els[id] || (els[id] = { id, innerHTML: '', style: {}, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, focus() {}, querySelector: () => null, querySelectorAll: () => [] });
const store = {};
const ctx = {
  console, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, Date, Math, JSON, TextEncoder, Intl,
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  document: { getElementById: el, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {}, activeElement: null, body: el('body'), documentElement: el('html') },
  location: { reload() {}, hash: '' }, innerWidth: 1440, innerHeight: 900, matchMedia: () => ({ matches: false, addEventListener() {} }),
  requestAnimationFrame: () => 0, addEventListener() {}, removeEventListener() {}, navigator: { clipboard: {} },
};
ctx.window = ctx; vm.createContext(ctx);
for (const f of ['data.js', 'history.js', 'notes.js', 'app.js', 'auth.js', 'screens1.js', 'screens2.js', 'promote.js', 'overview.js', 'store.js'])
  vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
const A = ctx.A, S = A.S;
A.init();
const root = () => (els.app || {}).innerHTML;
module.exports = { A, S, ctx, els, root };
if (require.main === module) {
  // (probe removed)
}

/* ---------- screens to capture ---------- */
const as = (u, space = 'prep') => {
  Object.assign(S, { user: u, space, model: 'enterprise', global: 'overview', view: 'records', modal: null, pop: null, notes: false, toasts: [], inboxSel: null, sel: null });
  S.tech = A.defaultTech(); A.resetFilters(); S.inboxF = A.can('review') ? 'awaiting' : 'mine';
};
const table = (v, view = 'records', sel = 'o1') => { A.act.table(v); S.view = view; S.sel = sel; };
const SCREENS = [
  ['login', 'Sign in', 'Đăng nhập', () => { S.user = null; }],
  ['overview', 'Overview · Steward', 'Tổng quan · Chuyên viên', () => as('steward')],
  ['records', 'Records + detail', 'Bản ghi + chi tiết', () => { as('steward'); table('outlet'); }],
  ['edit', 'Edit record (modal)', 'Sửa bản ghi (hộp thoại)', () => { as('steward'); table('outlet'); A.act.edit('o2'); }],
  ['quality', 'Data quality', 'Chất lượng dữ liệu', () => { as('steward'); table('outlet', 'quality'); }],
  ['duplicates', 'Duplicates', 'Bản ghi trùng', () => { as('steward'); table('outlet', 'duplicates'); }],
  ['history', 'History', 'Lịch sử', () => { as('steward'); table('outlet', 'history'); }],
  ['approvals', 'Approvals · Approver', 'Phê duyệt · Người duyệt', () => { as('pierre'); S.global = 'inbox'; S.inboxF = 'awaiting'; }],
  ['movement', 'Data movement', 'Di chuyển dữ liệu', () => { as('steward'); S.global = 'movement'; }],
  ['snapshots', 'Snapshots · ODS owner', 'Ảnh chụp · Chủ sở hữu ODS', () => { as('odsowner'); S.global = 'snapshots'; }],
  ['promote', 'Promote to Production · ODS owner', 'Đẩy lên Vận hành · Chủ sở hữu ODS', () => { as('odsowner'); S.global = 'promote'; }],
  ['admin', 'Roles & access · Admin', 'Vai trò & quyền · Quản trị', () => { as('admin'); S.global = 'admin'; S.admTab = 'roles'; }],
  ['prod', 'Production read-only · Steward', 'Vận hành chỉ xem · Chuyên viên', () => { as('steward', 'prod'); table('outlet'); }],
  ['business', 'Published only · Business user', 'Chỉ bản đã xuất bản · Nghiệp vụ', () => { as('business'); table('outlet'); }],
];
const shots = {};
for (const lang of ['en', 'vi']) {
  S.lang = lang;
  for (const [id, , , setup] of SCREENS) {
    try { setup(); A.render(); shots[lang + ':' + id] = { app: els.app.innerHTML, ov: els.overlay.innerHTML.replace(/<div class="toasts"[^>]*>[\s\S]*?<\/div>$/, '') }; }
    catch (e) { console.error('screen failed:', id, lang, e.message); }
  }
}
const css = ['styles.css', 'theme.css'].map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const esc = s => s.replace(/</g, '\u003c');
const out = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hanoimilk DSW · UI mockup</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap">
<style>${css}
/* mockup chrome */
#app, #overlay { pointer-events: none; }
.mk { position: fixed; left: 50%; bottom: 16px; transform: translateX(-50%); z-index: 9999; display: flex; align-items: center; gap: 8px; padding: 8px 10px; background: #111827; color: #fff; border-radius: 14px; box-shadow: 0 10px 30px rgba(0,0,0,.3); font: 500 13px Inter, system-ui, sans-serif; max-width: calc(100vw - 32px); }
.mk select, .mk button { font: inherit; color: #fff; background: #1f2937; border: 1px solid #374151; border-radius: 8px; height: 32px; padding: 0 10px; cursor: pointer; }
.mk button.on { background: #fff; color: #111827; }
.mk .n { opacity: .7; white-space: nowrap; }
.mk .hide { background: transparent; border: 0; opacity: .7; }
</style></head>
<body>
<div id="app"></div><div id="overlay"></div>
<div class="mk" role="toolbar" aria-label="Mockup screens">
  <button id="mk-prev" aria-label="Previous screen">←</button>
  <select id="mk-s" aria-label="Screen">${SCREENS.map(([id, en], i) => `<option value="${id}">${i + 1}. ${en}</option>`).join('')}</select>
  <button id="mk-next" aria-label="Next screen">→</button>
  <span class="n" id="mk-n"></span>
  <button data-l="en">EN</button><button data-l="vi">VI</button>
  <button class="hide" id="mk-h" title="Hide toolbar (press H to show again)">✕</button>
</div>
<script>
/* Static UI mockup generated from the DSW prototype (node tools/build-mockup.js). Screens are snapshots; only this toolbar is interactive. */
const SHOTS = ${esc(JSON.stringify(shots))};
const NAMES = ${esc(JSON.stringify(Object.fromEntries(SCREENS.map(([id, en, vi]) => [id, { en, vi }]))))};
const IDS = Object.keys(NAMES), sel = document.getElementById('mk-s'), bar = document.querySelector('.mk');
let lang = 'en', cur = (location.hash.slice(1) || IDS[0]);
const show = () => {
  if (!IDS.includes(cur)) cur = IDS[0];
  const s = SHOTS[lang + ':' + cur]; document.getElementById('app').innerHTML = s.app; document.getElementById('overlay').innerHTML = s.ov;
  document.documentElement.lang = lang; sel.value = cur; [...sel.options].forEach(o => { o.text = (IDS.indexOf(o.value) + 1) + '. ' + NAMES[o.value][lang]; });
  document.getElementById('mk-n').textContent = (IDS.indexOf(cur) + 1) + ' / ' + IDS.length;
  bar.querySelectorAll('[data-l]').forEach(b => b.classList.toggle('on', b.dataset.l === lang)); history.replaceState(null, '', '#' + cur);
};
const step = d => { cur = IDS[(IDS.indexOf(cur) + d + IDS.length) % IDS.length]; show(); };
sel.onchange = () => { cur = sel.value; show(); };
document.getElementById('mk-prev').onclick = () => step(-1); document.getElementById('mk-next').onclick = () => step(1);
bar.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { lang = b.dataset.l; show(); });
document.getElementById('mk-h').onclick = () => { bar.style.display = 'none'; };
document.addEventListener('keydown', e => { if (e.target.tagName === 'SELECT') return; if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); if (e.key.toLowerCase() === 'h') bar.style.display = bar.style.display === 'none' ? '' : 'none'; });
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h && h !== cur) { cur = h; show(); } });
show();
</script></body></html>`;
if (require.main === module) { fs.writeFileSync(path.join(dir, 'mockup.html'), out); console.log('mockup.html', (out.length / 1024).toFixed(0) + ' KB,', Object.keys(shots).length, 'snapshots'); }
