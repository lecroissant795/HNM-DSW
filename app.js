/* Hanoimilk DSW prototype – core: state, helpers, shell, records grid, detail panel, create/edit lifecycle */
'use strict';
(() => {
  const D = window.DSW;
  const A = window.A = { views: {}, gviews: {}, modals: {}, act: {}, chg: {}, inp: {}, D };
  const LS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('dsw.' + k)); localStorage.setItem('dsw.' + k, JSON.stringify(v)); } catch (e) { return null; } };
  A.LS = LS;

  const S = A.S = {
    lang: LS('lang') || 'vi', user: null, model: 'enterprise', space: 'prep',
    table: 'outlet', view: 'records', global: 'overview',
    cat: 'all', treeQ: '', closed: {},
    sel: 'o3', dtab: 'details', q: '', fState: '', fStatus: '', fIssues: false, fLink: null, sort: { k: null, dir: 1 },
    cols: {}, pop: null, modal: null, tech: false, notes: false, toasts: [], fkTpl: { channel: 'name_code', outlet: 'name_code' },
  };

  /* ---------- helpers ---------- */
  const t = A.t = s => (S.lang === 'vi' && D.VI[s]) || s;
  const L = A.L = o => o == null ? '' : (typeof o === 'object' ? (o[S.lang] ?? o.en ?? '') : String(o));
  const tx = A.tx = (en, vi) => S.lang === 'vi' ? vi : en;
  const esc = A.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = A.T = id => D.TABLES[id];
  const R = A.R = id => D.records[id] || [];
  const rec = A.rec = (tid, id) => R(tid).find(r => r._id === id);
  const F = A.F = (tb, k) => (tb.fields || []).find(f => f.k === k);
  const me = A.me = () => D.USERS[S.user];
  const stamp = A.stamp = () => '2026-12-03 ' + new Date().toTimeString().slice(0, 5);
  const safe = fn => { try { return fn(); } catch (e) { return false; } };
  const clone = A.clone = o => JSON.parse(JSON.stringify(o));
  let chSeq = 1043, crSeq = 12;
  A.nextCh = () => 'CH-' + (chSeq++);
  A.nextCr = () => 'CR-' + String(crSeq++).padStart(4, '0');

  const ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', chev: '<path d="m9 6 6 6-6 6"/>', chevd: '<path d="m6 9 6 6 6-6"/>', up: '<path d="m6 15 6-6 6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', unlock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>',
    check: '<path d="M5 12l5 5 9-10"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', alert: '<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17v.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.5"/>', block: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
    columns: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v16"/>', inbox: '<path d="M3 13h5l1 3h6l1-3h5"/><path d="M5 5h14l2 8v6H3v-6l2-8z"/>',
    send: '<path d="M4 12 20 4l-6 16-3-7-7-1z"/>', logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3z"/><path d="m9 12 2 2 4-4"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>', download: '<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
    rules: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="m3 6 1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17"/>',
    matrix: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/>', folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>',
    move: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>', camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    cog: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    note: '<path d="M5 4h11l3 3v13H5z"/><path d="M9 9h6M9 13h6M9 17h4"/>',
    home: '<path d="M4 11 12 4l8 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17v.5"/>',
    pulse: '<path d="M3 12h4l2-6 4 12 2-6h6"/>', gauge: '<path d="M4 18a8 8 0 1 1 16 0"/><path d="m12 14 4-5"/>', box: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
    grip: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>', merge: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="12" r="2"/><path d="M6 7v10M6 7c0 5 6 5 10 5"/>',
    play: '<path d="M7 5v14l11-7z"/>', filter: '<path d="M4 5h16l-6 7v6l-4 2v-8z"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 20v-4h-4"/>',
    file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3"/>', users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
    flow: '<rect x="3" y="4" width="6" height="5" rx="1"/><rect x="15" y="4" width="6" height="5" rx="1"/><rect x="9" y="15" width="6" height="5" rx="1"/><path d="M9 6.5h6M6 9v3h12V9M12 12v3"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    tree: '<path d="M4 4h6v4H4zM14 10h6v4h-6zM14 17h6v4h-6z"/><path d="M7 8v11h7M7 12h7"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>', layers: '<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-3-3 8-8-1.3-1.3a4 4 0 0 0-5-5L14 2l-3 3 3.7 1.3z"/>', fix: '<path d="M4 20 14 10"/><path d="M14 4l2 2-2 2 2 2 2-2 2 2-4 4-6-6z"/>',
  };
  const I = A.I = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;

  /* ---------- values & labels ---------- */
  const REFKEY = { channel: 'code', outlet: '_id' };
  A.enumL = (en, v) => L(D.ENUMS[en] && D.ENUMS[en][v]) || v;
  A.fkTarget = (ref, val) => (val == null || val === '') ? null : R(ref).find(x => x[REFKEY[ref]] === val);
  A.fkText = (ref, x) => {
    const tb = T(ref), name = L(x[tb.titleField]) || tx('(no name)', '(chưa có tên)'), code = x[tb.keyField];
    const tpl = S.fkTpl[ref] || 'name_code';
    return tpl === 'code' ? code : tpl === 'name' ? name : `${name} (${code})`;
  };
  const plain = A.plain = (tb, f, v) => {
    if (v == null || v === '') return '';
    switch (f.type) {
      case 'enum': case 'state': return A.enumL(f.en, v);
      case 'fk': { const x = A.fkTarget(f.ref, v); return x ? A.fkText(f.ref, x) : v + ' ⚠'; }
      case 'i18n': return L(v);
      case 'bool': return v ? t('Active') : t('Inactive');
      default: return String(v);
    }
  };
  A.title = (tid, r) => { const tb = T(tid); return L(r[tb.titleField]) || `<span class="miss">${tx('(no name)', '(chưa có tên)')}</span>`; };
  A.titleTxt = (tid, r) => { const tb = T(tid); return L(r[tb.titleField]) || tx('(no name)', '(chưa có tên)'); };
  A.statusPill = s => s === 'source' ? '' : `<span class="pill ${s}">${esc(L(D.STATUS[s]))}</span>`;
  A.statePill = (tb, v) => v ? `<span class="state ${v}"><i></i>${esc(A.enumL(tb.stateEnum, v))}</span>` : '';
  A.catChip = c => `<span class="cat ${c}">${esc(t({ master: 'Master data', reference: 'Reference data', operational: 'Operational data', landing: 'Landing' }[c] || c))}</span>`;
  A.ownTxt = tb => tb.ownership === 'ods' ? `<span class="own">${I('edit', 'sm')}${t('Editable in ODS')}</span>`
    : tb.ownership === 'source' ? `<span class="own">${I('lock', 'sm')}${t('Read-only · owned by')} <b>${tb.owner}</b></span>`
      : `<span class="own">${I('move', 'sm')}${t('Loaded by integration')} · ${tb.owner}</span>`;
  A.sev = s => `<span class="sev ${s}">${s === 'blocking' ? I('block', 'xs') : s === 'warning' ? I('alert', 'xs') : I('check', 'xs')}${t(s === 'blocking' ? 'Blocking' : s === 'warning' ? 'Warning' : 'Passed')}</span>`;
  A.checkL = c => t({ completeness: 'Completeness', uniqueness: 'Uniqueness', consistency: 'Consistency', validity: 'Validity' }[c]);
  A.ctxName = () => `${L(D.MODELS.find(m => m.id === S.model).name)} / ${L(D.SPACES[S.space].name)}`;
  /* permissions come from the signed-in user's role (D.ROLES); identity (four-eyes, 'my requests') is S.user */
  A.hasCap = cap => !!(S.user && D.USERS[S.user] && D.ROLES[D.USERS[S.user].code].caps.includes(cap));
  /* Production is read-only for changes unless the role may push to Production */
  A.isProd = () => !!(D.SPACES[S.space] && D.SPACES[S.space].tone === 'prod');
  A.prodLocked = () => A.isProd() && !A.hasCap('push');
  const PROD_GATED = ['edit', 'move', 'config', 'restore', 'retire'];
  A.can = cap => A.hasCap(cap) && !(PROD_GATED.includes(cap) && A.prodLocked());
  A.prodBlocks = () => A.prodLocked() && PROD_GATED.some(A.hasCap); /* header "Read-only" pill: only when Production takes rights away */
  A.canSubmit = () => ['edit', 'move', 'corr', 'config', 'restore', 'retire'].some(A.can);
  A.canWrite = tb => tb.ownership === 'ods' && A.can('edit');
  A.userName = role => D.USERS[role] ? D.USERS[role].name : role;

  /* ---------- rules, quality, matching ---------- */
  A.rulesFor = tid => D.RULES.filter(r => r.table === tid);
  A.issuesOf = (tid, r, all) => A.rulesFor(tid).filter(x => x.test && safe(() => x.test(r, all || R(tid))));
  A.worstSev = iss => iss.some(i => i.sev === 'blocking') ? 'blocking' : iss.length ? 'warning' : null;
  A.runValidation = (tid, v, id, op) => {
    const all = R(tid).map(r => r._id === id ? Object.assign({}, r, v) : r);
    if (!id) all.push(v);
    return A.rulesFor(tid).filter(r => r.kind === 'validation' && r.ops.includes(op) && r.test).map(r => ({ rule: r, fail: !!safe(() => r.test(v, all)) }));
  };
  A.lockState = (tb, k, stateVal) => {
    if (!tb.matrix || !tb.matrix[k]) return null;
    const i = tb.states.indexOf(stateVal);
    return i >= 0 && !tb.matrix[k][i] ? stateVal : null;
  };
  const norm = A.norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();
  const bigr = s => { s = norm(s).replace(/ /g, ''); const m = new Map(); for (let i = 0; i < s.length - 1; i++) { const b = s.slice(i, i + 2); m.set(b, (m.get(b) || 0) + 1); } return { m, n: Math.max(0, s.length - 1) }; };
  A.dice = (a, b) => { const x = bigr(a), y = bigr(b); if (!x.n || !y.n) return 0; let k = 0; x.m.forEach((c, g) => { k += Math.min(c, y.m.get(g) || 0); }); return 2 * k / (x.n + y.n); };
  const digits = s => String(s ?? '').replace(/\D/g, '');
  A.matchScore = (a, b, cfg = D.MATCH) => {
    let tot = 0, sum = 0;
    const parts = cfg.fields.map(f => {
      let sim = 0;
      if (f.method === 'digits') { const x = digits(a[f.k]), y = digits(b[f.k]); sim = x && y && x === y ? 1 : 0; }
      else if (f.method === 'exact') { sim = norm(a[f.k]) && norm(a[f.k]) === norm(b[f.k]) ? 1 : 0; }
      else sim = A.dice(a[f.k], b[f.k]);
      tot += f.w; sum += f.w * sim; return { k: f.k, sim, w: f.w, method: f.method };
    });
    return { score: tot ? sum / tot : 0, parts };
  };
  A.findDups = (v, exId) => R('outlet').filter(r => r._id !== exId).map(r => Object.assign({ r }, A.matchScore(v, r))).filter(x => x.score >= 0.6).sort((a, b) => b.score - a.score).slice(0, 3);
  A.pct = x => Math.round(x * 100) + '%';
  A.scoreCls = (s, thr = D.MATCH.threshold) => s >= thr ? 'hi' : s >= 0.6 ? 'mid' : 'lo';

  /* ---------- toasts ---------- */
  A.toast = (msg, kind = 'ok') => {
    const id = Math.random();
    S.toasts.push({ id, msg, kind });
    setTimeout(() => { S.toasts = S.toasts.filter(x => x.id !== id); renderOverlay(); }, 4200);
  };

  /* ---------- columns ---------- */
  A.allCols = tb => tb.fields.map(f => f.k).concat((tb.links || []).map(l => l.id)).concat(tb.ownership === 'ods' ? ['_status'] : []);
  A.colState = tid => {
    if (S.cols[tid]) return S.cols[tid];
    const tb = T(tid), all = A.allCols(tb), saved = LS('cols.' + tid);
    if (saved && saved.order && saved.order.length === all.length && all.every(k => saved.order.includes(k))) return (S.cols[tid] = saved);
    const def = tb.defaultCols.concat(tb.ownership === 'ods' ? ['_status'] : []);
    return (S.cols[tid] = { order: def.concat(all.filter(k => !def.includes(k))), hidden: all.filter(k => !def.includes(k)) });
  };
  A.saveCols = tid => LS('cols.' + tid, S.cols[tid]);
  A.colLabel = (tb, k) => k === '_status' ? t('Status') : k.startsWith('@') ? L((tb.links.find(l => l.id === k) || {}).l) : L(F(tb, k).l);

  /* ---------- cells ---------- */
  A.fkChip = (f, val) => {
    if (val == null || val === '') return `<span class="faint">—</span>`;
    const x = A.fkTarget(f.ref, val);
    if (!x) return `<span class="fk broken" title="${esc(tx('Linked record not found', 'Không tìm thấy bản ghi liên kết'))}">${I('alert', 'xs')}${esc(val)}</span>`;
    const tb = T(f.ref);
    const nm = L(x[tb.titleField]) || tx('(no name)', '(chưa có tên)'), code = x[tb.keyField], tpl = S.fkTpl[f.ref] || 'name_code';
    const inner = tpl === 'code' ? `<span class="mono">${esc(code)}</span>` : tpl === 'name' ? esc(nm) : `${esc(nm)} <span class="c">${esc(code)}</span>`;
    return `<button class="fk" data-a="goto" data-t="${f.ref}" data-v="${x._id}" title="${esc(tx('Open', 'Mở') + ' ' + L(tb.label) + ': ' + nm)}">${inner}</button>`;
  };
  A.linkCount = (tb, l, r) => R(l.table).filter(x => x[l.via] === r[l.key]).length;
  A.cell = (tb, k, r) => {
    if (k === '_status') {
      return A.statusPill(r._status) + (r._pending ? ` <span class="tag" title="${esc(tx('Change awaiting approval', 'Thay đổi đang chờ duyệt'))} · ${r._pending.ch}">${I('clock', 'xs')} ${tx('Awaiting approval', 'Chờ duyệt')}</span>` : '')
        + (r._test ? ` <span class="tag" title="${esc(tx('Flagged as test data: never promoted to Production', 'Đánh dấu là dữ liệu thử: không bao giờ đẩy lên Vận hành'))}">${I('block', 'xs')} ${tx('Test data', 'Dữ liệu thử')}</span>` : '');
    }
    if (k.startsWith('@')) {
      const l = tb.links.find(x => x.id === k), n = A.linkCount(tb, l, r);
      return `<button class="cnt-link ${n ? '' : 'zero'}" data-a="openLink" data-v="${r._id}" data-l="${k}" title="${esc(L(l.rel))}">${I('link', 'xs')}${n}</button>`;
    }
    const f = F(tb, k), v = r[k];
    if (v == null || v === '' || (f.type === 'i18n' && !L(v))) return f.req ? `<span class="miss">${t('Missing')}</span>` : `<span class="faint">—</span>`;
    switch (f.type) {
      case 'fk': return A.fkChip(f, v);
      case 'state': return A.statePill(tb, v);
      case 'enum': return esc(A.enumL(f.en, v));
      case 'bool': return v ? `<span class="pill published nodot">${t('Active')}</span>` : `<span class="pill neutral nodot">${t('Inactive')}</span>`;
      case 'i18n': return esc(L(v));
      default: return f.mono ? `<span class="mono">${esc(v)}</span>` : esc(v);
    }
  };

  /* ---------- tabs per table & role (contextual function menu) ---------- */
  A.tabsFor = tb => {
    const out = [];
    const issues = R(tb.id).filter(x => A.issuesOf(tb.id, x).length).length;
    out.push({ id: 'records', l: t('Records'), i: 'table', n: R(tb.id).length });
    if (tb.ownership === 'source' && A.can('corr')) out.push({ id: 'requests', l: t('Correction requests'), i: 'send', n: D.CORRECTIONS.filter(c => c.table === tb.id).length });
    out.push({ id: 'quality', l: t('Data quality'), i: 'shield', n: issues, warn: issues > 0 });
    if (tb.ownership !== 'integration') out.push({ id: 'history', l: t('History'), i: 'clock' });
    if (tb.category === 'master' && tb.ownership === 'ods' && A.can('edit')) out.push({ id: 'duplicates', l: t('Duplicates'), i: 'copy', n: A.dupPairs ? A.dupPairs().length : 0, warn: true });
    if (tb.ownership === 'ods' && A.can('move')) out.push({ id: 'import', l: t('Import'), i: 'upload' });
    out.push({ id: 'export', l: t('Export'), i: 'download' });
    out.push({ id: 'rules', l: t('Rules'), i: 'rules', n: A.rulesFor(tb.id).length });
    if (A.can('config') && tb.matrix) out.push({ id: 'states', l: t('Editable fields by state'), i: 'matrix', admin: true });
    if (A.can('config') && tb.ownership !== 'integration') out.push({ id: 'settings', l: t('Table settings'), i: 'sliders', admin: true });
    return out;
  };

  /* ============================== SHELL ============================== */
  const header = () => {
    const u = me(), awaiting = D.INBOX.filter(x => x.status === 'awaiting');
    const toReview = awaiting.filter(x => x.by !== S.user).length, mine = awaiting.filter(x => x.by === S.user).length;
    const model = D.MODELS.find(m => m.id === S.model);
    const sp = D.SPACES[S.space], tone = sp.tone;
    const note = { test: tx('Sandbox — data may be reset at any time.', 'Môi trường thử — dữ liệu có thể bị đặt lại.'),
      prep: tx('Changes are published here after approval, then promoted to Production.', 'Thay đổi được xuất bản tại đây sau khi duyệt, rồi chuyển lên Vận hành.'),
      prod: tx('Live data used by downstream systems. Every change needs approval.', 'Dữ liệu đang chạy cho các hệ thống. Mọi thay đổi cần phê duyệt.') }[tone];
    const ctxShort = { test: tx('Sandbox', 'Thử nghiệm'), prep: tx('Approval required', 'Cần phê duyệt'), prod: tx('Live data', 'Dữ liệu thật') }[tone];
    return `<header class="hdr">
      <button class="logo" data-a="global" data-v="overview" title="${esc(tx('Overview', 'Tổng quan'))}">HM</button>
      <span class="slash">/</span>
      <div class="hpill ws"><span class="ws-ic">${I('db', 'sm')}</span><b>Hanoimilk · ODS</b><span class="plan">DSW</span></div>
      <span class="slash">/</span>
      <label class="hpill" for="selModel" title="${esc(t('Data model'))}">${I('layers', 'sm')}
        <select id="selModel" class="hsel" data-c="model" aria-label="${esc(t('Data model'))}">${D.MODELS.map(m => `<option value="${m.id}" ${m.id === S.model ? 'selected' : ''}>${esc(L(m.name))}</option>`).join('')}</select></label>
      <span class="slash">/</span>
      <label class="hpill" for="selSpace" title="${esc(t('Data space'))}"><span class="sdot ${tone}"></span>
        <select id="selSpace" class="hsel" data-c="space" aria-label="${esc(t('Data space'))}">${model.spaces.map(s => `<option value="${s}" ${s === S.space ? 'selected' : ''}>${esc(L(D.SPACES[s].name))}</option>`).join('')}</select></label>
      <div class="hdr-sp"></div>
      <div class="ctxpill ${tone}" role="status" title="${esc(t('Current context') + ': ' + A.ctxName() + ' — ' + note)}"><span class="sdot ${tone}"></span>${esc(ctxShort)}</div>
      ${A.prodBlocks() ? `<div class="ctxpill ro" role="status" title="${esc(tx('Your role cannot change Production. Make changes in Preparation; the ODS owner or an administrator promotes them.', 'Vai trò của bạn không được thay đổi Vận hành. Hãy thay đổi ở Chuẩn bị; Chủ sở hữu ODS hoặc quản trị viên sẽ đẩy lên.'))}">${I('lock', 'sm')}${esc(tx('Read-only', 'Chỉ xem'))}</div>` : ''}
      ${A.can('review') ? `<button class="hbtn ${S.global === 'inbox' && S.inboxF !== 'mine' ? 'on' : ''}" data-a="global" data-v="inbox" data-f="awaiting" title="${esc(t('Approvals'))}" aria-label="${esc(t('Approvals'))}">${I('inbox')}${toReview ? `<span class="hbadge">${toReview}</span>` : ''}</button>` : ''}
      ${A.canSubmit() ? `<button class="hbtn ${S.global === 'inbox' && S.inboxF === 'mine' ? 'on' : ''}" data-a="global" data-v="inbox" data-f="mine" title="${esc(t('My requests'))}" aria-label="${esc(t('My requests'))}">${I('send')}${mine ? `<span class="hbadge">${mine}</span>` : ''}</button>` : ''}
      <button class="hbtn" data-a="resetDemo" title="${esc(tx('Reset demo data (clears changes, approvals and history saved in this browser)', 'Đặt lại dữ liệu demo (xóa thay đổi, phê duyệt và lịch sử đã lưu trong trình duyệt)'))}" aria-label="${esc(tx('Reset demo data', 'Đặt lại dữ liệu demo'))}">${I('refresh')}</button>
      <button class="hbtn ${S.notes ? 'on' : ''}" data-a="notes" aria-label="${esc(t('Design notes'))}" title="${esc(t('Design notes') + ' — ' + tx('Which review comments each screen answers, and what the CDM/LDM must provide', 'Mỗi màn hình đáp ứng góp ý nào và CDM/LDM cần cung cấp gì'))}">${I('help')}</button>
      <div class="lang" role="group" aria-label="Language"><button class="${S.lang === 'vi' ? 'on' : ''}" data-a="lang" data-v="vi">VI</button><button class="${S.lang === 'en' ? 'on' : ''}" data-a="lang" data-v="en">EN</button></div>
      <div class="user"><div class="avatar">${esc(u.ini)}</div><div class="who"><b>${esc(u.name)}</b><span class="tiny muted">${esc(L(u.role))} · ${esc(S.user)}</span></div>
        <button class="hbtn" data-a="logout" title="${esc(tx('Sign out', 'Đăng xuất'))}" aria-label="${esc(tx('Sign out', 'Đăng xuất'))}">${I('logout')}</button></div>
    </header>`;
  };

  A.crumbs = () => {
    const tb = T(S.table), pkg = (D.PACKAGES[S.model] || []).find(p => p.tables.includes(S.table));
    const gl = { overview: tx('Overview', 'Tổng quan'), inbox: S.inboxF === 'mine' ? t('My requests') : t('Approvals'), movement: t('Data movement'), snapshots: t('Snapshots'), promote: tx('Promote to Production', 'Đẩy lên Vận hành'), admin: t('Administration') }[S.global];
    const parts = S.global ? [gl] : [pkg ? L(pkg.name) : null, L(tb.plural || tb.label), (A.tabsFor(tb).find(x => x.id === S.view) || {}).l].filter(Boolean);
    return `<nav class="crumbs" aria-label="Breadcrumb"><span>${esc(L(D.SPACES[S.space].name))}</span>${parts.map(p => `<span class="sep">/</span><span>${esc(p)}</span>`).join('')}</nav>`;
  };

  const sidebar = () => {
    const pk = D.PACKAGES[S.model] || [], q = norm(S.treeQ);
    const cats = [['all', 'All'], ['master', 'Master'], ['reference', 'Reference'], ['operational', 'Operational']];
    const tree = pk.map(p => {
      const tbls = p.tables.filter(id => { const tb = T(id); return (S.cat === 'all' || tb.category === S.cat) && (!q || norm(L(tb.plural || tb.label)).includes(q) || norm(L(p.name)).includes(q) || id.includes(q)); });
      if (!tbls.length) return '';
      const open = !S.closed[p.id];
      return `<div class="pkg"><button class="pkg-h ${open ? 'open' : ''}" data-a="pkg" data-v="${p.id}" aria-expanded="${open}">${I('chev', 'sm chev')}${I('folder', 'sm')}<span>${esc(L(p.name))}</span><span class="cnt">${tbls.length}</span></button>
        ${open ? tbls.map(id => { const tb = T(id); if (tb.noAccess) return `<button class="tbl locked" title="${esc(tx('Ask an administrator for access', 'Liên hệ quản trị để được cấp quyền'))}"><span class="cat-dot ${tb.category}"></span><span>${esc(L(tb.label))}</span><span class="n">${I('lock', 'xs')}</span></button>`;
          return `<button class="tbl ${!S.global && S.table === id ? 'on' : ''}" data-a="table" data-v="${id}"><span class="cat-dot ${tb.category}"></span><span>${esc(L(tb.plural || tb.label))}</span><span class="n">${R(id).length}</span></button>`; }).join('') : ''}</div>`;
    }).join('') || `<div class="empty-state small">${tx('No table matches.', 'Không có bảng phù hợp.')}</div>`;
    const awaiting = D.INBOX.filter(x => x.status === 'awaiting' && x.by !== S.user).length;
    const notesN = Object.keys(window.DSW_NOTES || {}).length;
    return `<aside class="side" aria-label="${t('Semantic tree')}">
      <div class="side-h"><div class="search">${I('search', 'sm')}<input id="treeQ" placeholder="${tx('Search…', 'Tìm kiếm…')}" value="${esc(S.treeQ)}" data-i="treeQ"><span class="kbd">/</span></div></div>
      <div class="side-scroll" data-keep="tree">
        <div class="side-sec"><div class="side-title">${t('Workspace')}</div>
          <button class="nav ${S.global === 'overview' ? 'on' : ''}" data-a="global" data-v="overview">${I('home')}${tx('Overview', 'Tổng quan')}</button>
          ${A.can('review') ? `<button class="nav ${S.global === 'inbox' && S.inboxF !== 'mine' ? 'on' : ''}" data-a="global" data-v="inbox" data-f="awaiting">${I('inbox')}${t('Approvals')}${awaiting ? `<span class="hbadge">${awaiting}</span>` : ''}</button>` : ''}
          ${A.can('move') ? `<button class="nav ${S.global === 'movement' ? 'on' : ''}" data-a="global" data-v="movement">${I('move')}${t('Data movement')}</button>` : ''}
          <button class="nav ${S.global === 'snapshots' ? 'on' : ''}" data-a="global" data-v="snapshots">${I('camera')}${t('Snapshots')}</button>
          ${A.hasCap('push') && A.promoState ? (() => { const n = D.PROMOTE[S.model] ? A.promoState().changes.length : 0; return `<button class="nav ${S.global === 'promote' ? 'on' : ''}" data-a="global" data-v="promote">${I('upload')}${tx('Promote to Production', 'Đẩy lên Vận hành')}${n ? `<span class="hbadge">${n}</span>` : ''}</button>`; })() : ''}
          ${A.can('admin') ? `<button class="nav ${S.global === 'admin' ? 'on' : ''}" data-a="global" data-v="admin">${I('cog')}${t('Administration')}</button>` : ''}
        </div>
        <div class="side-sec"><div class="side-title">${t('Semantic tree')}<span class="sub">${tx('Root packages', 'Gói gốc')}</span></div>
          <div class="seg">${cats.map(([k, l]) => `<button class="${S.cat === k ? 'on' : ''}" data-a="cat" data-v="${k}">${t(l)}</button>`).join('')}</div>
          <nav class="tree">${tree}</nav>
          <div class="legend"><span><i class="cat-dot master"></i>${t('Master')}</span><span><i class="cat-dot reference"></i>${t('Reference')}</span><span><i class="cat-dot operational"></i>${t('Operational')}</span><span><i class="cat-dot landing"></i>Landing</span></div>
        </div>
      </div>
      <div class="promo"><div class="promo-h">${I('spark', 'sm')}<b>${tx('UAT review coverage', 'Độ phủ góp ý UAT')}</b></div>
        <p>${tx('Every screen links to the review comments it answers.', 'Mỗi màn hình liên kết tới góp ý mà nó đáp ứng.')}</p>
        <ul><li>${I('check', 'xs')}${tx('Red comments addressed', 'Góp ý đỏ đã xử lý')}</li><li>${I('check', 'xs')}${notesN} ${tx('screens annotated', 'màn hình có ghi chú')}</li><li>${I('check', 'xs')}${tx('LDM needs per screen', 'Nhu cầu LDM theo màn hình')}</li></ul>
        <button class="btn dark block" data-a="notes">${S.notes ? tx('Close design notes', 'Đóng ghi chú thiết kế') : tx('Open design notes', 'Mở ghi chú thiết kế')}${I('arrow', 'sm')}</button></div>
    </aside>`;
  };

  const access = tb => A.can('admin') ? t('Configure') : A.can('config') ? tx('View · configure rules', 'Xem · cấu hình quy tắc') : !A.can('edit') && A.can('review') ? t('Review & approve') : !A.can('edit') && !(tb.ownership === 'source' && A.can('corr')) ? t('View only') : tb.ownership === 'ods' ? t('Edit & submit') : tb.ownership === 'source' ? tx('View · request corrections', 'Xem · yêu cầu chỉnh sửa') : t('View only');

  const pageHead = tb => {
    const pkg = (D.PACKAGES[S.model] || []).find(p => p.tables.includes(tb.id));
    let acts = '';
    if (S.view === 'records') {
      if (A.canWrite(tb)) acts = `<button class="btn primary" data-a="create">${I('plus')}${t('New')} ${esc(L(tb.label).toLowerCase())}</button>`;
      else if (tb.ownership === 'source' && A.can('corr')) acts = `<button class="btn" data-a="corr">${I('send')}${t('Request a correction')}</button>`;
      else if (tb.ownership === 'integration') acts = `<button class="btn" data-a="global" data-v="movement">${I('move')}${tx('Open mapping', 'Mở ánh xạ')}</button>`;
    }
    return `<div class="page-h">${A.crumbs()}<div class="t"><div><h1>${esc(L(tb.plural || tb.label))}</h1>
      <div class="sub">${A.catChip(tb.category)}<span>${A.ownTxt(tb)}</span><span class="faint">·</span><span>${esc(pkg ? L(pkg.name) : '')}</span><span class="faint">·</span><span>${R(tb.id).length} ${t('records')}</span><span class="faint">·</span><span>${t('Your access')}: <b>${esc(access(tb))}</b></span></div></div>
      <div class="acts">${acts}</div></div>
      <div class="tabs" role="tablist">${A.tabsFor(tb).map(x => `<button class="tab ${S.view === x.id ? 'on' : ''}" role="tab" data-a="view" data-v="${x.id}">${I(x.i, 'sm')}${esc(x.l)}${x.n != null && x.n !== 0 ? `<span class="ct ${x.warn ? 'warn' : ''}">${x.n}</span>` : ''}${x.admin ? `<span class="admin-only">· admin</span>` : ''}</button>`).join('')}</div></div>`;
  };

  const main = () => {
    if (S.global) return `<main class="main">${(A.gviews[S.global] || (() => ''))()}</main>`;
    const tb = T(S.table);
    if (!A.tabsFor(tb).some(x => x.id === S.view)) S.view = 'records';
    const v = A.views[S.view] || A.views.records;
    const flush = ['records'].includes(S.view);
    return `<main class="main">${pageHead(tb)}<div class="content ${flush ? 'flush' : ''}" data-keep="content-${S.view}">${v(tb)}</div></main>`;
  };

  /* ============================== RECORDS VIEW ============================== */
  A.visibleRows = tid => {
    const tb = T(tid);
    let rows = R(tid).slice();
    if (S.fLink && S.fLink.table === tid) rows = rows.filter(r => r[S.fLink.field] === S.fLink.value);
    if (S.q) { const q = norm(S.q); rows = rows.filter(r => tb.fields.some(f => norm(plain(tb, f, r[f.k])).includes(q))); }
    if (S.fState) rows = rows.filter(r => r[tb.stateField] === S.fState);
    if (S.fStatus && tb.ownership === 'ods') rows = rows.filter(r => r._status === S.fStatus);
    if (S.fIssues) rows = rows.filter(r => A.issuesOf(tid, r).length);
    if (S.sort.k) {
      const k = S.sort.k, f = F(tb, k);
      const key = r => k === '_status' ? r._status : k.startsWith('@') ? A.linkCount(tb, tb.links.find(l => l.id === k), r) : f ? plain(tb, f, r[k]) : '';
      rows.sort((a, b) => { const x = key(a), y = key(b); return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'vi')) * S.sort.dir; });
    }
    return rows;
  };

  A.views.records = tb => {
    const cs = A.colState(tb.id), cols = cs.order.filter(k => !cs.hidden.includes(k));
    const rows = A.visibleRows(tb.id), total = R(tb.id).length;
    const banner = tb.ownership === 'source'
      ? `<div class="banner src" style="margin:12px 16px 0">${I('lock')}<div class="grow"><b>${tx('Operational data owned by', 'Dữ liệu nghiệp vụ thuộc sở hữu của')} ${tb.owner}</b>${tx(`These records are synchronised from ${tb.owner}. They cannot be edited here — send a correction request and the ${tb.owner} team fixes it at source; the next sync updates ODS.`, `Các bản ghi này được đồng bộ từ ${tb.owner}. Không sửa trực tiếp tại đây — hãy gửi yêu cầu chỉnh sửa, đội ${tb.owner} sẽ sửa tại nguồn và lần đồng bộ sau sẽ cập nhật ODS.`)}</div>${A.can('corr') ? `<button class="btn sm" data-a="corr">${I('send', 'sm')}${t('Request a correction')}</button>` : ''}</div>`
      : tb.ownership === 'integration'
        ? `<div class="banner neutral" style="margin:12px 16px 0">${I('move')}<div class="grow"><b>${tx('Landing area — raw rows before mapping', 'Vùng landing — dữ liệu thô trước khi ánh xạ')}</b>${tx('Loaded by the DMS integration. Read-only. Rows become outlets through the mapping', 'Nạp bởi tích hợp DMS. Chỉ đọc. Các dòng trở thành điểm bán thông qua ánh xạ')} <b>${esc(L(D.MAPPINGS[0].name))}</b>.</div><button class="btn sm" data-a="global" data-v="movement">${tx('Open mapping', 'Mở ánh xạ')}</button></div>` : '';
    const linkChip = S.fLink && S.fLink.table === tb.id ? `<span class="chipf on">${I('link', 'xs')}${esc(S.fLink.label)}<button class="btn link x" data-a="clearLink" aria-label="Clear">${I('x', 'xs')}</button></span>` : '';
    const head = `<tr><th style="width:30px" aria-label="Issues"></th>${cols.map(k => `<th class="sortable" data-a="sort" data-v="${k}">${esc(A.colLabel(tb, k))}${S.sort.k === k ? `<span class="sorti">${S.sort.dir > 0 ? '▲' : '▼'}</span>` : ''}</th>`).join('')}</tr>`;
    const body = rows.map(r => {
      const iss = A.issuesOf(tb.id, r), sev = A.worstSev(iss);
      const flag = sev ? `<span class="flagdot ${sev}" title="${esc(iss.map(i => i.id + ' · ' + L(i.name)).join('\n'))}">${I(sev === 'blocking' ? 'block' : 'alert', 'sm')}</span>` : '';
      return `<tr class="${S.sel === r._id ? 'sel' : ''}" data-a="sel" data-v="${r._id}" data-dbl="${A.canWrite(tb) ? 'edit' : tb.ownership === 'source' && A.can('corr') ? 'corr' : ''}" aria-selected="${S.sel === r._id}">
        <td class="flag">${flag}</td>${cols.map(k => `<td>${A.cell(tb, k, r)}</td>`).join('')}</tr>`;
    }).join('');
    const empty = !rows.length ? `<div class="empty-state"><div class="ic">${I('search', 'lg')}</div><b>${tx('No records match these filters', 'Không có bản ghi phù hợp bộ lọc')}</b><div class="mt-8"><button class="btn sm" data-a="clearFilters">${tx('Clear filters', 'Xóa bộ lọc')}</button></div></div>` : '';
    const stateSel = tb.stateField ? `<select class="sel sm" data-c="fState" aria-label="${t('Any state')}"><option value="">${t('Any state')}</option>${tb.states.map(s => `<option value="${s}" ${S.fState === s ? 'selected' : ''}>${esc(A.enumL(tb.stateEnum, s))}</option>`).join('')}</select>` : '';
    const statusSel = tb.ownership === 'ods' ? `<select class="sel sm" data-c="fStatus" aria-label="${t('Any status')}"><option value="">${t('Any status')}</option>${Object.keys(D.STATUS).map(s => `<option value="${s}" ${S.fStatus === s ? 'selected' : ''}>${esc(L(D.STATUS[s]))}</option>`).join('')}</select>` : '';
    return `<div class="rec-wrap"><div class="grid-area">
      ${banner}
      <div class="toolbar">
        <div class="search">${I('search', 'sm')}<input id="q" placeholder="${t('Search by code, name, address…')}" value="${esc(S.q)}" data-i="q"></div>
        ${stateSel}${statusSel}
        <button class="chipf ${S.fIssues ? 'on' : ''}" data-a="fIssues">${I('alert', 'xs')}${t('With issues only')}</button>
        ${linkChip}
        <span class="sp"></span>
        <button class="btn sm" data-a="cols" id="colsBtn">${I('columns', 'sm')}${t('Columns')} <span class="faint">${cols.length}/${cs.order.length}</span></button>
      </div>
      <div class="gridbox" data-keep="grid"><table class="g" role="grid">${head}<tbody>${body}</tbody></table>${empty}</div>
      <div class="grid-foot"><span>${t('Showing')} <b>${rows.length}</b> ${t('of')} ${total} ${t('records')}</span><span class="faint">·</span><span>${t('Tip: double-click a row to edit it.')} <span class="kbd">↑</span> <span class="kbd">↓</span> ${tx('to move', 'để di chuyển')}</span>
        <span class="grow"></span>${tb.ownership === 'ods' ? Object.keys(D.STATUS).map(s => A.statusPill(s)).join(' ') : ''}</div>
    </div>${detail(tb)}</div>`;
  };

  /* ---------- detail panel ---------- */
  const histMini = (tb, r) => A.histOf ? A.histOf(tb.id, r).slice().reverse().slice(0, 4).map((v, i) => `<div class="tl-i ${i === 0 ? 'cur' : ''}"><div class="h"><b>v${v.no}</b><span class="faint small">${esc(v.from)}</span>${i === 0 ? `<span class="tag">${t('current')}</span>` : ''}</div>
    <div class="ch">${v.changes.length ? v.changes.slice(0, 3).map(c => `<span class="f">${esc(c.label)}:</span> ${esc(c.to || '—')}`).join(' · ') : tx('Created', 'Tạo mới')} <span class="faint">· ${esc(v.by)}</span></div></div>`).join('') : '';

  const detail = tb => {
    const r = S.sel && rec(tb.id, S.sel);
    if (!r) return `<aside class="detail"><div class="empty-state" style="margin:auto"><div class="ic">${I('table', 'lg')}</div>${t('Select a row to see its details, related records and history.')}</div></aside>`;
    const iss = A.issuesOf(tb.id, r);
    const tabs = [['details', t('Details')], ['related', t('Related')], tb.ownership !== 'integration' ? ['history', t('History')] : null, ['quality', t('Quality'), iss.length]].filter(Boolean);
    let body = '';
    if (S.dtab === 'details' || (S.dtab === 'history' && tb.ownership === 'integration')) {
      const pend = r._pending ? `<div class="banner warn mb-12">${I('clock')}<div class="grow"><b>${tx('Change awaiting approval', 'Thay đổi đang chờ duyệt')} · ${r._pending.ch}</b>${Object.keys(r._pending.v).map(k => { const f = F(tb, k); return `${esc(L(f.l))}: <s>${esc(plain(tb, f, r[k]) || '—')}</s> → <b>${esc(plain(tb, f, r._pending.v[k]) || '—')}</b>`; }).join('<br>')}</div></div>` : '';
      const lx = !r._pending && D.INBOX.find(x => x.table === tb.id && x.rec === r._id);
      const rejB = lx && lx.status === 'rejected' ? `<div class="banner err mb-12">${I('x')}<div class="grow"><b>${tx('Last change rejected', 'Thay đổi gần nhất bị từ chối')} · ${lx.id} · ${esc(lx.decidedBy || '')}</b>${lx.note ? esc(L(lx.note)) : ''}</div></div>` : '';
      const clB = r._pending && (D.INBOX.find(x => x.id === r._pending.ch) || {}).status === 'clarify' ? `<div class="banner info mb-12">${I('note')}<div class="grow"><b>${tx('Approver asked for clarification', 'Người duyệt yêu cầu làm rõ')} · ${r._pending.ch}</b>${esc(L(A.lastAsk(D.INBOX.find(x => x.id === r._pending.ch))))}</div></div>` : '';
      const issB = iss.length ? `<div class="banner ${A.worstSev(iss) === 'blocking' ? 'err' : 'warn'} mb-12">${I('alert')}<div class="grow"><b>${iss.length} ${tx(iss.length > 1 ? 'data quality issues' : 'data quality issue', 'lỗi chất lượng dữ liệu')}</b>${iss.map(i => `<span class="mono">${i.id}</span> ${esc(L(i.name))}`).join('<br>')}</div><button class="btn sm" data-a="dtab" data-v="quality">${t('Fix')}</button></div>` : '';
      const groups = Object.keys(tb.groups || {}).map(g => {
        const fs = tb.fields.filter(f => f.grp === g); if (!fs.length) return '';
        const st = tb.stateField ? r[tb.stateField] : null;
        return `<div class="kv-grp"><h4>${esc(L(tb.groups[g]))}</h4><div class="kv">${fs.map(f => {
          const lock = st && A.lockState(tb, f.k, st);
          return `<div>${esc(L(f.l))}${lock && A.canWrite(tb) ? `<span class="lk" title="${esc(t('Locked while the outlet is') + ' ' + A.enumL(tb.stateEnum, st))}">${I('lock', 'xs')}</span>` : ''}</div><div>${f.type === 'i18n' && r[f.k] ? `${esc(r[f.k].vi || '—')} <span class="lang-tag">VI</span><br>${esc(r[f.k].en || '—')} <span class="lang-tag">EN</span>` : A.cell(tb, f.k, r)}</div>`;
        }).join('')}</div></div>`;
      }).join('');
      const meta = tb.ownership !== 'integration' ? `<div class="kv-grp"><h4>${tx('Governance', 'Quản trị')}</h4><div class="kv">
        <div>${t('Status')}</div><div>${A.statusPill(r._status) || `<span class="pill source">${tx('Synced from', 'Đồng bộ từ')} ${tb.owner}</span>`}</div>
        <div>${tx('Last change', 'Thay đổi gần nhất')}</div><div>${esc(r._at)} · ${esc(r._by)}</div></div></div>` : '';
      const tech = A.can('tech') ? `<div class="kv-grp"><h4 style="display:flex;align-items:center;gap:8px">${t('Technical identifiers')} <span class="tag">${t('Admin only')}</span><span class="grow"></span>
          <label class="chk small" style="text-transform:none;letter-spacing:0;font-weight:500;color:var(--ink-2)"><span class="switch"><input type="checkbox" data-c="tech" ${S.tech ? 'checked' : ''}><span></span></span>${t('Show technical identifiers')}</label></h4>
        ${S.tech ? `<div class="idbox">
          ${r._uoid ? `<div class="r id-uoid"><div class="lbl">UOID<small>${tx('ODS identifier', 'Định danh ODS')}</small></div><div><span class="mono">${esc(r._uoid)}</span><div class="tiny muted">${tx('Generated by ODS once. Never changes, never reused. Foreign keys point to the Header with this UOID.', 'ODS sinh một lần. Không đổi, không tái sử dụng. Khóa ngoại trỏ tới Header mang UOID này.')}</div></div></div>` : `<div class="r"><div class="lbl">UOID</div><div class="muted small">${tx('Not assigned yet — landing rows get a UOID only when mapped.', 'Chưa có — dòng landing chỉ nhận UOID khi được ánh xạ.')}</div></div>`}
          ${(r._oids || []).map(o => `<div class="r id-oid"><div class="lbl">OID<small>${esc(o.sys)}</small></div><div><span class="mono">${esc(o.oid)}</span> ${o.writer ? `<span class="tag">${tx('System of record', 'Hệ thống gốc')}</span>` : `<span class="tag">${tx('Reference only', 'Chỉ tham chiếu')}</span>`}<div class="tiny muted">${tx('Source-system key. Used to recognise the same record on every load.', 'Khóa của hệ thống nguồn. Dùng để nhận diện cùng một bản ghi ở mỗi lần nạp.')}</div></div></div>`).join('')}
          ${tb.id === 'outlet_landing' ? `<div class="r id-oid"><div class="lbl">OID<small>DMS</small></div><div><span class="mono">${esc(r.dms_code)}</span></div></div>` : ''}
        </div>` : `<div class="small muted">${tx('Hidden for business users. Turn on to see the ODS UOID and each source system’s OID.', 'Ẩn với người dùng nghiệp vụ. Bật để xem UOID của ODS và OID của từng hệ thống nguồn.')}</div>`}</div>` : '';
      body = rejB + clB + pend + issB + groups + meta + tech;
    } else if (S.dtab === 'related') {
      const parents = tb.fields.filter(f => f.type === 'fk').map(f => { const x = A.fkTarget(f.ref, r[f.k]); const pt = T(f.ref);
        return `<div class="card mb-12"><div class="card-h"><span class="cat-dot ${pt.category}"></span><h3 class="small">${esc(L(f.l))}</h3><span class="sp"></span><span class="tiny muted">${tx('this record points to', 'bản ghi này trỏ tới')}</span></div><div class="card-b">${x ? `${A.fkChip(f, r[f.k])}<div class="tiny muted mt-8">${esc(L(pt.label))} · ${A.catChip(pt.category)}</div>` : `<span class="fk broken">${I('alert', 'xs')}${tx('Broken link', 'Liên kết hỏng')}: ${esc(r[f.k] || '—')}</span>`}</div></div>`; }).join('');
      const children = (tb.links || []).map(l => { const xs = R(l.table).filter(x => x[l.via] === r[l.key]); const ct = T(l.table);
        return `<div class="card mb-12"><div class="card-h"><span class="cat-dot ${ct.category}"></span><h3 class="small">${esc(L(l.l))}</h3><span class="tag">${xs.length}</span><span class="sp"></span>${xs.length ? `<button class="btn link small" data-a="openLink" data-v="${r._id}" data-l="${l.id}">${tx('Open all', 'Mở tất cả')} ${I('arrow', 'xs')}</button>` : ''}</div>
          <div class="card-b flush">${xs.length ? `<table class="t">${xs.slice(0, 6).map(x => `<tr class="click" data-a="goto" data-t="${l.table}" data-v="${x._id}"><td class="mono">${esc(x[ct.keyField])}</td><td>${esc(l.table === 'outlet_change_request' ? A.enumL('crType', x.type) : A.titleTxt(l.table, x))}</td><td>${l.table === 'outlet_change_request' ? esc(A.enumL('crStatus', x.status)) : A.statePill(ct, x[ct.stateField])}</td></tr>`).join('')}</table>` : `<div class="card-b small muted">${esc(L(l.rel))}: ${tx('none', 'không có')}</div>`}</div></div>`; }).join('');
      body = (parents || children) ? parents + children : `<div class="empty-state small">${tx('No relationships defined for this table.', 'Bảng này chưa có quan hệ nào.')}</div>`;
    } else if (S.dtab === 'history') {
      body = `<div class="small muted mb-12">${tx('Living Data versions of historised attributes.', 'Các phiên bản Living Data của thuộc tính được lưu lịch sử.')}</div><div class="tl">${histMini(tb, r)}</div><button class="btn sm" data-a="view" data-v="history">${tx('Open full history & compare', 'Mở lịch sử đầy đủ & so sánh')}</button>`;
    } else {
      body = iss.length ? iss.map(i => `<div class="card mb-8" style="margin-bottom:8px"><div class="card-b"><div class="row">${A.sev(i.sev)}<span class="mono small muted">${i.id}</span><span class="tag">${esc(A.checkL(i.check))}</span></div>
        <div class="strong mt-8">${esc(L(i.name))}</div>
        <div class="row mt-8">${A.canWrite(tb) ? `<button class="btn sm primary" data-a="fixRec" data-v="${i.id}">${I('wrench', 'sm')}${t('Fix')}</button>` : tb.ownership === 'source' && A.can('corr') ? `<button class="btn sm" data-a="corr" data-v="${r._id}" data-f="${i.fields[0] || ''}">${I('send', 'sm')}${t('Request a correction')}</button>` : ''}<button class="btn sm ghost" data-a="openRule" data-v="${i.id}">${tx('Rule details', 'Chi tiết quy tắc')}</button></div></div></div>`).join('')
        : `<div class="banner ok">${I('check')}<div class="grow"><b>${t('No issues')}</b>${tx('All active rules pass for this record.', 'Bản ghi đạt mọi quy tắc đang áp dụng.')}</div></div>`;
    }
    let foot = '';
    const pIt = r._pending ? D.INBOX.find(x => x.id === r._pending.ch) : D.INBOX.find(x => x.kind === 'create' && x.table === tb.id && x.rec === r._id && (x.status === 'awaiting' || x.status === 'clarify')), pMine = pIt && pIt.by === S.user;
    const locked = !!(r._pending || pIt);
    const lastIt = D.INBOX.find(x => x.table === tb.id && x.rec === r._id);
    const sentBack = !r._pending && lastIt && lastIt.status === 'rejected' && lastIt.by === S.user ? lastIt : null;
    if (A.canWrite(tb) && sentBack) {
      foot = `<button class="btn primary" data-a="reopen" data-v="${sentBack.id}">${I('edit', 'sm')}${tx('Edit and resubmit', 'Sửa và gửi lại')}</button><span class="small muted" style="align-self:center">${sentBack.id} ${tx('was rejected', 'bị từ chối')}</span>`;
    } else if (A.canWrite(tb)) {
      foot = (pMine && pIt.status === 'clarify' ? `<button class="btn primary" data-a="openReq" data-v="${pIt.id}">${I('note', 'sm')}${tx('Answer the approver', 'Trả lời người duyệt')}</button>`
          : `<button class="btn primary" data-a="edit" data-v="${r._id}" ${locked ? 'disabled' : ''}>${I('edit', 'sm')}${t('Edit')}</button>`)
        + (pMine ? `<button class="btn" data-a="withdraw" data-v="${pIt.id}">${I('undo', 'sm')}${tx('Withdraw', 'Rút lại')}</button>`
          : A.can('retire') ? `<button class="btn" data-a="del" data-v="${r._id}" ${locked ? 'disabled' : ''}>${I('trash', 'sm')}${t('Delete')}</button>` : '')
        + (locked ? `<span class="small muted" style="align-self:center">${tx('Locked until', 'Khóa đến khi')} ${pIt ? pIt.id : r._pending.ch} ${tx('is decided', 'được quyết định')}</span>` : '');
    } else if (tb.ownership === 'source' && A.can('corr')) {
      foot = `<button class="btn primary" data-a="corr" data-v="${r._id}">${I('send', 'sm')}${t('Request a correction')}</button><span class="small muted" style="align-self:center">${tx('Fixed at source by', 'Sửa tại nguồn bởi')} ${tb.owner}</span>`;
    } else foot = `<span class="small muted">${I('eye', 'sm')} ${A.can('review') ? tx('Approvers review changes in Approvals; records are read-only here.', 'Người duyệt xem xét thay đổi trong mục Phê duyệt; bản ghi ở đây chỉ đọc.') : t('View only')}</span>`;
    return `<aside class="detail" aria-label="${t('Details')}">
      <div class="detail-h"><div class="row" style="align-items:flex-start"><div class="grow"><div class="ttl">${A.title(tb.id, r)}</div>
        <div class="meta"><span class="mono small muted">${esc(r[tb.keyField])}</span>${tb.stateField ? A.statePill(tb, r[tb.stateField]) : ''}${A.statusPill(r._status)}</div></div>
        <button class="btn sm icon ghost" data-a="sel" data-v="" aria-label="${t('Close')}">${I('x', 'sm')}</button></div>
        <div class="tabs">${tabs.map(([k, l, n]) => `<button class="tab ${S.dtab === k ? 'on' : ''}" data-a="dtab" data-v="${k}">${esc(l)}${n ? `<span class="ct warn">${n}</span>` : ''}</button>`).join('')}</div></div>
      <div class="detail-b" data-keep="detail">${body}</div>
      <div class="detail-f">${foot}</div></aside>`;
  };

  /* ---------- column chooser popover ---------- */
  const colPop = () => {
    const tb = T(S.table), cs = A.colState(tb.id), shown = cs.order.filter(k => !cs.hidden.includes(k)), hidden = cs.order.filter(k => cs.hidden.includes(k));
    const row = (k, i, vis) => `<div class="colrow" ${vis ? `draggable="true" data-col="${k}"` : ''}>${vis ? `<span class="grip">${I('grip', 'sm')}</span>` : '<span style="width:14px"></span>'}
      <label class="chk lbl"><input type="checkbox" data-c="colVis" data-v="${k}" ${vis ? 'checked' : ''}>${esc(A.colLabel(tb, k))}</label>
      ${vis ? `<button class="btn sm icon ghost" data-a="colMove" data-v="${k}" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="Up">${I('up', 'xs')}</button><button class="btn sm icon ghost" data-a="colMove" data-v="${k}" data-d="1" ${i === shown.length - 1 ? 'disabled' : ''} aria-label="Down">${I('chevd', 'xs')}</button>` : ''}</div>`;
    return `<div class="pop" style="top:${S.pop.y}px;left:${S.pop.x}px" role="dialog" aria-label="${t('Columns')}">
      <div class="pop-h">${I('columns', 'sm')}${t('Columns')}<span class="grow"></span><button class="btn sm ghost" data-a="colReset">${t('Reset')}</button></div>
      <div class="pop-b"><div class="colsec">${t('Shown')} · ${shown.length}</div>${shown.map((k, i) => row(k, i, true)).join('')}
        ${hidden.length ? `<div class="colsec">${t('Hidden')} · ${hidden.length}</div>${hidden.map((k, i) => row(k, i, false)).join('')}` : ''}</div>
      <div class="pop-f">${t('Drag or use the arrows to reorder.')} ${t('Your column layout is saved for this table.')}</div></div>`;
  };

  /* ============================== CREATE / EDIT (Draft change → Validate → Publish) ============================== */
  A.nextCode = () => 'OUT-' + String(Math.max(...R('outlet').map(r => +String(r.code).replace(/\D/g, '') || 0)) + 1).padStart(4, '0');
  const blank = tb => {
    if (tb.id === 'outlet') return { code: A.nextCode(), name: '', type: 'grocery', channel: 'GT', owner: '', phone: '', address: '', ward: '', district: '', lat: '', lng: '', scale: 'small', state: 'draft' };
    if (tb.id === 'channel') return { code: '', name: { vi: '', en: '' }, desc: { vi: '', en: '' }, active: true, sort: R('channel').length + 1 };
    const o = {}; tb.fields.forEach(f => { o[f.k] = ''; }); return o;
  };
  A.openEdit = (mode, id, focus) => {
    const tb = T(S.table), r = id ? rec(S.table, id) : null;
    const v = {}; if (r) tb.fields.forEach(f => { v[f.k] = clone(r[f.k] ?? ''); }); else Object.assign(v, blank(tb));
    S.modal = { type: 'edit', mode, tid: S.table, id, v, step: 1, dupAck: false, focus: focus || null, touched: {}, tried: false, comment: '' };
  };
  const opOf = m => m.mode === 'create' ? 'C' : 'U';
  const changesOf = m => {
    if (m.mode !== 'edit') return [];
    const tb = T(m.tid), r = rec(m.tid, m.id);
    return tb.fields.filter(f => JSON.stringify(r[f.k] ?? '') !== JSON.stringify(m.v[f.k] ?? '')).map(f => f.k);
  };
  const editState = m => { const tb = T(m.tid); return m.mode === 'edit' ? rec(m.tid, m.id)[tb.stateField] : 'draft'; };
  const dupsOf = m => (m.tid === 'outlet' && D.MATCH.runInCreate && (m.v.name || m.v.address || m.v.phone)) ? A.findDups(m.v, m.id) : [];

  const fieldInput = (tb, f, m, res) => {
    const st = tb.stateField ? editState(m) : null;
    const lock = st && A.lockState(tb, f.k, st);
    const createState = m.mode === 'create' && f.type === 'state';
    const dis = lock || createState ? 'disabled' : '';
    const id = 'f-' + f.k, v = m.v[f.k];
    const msgs = (m.touched[f.k] || m.tried) ? res.filter(x => x.fail && x.rule.fields.includes(f.k)) : [];
    const cls = msgs.some(x => x.rule.sev === 'blocking') ? 'err' : msgs.length ? 'warn' : '';
    let input;
    if (f.type === 'enum' || f.type === 'state') input = `<select id="${id}" class="sel ${cls}" data-c="fv" data-k="${f.k}" ${dis}>${Object.keys(D.ENUMS[f.en]).map(k => `<option value="${k}" ${v === k ? 'selected' : ''}>${esc(A.enumL(f.en, k))}</option>`).join('')}</select>`;
    else if (f.type === 'fk') {
      const rt = T(f.ref);
      input = `<select id="${id}" class="sel ${cls}" data-c="fv" data-k="${f.k}" ${dis}><option value="">—</option>${R(f.ref).map(x => { const kv = x[REFKEY[f.ref]], off = f.ref === 'channel' && !x.active; return `<option value="${kv}" ${v === kv ? 'selected' : ''} ${off ? 'disabled' : ''}>${esc(A.fkText(f.ref, x))}${off ? ' — ' + t('Inactive') : ''}</option>`; }).join('')}</select>`;
      input += `<span class="hint">${tx('Shows', 'Hiển thị')} ${esc(L(rt.label))} ${tx('by name and code', 'theo tên và mã')}</span>`;
    } else if (f.type === 'i18n') input = `<div class="i18n-pair"><div><span class="lang-tag">VI</span><input id="${id}-vi" class="inp ${cls}" data-i="fv" data-k="${f.k}" data-l="vi" value="${esc((v || {}).vi)}" ${dis}></div><div><span class="lang-tag">EN</span><input id="${id}-en" class="inp ${cls}" data-i="fv" data-k="${f.k}" data-l="en" value="${esc((v || {}).en)}" ${dis}></div></div>`;
    else if (f.type === 'bool') input = `<label class="chk"><span class="switch"><input id="${id}" type="checkbox" data-c="fvb" data-k="${f.k}" ${v ? 'checked' : ''} ${dis}><span></span></span>${v ? t('Active') : t('Inactive')}</label>`;
    else input = `<input id="${id}" class="inp ${cls} ${f.mono ? 'mono' : ''}" data-i="fv" data-k="${f.k}" value="${esc(v)}" ${dis} ${f.type === 'num' ? 'inputmode="decimal"' : ''} autocomplete="off">`;
    const changed = m.mode === 'edit' && changesOf(m).includes(f.k);
    const wide = ['address', 'name', 'requested', 'desc'].includes(f.k) && f.type !== 'i18n' ? '' : '';
    return `<div class="fld ${changed ? 'changed' : ''} ${f.type === 'i18n' ? 'wide' : ''} ${wide}">
      <label for="${id}">${esc(L(f.l))}${f.req ? '<span class="req">*</span>' : ''}${lock ? `<span class="lockt" title="${esc(tx('Configured in Editable fields by state (isUpdate matrix)', 'Cấu hình tại Trường được sửa theo trạng thái (ma trận isUpdate)'))}">${I('lock', 'xs')}${t('Locked while the outlet is')} ${esc(A.enumL(tb.stateEnum, lock).toLowerCase())}</span>` : createState ? `<span class="lockt">${I('info', 'xs')}${tx('New outlets start as Draft', 'Điểm bán mới bắt đầu ở trạng thái Nháp')}</span>` : changed ? `<span class="lockt" style="color:var(--validated)">${tx('changed', 'đã sửa')}</span>` : ''}</label>
      ${input}${msgs.map(x => `<span class="msg ${x.rule.sev}">${I(x.rule.sev === 'blocking' ? 'block' : 'alert', 'xs')}<span class="mono">${x.rule.id}</span> ${esc(L(x.rule.name))}</span>`).join('')}</div>`;
  };

  const stepper = (cur, sub) => {
    const s = [[t('Draft change'), `<span title="${esc(tx(`Your change is kept as a draft inside ${A.ctxName()} until it is approved. A draft is not a data space: nothing moves to another space when it is published.`, `Thay đổi được giữ dạng nháp trong ${A.ctxName()} cho tới khi được duyệt. Bản nháp không phải là không gian dữ liệu: khi xuất bản, dữ liệu không chuyển sang không gian khác.`))}">${tx('Saved, not yet visible to consumers', 'Đã lưu, người dùng dữ liệu chưa thấy')}</span>`], [t('Validate'), tx('Rules & duplicate check', 'Quy tắc & kiểm tra trùng')], [t('Publish'), tx('After four-eyes approval', 'Sau phê duyệt bốn mắt')]];
    return `<div class="stepper">${s.map(([l, d], i) => `${i ? `<div class="step-line ${i < cur ? 'done' : ''}"></div>` : ''}<div class="step ${i + 1 < cur ? 'done' : i + 1 === cur ? 'cur' : ''}"><span class="n">${i + 1 < cur ? I('check', 'xs') : i + 1}</span><span>${l}<small>${i + 1 === cur && sub ? sub : d}</small></span></div>`).join('')}</div>`;
  };
  A.stepper = stepper;

  A.modals.edit = m => {
    const tb = T(m.tid), r = m.id ? rec(m.tid, m.id) : null, op = opOf(m);
    const res = A.runValidation(m.tid, m.v, m.id, op);
    const dups = dupsOf(m), hard = dups.filter(d => d.score >= D.MATCH.threshold);
    const changes = changesOf(m);
    const title = m.mode === 'create' ? `${t('New')} ${L(tb.label).toLowerCase()}` : `${t('Edit')} · ${A.titleTxt(m.tid, r)}`;
    let body = '', foot = '';
    if (m.step === 1) {
      const st = tb.stateField ? editState(m) : null;
      const locked = st ? tb.fields.filter(f => A.lockState(tb, f.k, st)) : [];
      const lockB = m.mode === 'edit' && locked.length ? `<div class="banner info mb-12">${I('lock')}<div class="grow"><b>${tx('This outlet is', 'Điểm bán đang ở trạng thái')} ${esc(A.enumL(tb.stateEnum, st))} — ${locked.length} ${tx('fields are locked', 'trường bị khóa')}</b>${esc(locked.map(f => L(f.l)).join(', '))}. ${tx('Rules come from the isUpdate matrix and are enforced by the backend too.', 'Quy tắc lấy từ ma trận isUpdate và cũng được backend áp dụng.')}</div></div>` : '';
      const groups = Object.keys(tb.groups).map(g => { const fs = tb.fields.filter(f => f.grp === g); return fs.length ? `<div class="fgrp"><h4>${esc(L(tb.groups[g]))}</h4><div class="fields">${fs.map(f => fieldInput(tb, f, m, res)).join('')}</div></div>` : ''; }).join('');
      const dupCard = m.tid === 'outlet' ? (dups.length ? `<div class="dup hit"><div class="dup-h">${I('copy', 'sm')}${t('Possible duplicates')}<span class="grow"></span><span class="tiny">${tx('rules', 'quy tắc')} v${D.MATCH.version}</span></div>
        ${dups.map(d => `<div class="dup-item"><div class="row"><b class="grow">${esc(A.titleTxt('outlet', d.r))}</b><span class="score ${A.scoreCls(d.score)}">${A.pct(d.score)}</span></div>
          <div class="small muted"><span class="mono">${esc(d.r.code)}</span> · ${esc(d.r.address)} · ${esc(d.r.phone || '—')}</div>
          <div class="tiny muted">${d.parts.map(p => `${esc(L(F(tb, p.k).l))} ${A.pct(p.sim)}`).join(' · ')}</div>
          <div class="row mt-8"><button class="btn sm" data-a="openDup" data-v="${d.r._id}">${t('Open existing outlet instead')}</button></div></div>`).join('')}
        ${hard.length ? `<div class="dup-item" style="background:var(--surface-2)">${m.dupAck ? `<span class="small" style="color:var(--published)">${I('check', 'xs')} ${tx('You confirmed this is not a duplicate. The approver will see your decision.', 'Bạn đã xác nhận không trùng. Người duyệt sẽ thấy quyết định này.')}</span>` : `<button class="btn sm" data-a="dupAck">${I('check', 'sm')}${t('Not a duplicate — continue')}</button>`}</div>` : ''}</div>`
        : `<div class="dup"><div class="dup-h">${I('copy', 'sm')}${tx('Duplicate check', 'Kiểm tra trùng')}<span class="grow"></span><span class="tiny muted">${tx('live', 'trực tiếp')}</span></div><div class="dup-item small muted">${I('check', 'xs')} ${t('No likely duplicates so far.')} ${t('Checked on name, address and phone.')}</div></div>`) : '';
      const failing = res.filter(x => x.fail);
      const live = `<div class="card"><div class="card-h"><h3 class="small">${tx('Live checks', 'Kiểm tra trực tiếp')}</h3><span class="sp"></span><span class="tiny muted">${res.length} ${tx('rules', 'quy tắc')} · ${op === 'C' ? t('Create') : t('Update')}</span></div><div class="card-b small">
        ${failing.length ? failing.map(x => `<div class="row" style="align-items:flex-start;margin-bottom:6px">${A.sev(x.rule.sev)}<span><span class="mono">${x.rule.id}</span> ${esc(L(x.rule.name))}</span></div>`).join('') : `<span style="color:var(--published)">${I('check', 'xs')} ${tx('All rules pass so far', 'Hiện đạt mọi quy tắc')}</span>`}</div></div>`;
      const sample = m.mode === 'create' && m.tid === 'outlet' ? `<div class="card"><div class="card-b small"><div class="muted mb-8">${I('spark', 'xs')} ${tx('Prototype helper', 'Trợ giúp demo')}</div><div class="row wrap"><button class="btn sm" data-a="sample" data-v="new">${tx('Sample: new outlet', 'Mẫu: điểm bán mới')}</button><button class="btn sm" data-a="sample" data-v="dup">${tx('Sample: likely duplicate', 'Mẫu: có thể trùng')}</button></div></div></div>` : '';
      body = `<div class="form-wrap"><div>${lockB}${groups}</div><div class="side-panel">${dupCard}${live}${sample}</div></div>`;
      foot = `<button class="btn" data-a="closeModal">${t('Cancel')}</button><span class="sp"></span>${m.mode === 'edit' ? `<span class="small muted">${changes.length} ${tx(changes.length === 1 ? 'change' : 'changes', 'thay đổi')}</span>` : ''}
        <button class="btn primary" data-a="toValidate" ${m.mode === 'edit' && !changes.length ? 'disabled' : ''}>${t('Save draft')} → ${t('Validate')}</button>`;
    } else if (m.step === 2) {
      const fails = res.filter(x => x.fail), blocks = fails.filter(x => x.rule.sev === 'blocking'), warns = fails.filter(x => x.rule.sev === 'warning');
      const dupBlock = hard.length && !m.dupAck;
      const nb = blocks.length + (dupBlock ? 1 : 0);
      const summary = nb ? `<div class="banner err mb-12">${I('block')}<div class="grow"><b>${nb} ${tx('blocking issue(s) — fix before submitting', 'lỗi chặn — cần sửa trước khi gửi')}</b>${tx('Your change is saved as a draft (Pending).', 'Thay đổi đã được lưu dạng nháp (Chờ kiểm tra).')}</div></div>`
        : warns.length ? `<div class="banner warn mb-12">${I('alert')}<div class="grow"><b>${tx('Validated with', 'Đã kiểm tra, có')} ${warns.length} ${tx('warning(s)', 'cảnh báo')}</b>${tx('Warnings do not block. The approver will see them.', 'Cảnh báo không chặn. Người duyệt sẽ thấy các cảnh báo này.')}</div></div>`
          : `<div class="banner ok mb-12">${I('check')}<div class="grow"><b>${tx('All checks passed — status Validated', 'Đạt mọi kiểm tra — trạng thái Đã kiểm tra')}</b>${tx('Submit it for approval to publish.', 'Gửi phê duyệt để xuất bản.')}</div></div>`;
      const items = res.slice().sort((a, b) => (b.fail - a.fail) || (a.rule.sev === 'blocking' ? -1 : 1)).map(x => `<div class="vitem"><span class="rid">${x.rule.id}</span><div><div>${esc(L(x.rule.name))}</div><div class="tiny muted">${esc(A.checkL(x.rule.check))} · ${x.rule.fields.map(k => L(F(tb, k).l)).join(', ')}</div></div>${x.fail ? A.sev(x.rule.sev) : A.sev('ok')}</div>`).join('');
      const dupItem = m.tid === 'outlet' ? `<div class="vitem"><span class="rid">MATCH v${D.MATCH.version}</span><div><div>${tx('Duplicate check', 'Kiểm tra trùng')}</div><div class="tiny muted">${hard.length ? `${tx('Similar to', 'Tương tự')} ${esc(hard[0].r.code)} ${esc(A.titleTxt('outlet', hard[0].r))} (${A.pct(hard[0].score)})${m.dupAck ? ' · ' + tx('confirmed not a duplicate', 'đã xác nhận không trùng') : ''}` : tx('No outlet above the', 'Không có điểm bán vượt ngưỡng') + ' ' + A.pct(D.MATCH.threshold)}</div></div>${dupBlock ? A.sev('blocking') : hard.length ? A.sev('warning') : A.sev('ok')}</div>` : '';
      const diff = m.mode === 'edit' ? `<h4 class="small muted mt-16 mb-8" style="text-transform:uppercase;letter-spacing:.06em">${t('Changes')}</h4><div class="diff"><div class="hd">${t('Field')}</div><div class="hd">${t('Current value')}</div><div class="hd">${t('Proposed value')}</div>${changes.map(k => { const f = F(tb, k); return `<div class="fl">${esc(L(f.l))}</div><div class="old">${esc(plain(tb, f, r[k]) || '—')}</div><div class="new">${esc(plain(tb, f, m.v[k]) || '—')}</div>`; }).join('')}</div>` : '';
      const needR = A.needReason(m), okR = !needR || (m.comment || '').trim().length >= 10;
      body = `${summary}<div class="vlist">${items}${dupItem}</div>${diff}
        <div class="fld mt-16"><label for="f-comment">${needR ? tx('Reason for the state change', 'Lý do đổi trạng thái') + '<span class="req">*</span>' : t('Comment')} <span class="faint">(${tx('for the approver and the audit trail', 'cho người duyệt và nhật ký kiểm toán')})</span></label><textarea id="f-comment" class="inp" data-i="comment" placeholder="${esc(tx('Why is this change needed? e.g. confirmed by phone with the owner', 'Vì sao cần thay đổi? VD: đã xác nhận qua điện thoại với chủ cửa hàng'))}">${esc(m.comment)}</textarea>${needR ? `<span class="hint">${tx('Required when the outlet state changes, at least 10 characters.', 'Bắt buộc khi đổi trạng thái điểm bán, tối thiểu 10 ký tự.')}</span>` : ''}</div>`;
      foot = `<button class="btn" data-a="backEdit">${I('chev', 'sm')}${t('Back to edit')}</button><span class="sp"></span>${dupBlock ? `<button class="btn" data-a="dupAck">${t('Not a duplicate — continue')}</button>` : ''}<button class="btn primary" id="btnSubmit" data-a="submit" data-nb="${nb}" ${nb || !okR ? 'disabled' : ''}>${I('send', 'sm')}${t('Submit for approval')}</button>`;
    } else {
      body = `<div style="text-align:center;padding:24px 12px"><div style="width:56px;height:56px;border-radius:50%;background:var(--ok-bg);color:var(--ok);display:grid;place-items:center;margin:0 auto 12px">${I('send', 'lg')}</div>
        <h2 style="margin:0 0 6px;font-size:18px">${t('Sent for approval')} · ${m.ch}</h2>
        <div class="muted">${tx('An approver (four-eyes rule — not you) reviews it. Once approved it is published to', 'Một người duyệt (nguyên tắc bốn mắt — không phải bạn) sẽ xem xét. Khi được duyệt, thay đổi được xuất bản vào')} <b>${esc(A.ctxName())}</b>.</div>
        <div class="row" style="justify-content:center;margin-top:16px">${A.statusPill('validated')}<span class="faint">→</span>${A.statusPill('published')}</div></div>`;
      foot = `<span class="sp"></span><button class="btn" data-a="global" data-v="inbox" data-f="mine">${t('My requests')}</button><button class="btn primary" data-a="closeModal">${t('Close')}</button>`;
    }
    const sub = m.step === 2 ? A.statusPill(res.some(x => x.fail && x.rule.sev === 'blocking') || (hard.length && !m.dupAck) ? 'pending' : 'validated') : m.step === 3 ? tx('Awaiting approver', 'Chờ người duyệt') : '';
    return `<div class="modal lg" data-a="noop" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="modal-h"><div class="grow"><h2>${esc(title)}</h2><div class="sub">${esc(A.ctxName())} · ${esc(L(tb.label))} · ${A.catChip(tb.category)}</div></div><button class="btn icon ghost" data-a="closeModal" aria-label="${t('Close')}">${I('x')}</button></div>
      <div class="modal-stepper">${stepper(m.step, sub)}</div>
      <div class="modal-b" data-keep="modal">${body}</div><div class="modal-f">${foot}</div></div>`;
  };

  /* ---------- correction request (source-owned data) ---------- */
  A.modals.corr = m => {
    const tb = T(m.tid), r = m.id && rec(m.tid, m.id);
    const f = m.field && F(tb, m.field);
    return `<div class="modal md" data-a="noop" role="dialog" aria-modal="true">
      <div class="modal-h"><div class="grow"><h2>${t('Request a correction')}</h2><div class="sub">${esc(L(tb.label))} · ${tx('owned by', 'thuộc sở hữu của')} <b>${tb.owner}</b> · ${tx('cannot be edited in ODS', 'không sửa được trên ODS')}</div></div><button class="btn icon ghost" data-a="closeModal">${I('x')}</button></div>
      <div class="modal-b"><div class="col gap-12">
        <div class="fld"><label for="c-rec">${tx('Record', 'Bản ghi')}</label><select id="c-rec" class="sel" data-c="corrRec"><option value="">—</option>${R(m.tid).map(x => `<option value="${x._id}" ${x._id === m.id ? 'selected' : ''}>${esc(x[tb.keyField])} · ${esc(tb.id === 'outlet_change_request' ? A.titleTxt('outlet', A.fkTarget('outlet', x.outlet) || {}) + ' – ' + A.enumL('crType', x.type) : A.titleTxt(tb.id, x))}</option>`).join('')}</select></div>
        <div class="fld"><label for="c-field">${t('Field')}</label><select id="c-field" class="sel" data-c="corrField"><option value="">—</option>${tb.fields.map(x => `<option value="${x.k}" ${x.k === m.field ? 'selected' : ''}>${esc(L(x.l))}</option>`).join('')}</select></div>
        <div class="fields"><div class="fld"><label>${t('Current value')}</label><div class="inp" style="display:flex;align-items:center;background:var(--surface-3)">${r && f ? esc(plain(tb, f, r[f.k]) || '—') : '—'}</div></div>
          <div class="fld"><label for="c-to">${t('Proposed value')}</label><input id="c-to" class="inp" data-i="corrTo" value="${esc(m.to)}"></div></div>
        <div class="fld"><label for="c-reason">${t('Reason')}</label><textarea id="c-reason" class="inp" data-i="corrReason" placeholder="${esc(tx('What is wrong and how you know', 'Sai ở đâu và căn cứ'))}">${esc(m.reason)}</textarea></div>
        <div class="banner info">${I('send')}<div class="grow"><b>${t('Send to')}: ${tb.owner} ${tx('data team', 'đội dữ liệu')}</b>${tx(`${tb.owner} is the system of record. They fix it at source; ODS receives the correction on the next sync. You can follow it in Correction requests.`, `${tb.owner} là hệ thống gốc. Họ sửa tại nguồn; ODS nhận bản sửa ở lần đồng bộ sau. Theo dõi trong mục Yêu cầu chỉnh sửa.`)}${m.origin ? `<br>${tx('Raised from rule', 'Phát sinh từ quy tắc')} <span class="mono">${m.origin}</span>` : ''}</div></div>
      </div></div>
      <div class="modal-f"><span class="sp"></span><button class="btn" data-a="closeModal">${t('Cancel')}</button><button class="btn primary" data-a="corrSend" ${m.id && m.field && m.to && m.reason ? '' : 'disabled'}>${I('send', 'sm')}${t('Send correction request')}</button></div></div>`;
  };

  /* ---------- delete (DG-08 Delete rules) ---------- */
  A.deleteChecks = (tid, r) => {
    const tb = T(tid);
    return A.rulesFor(tid).filter(x => x.ops.includes('D')).map(x => {
      let fail = false;
      if (x.id === 'R-OUT-009') fail = tb.deleteIn && !tb.deleteIn[tb.states.indexOf(r.state)];
      if (x.id === 'R-OUT-008') fail = R('outlet_change_request').some(c => c.outlet === r._id);
      if (x.id === 'R-CH-003') fail = R('outlet').some(o => o.channel === r.code);
      return { rule: x, fail };
    });
  };
  A.modals.del = m => {
    const tb = T(m.tid), r = rec(m.tid, m.id), checks = A.deleteChecks(m.tid, r), bad = checks.filter(c => c.fail);
    return `<div class="modal md" data-a="noop" role="dialog" aria-modal="true">
      <div class="modal-h"><div class="grow"><h2>${t('Delete')} · ${A.title(m.tid, r)}</h2><div class="sub">${tx('Delete rules (operation D) are checked before anything is sent', 'Kiểm tra các quy tắc Xóa (thao tác D) trước khi gửi')}</div></div><button class="btn icon ghost" data-a="closeModal">${I('x')}</button></div>
      <div class="modal-b">${bad.length ? `<div class="banner err mb-12">${I('block')}<div class="grow"><b>${tx('This record cannot be deleted', 'Không thể xóa bản ghi này')}</b>${tx('Consider changing its state instead (e.g. Closed).', 'Hãy cân nhắc đổi trạng thái (VD: Đã đóng).')}</div></div>` : `<div class="banner warn mb-12">${I('alert')}<div class="grow"><b>${tx('Deletion goes through approval', 'Việc xóa phải qua phê duyệt')}</b>${tx('The record stays visible until an approver confirms. Its history is kept.', 'Bản ghi vẫn hiển thị đến khi được duyệt. Lịch sử được giữ lại.')}</div></div>`}
        <div class="vlist">${checks.map(c => `<div class="vitem"><span class="rid">${c.rule.id}</span><div>${esc(L(c.rule.name))}</div>${c.fail ? A.sev('blocking') : A.sev('ok')}</div>`).join('')}</div></div>
      <div class="modal-f"><span class="sp"></span><button class="btn" data-a="closeModal">${t('Cancel')}</button><button class="btn danger" data-a="delSubmit" ${bad.length ? 'disabled' : ''}>${I('trash', 'sm')}${tx('Request deletion', 'Gửi yêu cầu xóa')}</button></div></div>`;
  };

  /* ---------- notes drawer ---------- */
  A.notesKey = () => {
    if (S.modal && window.DSW_NOTES[S.modal.type]) return S.modal.type;
    if (S.global) return S.global;
    if (S.view === 'quality' && S.fix) return 'quality-fix';
    return S.view;
  };
  const notesDrawer = () => {
    const N = window.DSW_NOTES || {}, k = A.notesKey(), n = N[k] || N.shell;
    const sec = x => `<h4>${tx('Pierre’s comments addressed', 'Góp ý của Pierre được xử lý')}</h4>${x.pierre.map(p => `<div class="note-c"><div class="src">${esc(p.src)}</div><q>${esc(p.q)}</q><div class="how">${esc(L(p.how))}</div></div>`).join('')}
      <h4>${tx('What the CDM/LDM must provide', 'CDM/LDM cần cung cấp')}</h4><div class="note-ldm">${esc(x.ldm)}</div>${x.open ? `<h4>${tx('Open points', 'Điểm cần chốt')}</h4><div class="small">${esc(L(x.open))}</div>` : ''}`;
    return `<div class="notes" role="complementary"><div class="notes-h"><div class="grow"><div class="tiny" style="color:#8A6A10;font-weight:700;text-transform:uppercase;letter-spacing:.06em">${t('Design notes')}</div><h3>${esc(L(n.title))}</h3><div class="small muted">${esc(L(n.dg || ''))}</div></div><button class="btn icon ghost" data-a="notes">${I('x')}</button></div>
      <div class="notes-b">${sec(n)}${k !== 'shell' && N.shell ? `<details class="mt-16"><summary class="small strong" style="cursor:pointer">${esc(L(N.shell.title))}</summary><div class="mt-8">${sec(N.shell)}</div></details>` : ''}</div></div>`;
  };

  /* ============================== RENDER ============================== */
  const root = document.getElementById('app'), ov = document.getElementById('overlay');
  /* Overlays animate only the first time they appear, not on every re-render. */
  const shown = { modal: null, pop: null, notes: false, toasts: new Set() };
  const animOnce = (html, isNew) => isNew ? html.replace(/^(\s*<\w+[^>]*?class=")/, '$1anim ') : html;
  function renderOverlay() {
    const m = S.modal && A.modals[S.modal.type];
    const mKey = m ? S.modal.type + ':' + (S.modal.id || S.modal.rid || S.modal.mode || '') : null;
    const pKey = S.pop ? JSON.stringify(S.pop).slice(0, 60) : null;
    const html = (m ? `<div class="scrim ${mKey !== shown.modal ? 'anim' : ''}" data-a="closeModal">${m(S.modal)}</div>` : '')
      + (S.pop ? animOnce(colPop(), pKey !== shown.pop) : '')
      + (S.notes ? animOnce(notesDrawer(), !shown.notes) : '')
      + `<div class="toasts" aria-live="polite">${S.toasts.map(x => `<div class="toast ${x.kind} ${shown.toasts.has(x.id) ? '' : 'anim'}"><span class="ic">${I(x.kind === 'err' ? 'alert' : 'check')}</span><span>${x.msg}</span></div>`).join('')}</div>`;
    ov.innerHTML = html;
    shown.modal = mKey; shown.pop = pKey; shown.notes = !!S.notes; shown.toasts = new Set(S.toasts.map(x => x.id));
  }
  let pending = null;
  function render() {
    clearTimeout(pending); pending = null;
    const ae = document.activeElement, fid = ae && ae.id;
    let selr = null; try { selr = fid && ae.selectionStart != null ? [ae.selectionStart, ae.selectionEnd] : null; } catch (e) { }
    const scr = {}; document.querySelectorAll('[data-keep]').forEach(e => { scr[e.dataset.keep] = [e.scrollTop, e.scrollLeft]; });
    document.documentElement.lang = S.lang;
    if (!S.user) { root.innerHTML = A.loginView(); S.modal = null; S.pop = null; S.notes = false; renderOverlay(); }
    else { root.innerHTML = header() + `<div class="body">${sidebar()}${main()}</div>`; renderOverlay(); }
    document.querySelectorAll('[data-keep]').forEach(e => { const s = scr[e.dataset.keep]; if (s) { e.scrollTop = s[0]; e.scrollLeft = s[1]; } });
    if (fid) { const el = document.getElementById(fid); if (el && !el.disabled) { el.focus({ preventScroll: true }); if (selr && el.setSelectionRange) try { el.setSelectionRange(selr[0], selr[1]); } catch (e) { } } }
    if (S.modal && S.modal.focus) { const el = document.getElementById('f-' + S.modal.focus) || document.getElementById('f-' + S.modal.focus + '-vi'); S.modal.focus = null; if (el && !el.disabled) { el.focus(); el.scrollIntoView({ block: 'center' }); } }
  }
  A.render = render;
  const schedule = () => { clearTimeout(pending); pending = setTimeout(render, 140); };

  /* ============================== ACTIONS ============================== */
  const act = A.act, chg = A.chg, inp = A.inp;
  /* E3-04: business viewers (no edit, review or technical rights) start on Published records only; they can still pick another status */
  A.defaultStatus = () => (A.hasCap('edit') || A.hasCap('review') || A.hasCap('tech')) ? '' : 'published';
  /* E1-02/E1-03: technical view defaults on for roles with technical rights; the user's own choice is remembered */
  A.defaultTech = () => { const saved = S.user ? LS('tech.' + S.user) : null; return saved === null || saved === undefined ? A.hasCap('tech') : !!saved; };
  const resetFilters = A.resetFilters = () => { S.q = ''; S.fState = ''; S.fStatus = A.defaultStatus(); S.fIssues = false; S.fLink = null; S.sort = { k: null, dir: 1 }; };
  A.goTable = (tid, view = 'records') => { if (S.table !== tid) { resetFilters(); S.sel = null; S.fix = null; } S.table = tid; S.view = view; S.global = null; S.dtab = 'details'; };

  act.noop = () => false;
  act.lang = v => { S.lang = v; LS('lang', v); };
  act.notes = () => { S.notes = !S.notes; };
  act.pkg = v => { S.closed[v] = !S.closed[v]; };
  act.cat = v => { S.cat = v; };
  act.table = v => { if (!T(v) || T(v).noAccess) return false; A.goTable(v); const first = R(v)[0]; S.sel = S.sel && rec(v, S.sel) ? S.sel : first ? first._id : null; };
  act.view = v => { S.view = v; S.fix = null; S.global = null; };
  act.global = (v, el) => { S.global = v; if (v === 'inbox') { S.inboxF = el.dataset.f || 'awaiting'; S.inboxSel = null; } S.modal = null; };
  act.sel = v => { S.sel = v || null; };
  act.dtab = v => { S.dtab = v; };
  act.sort = v => { S.sort = S.sort.k === v ? (S.sort.dir > 0 ? { k: v, dir: -1 } : { k: null, dir: 1 }) : { k: v, dir: 1 }; };
  act.fIssues = () => { S.fIssues = !S.fIssues; };
  act.clearLink = () => { S.fLink = null; };
  act.clearFilters = () => resetFilters();
  act.openReq = v => { S.global = 'inbox'; S.inboxF = 'mine'; S.inboxSel = v; S.modal = null; };
  act.goto = (v, el) => { A.goTable(el.dataset.t); S.sel = v; S.modal = null; };
  act.openLink = (v, el) => {
    const tb = T(S.table), l = tb.links.find(x => x.id === el.dataset.l), r = rec(S.table, v);
    const label = `${L(l.l)}: ${A.titleTxt(S.table, r)}`;
    A.goTable(l.table); S.fLink = { table: l.table, field: l.via, value: r[l.key], label }; S.sel = null;
  };
  act.cols = (v, el) => { if (S.pop) { S.pop = null; return; } const b = el.getBoundingClientRect(); S.pop = { x: Math.min(b.right - 300, window.innerWidth - 310), y: b.bottom + 6 }; };
  act.colMove = (v, el) => { const cs = A.colState(S.table), shown = cs.order.filter(k => !cs.hidden.includes(k)); const i = shown.indexOf(v), j = i + (+el.dataset.d); if (j < 0 || j >= shown.length) return; [shown[i], shown[j]] = [shown[j], shown[i]]; cs.order = shown.concat(cs.order.filter(k => cs.hidden.includes(k))); A.saveCols(S.table); };
  act.colReset = () => { delete S.cols[S.table]; LS('cols.' + S.table, null); A.colState(S.table); };
  chg.colVis = (val, el) => { const cs = A.colState(S.table), k = el.dataset.v; if (el.checked) { cs.hidden = cs.hidden.filter(x => x !== k); cs.order = cs.order.filter(x => x !== k); const shownN = cs.order.filter(x => !cs.hidden.includes(x)).length; cs.order.splice(shownN, 0, k); } else { if (cs.order.length - cs.hidden.length <= 1) return; cs.hidden.push(k); cs.order = cs.order.filter(x => x !== k).concat([k]); } A.saveCols(S.table); };

  chg.model = v => { S.model = v; S.space = D.MODELS.find(m => m.id === v).spaces[0]; const pk = D.PACKAGES[v]; if (!pk.some(p => p.tables.includes(S.table))) A.goTable(pk[0].tables[0]); A.toast(`${t('Current context')}: ${esc(A.ctxName())}`); };
  chg.space = v => { S.space = v; A.toast(`${t('Current context')}: ${esc(A.ctxName())}`); };
  chg.tech = (v, el) => { S.tech = el.checked; if (S.user) LS('tech.' + S.user, S.tech); };
  chg.fState = v => { S.fState = v; };
  chg.fStatus = v => { S.fStatus = v; };
  inp.q = v => { S.q = v; };
  inp.treeQ = v => { S.treeQ = v; };

  act.create = () => A.openEdit('create');
  act.edit = v => A.openEdit('edit', v);
  act.closeModal = () => { S.modal = null; };
  act.openDup = v => { S.modal = null; A.goTable('outlet'); S.sel = v; A.toast(tx('Opened the existing outlet — no new record created.', 'Đã mở điểm bán có sẵn — không tạo bản ghi mới.')); };
  act.dupAck = () => { S.modal.dupAck = true; };
  act.sample = v => {
    const m = S.modal;
    Object.assign(m.v, v === 'dup'
      ? { name: 'Tạp hoá Hoa Mai', type: 'grocery', channel: 'GT', owner: 'Phạm Mai', phone: '0936 225 901', address: '41 Chùa Láng', ward: 'Láng Thượng', district: 'Đống Đa', lat: '21.0226', lng: '105.8059', scale: 'small' }
      : { name: 'Tạp hóa Phương Liên', type: 'grocery', channel: 'GT', owner: 'Lê Thị Phương', phone: '0912 004 551', address: '18 Phương Mai', ward: 'Phương Mai', district: 'Đống Đa', lat: '21.0012', lng: '105.8371', scale: 'small' });
    m.dupAck = false; Object.keys(m.v).forEach(k => { m.touched[k] = true; });
  };
  chg.fv = (val, el) => { const m = S.modal; m.v[el.dataset.k] = val; m.touched[el.dataset.k] = true; };
  chg.fvb = (val, el) => { const m = S.modal; m.v[el.dataset.k] = el.checked; };
  inp.fv = (val, el) => { const m = S.modal, k = el.dataset.k; if (el.dataset.l) { m.v[k] = Object.assign({}, m.v[k] || {}, { [el.dataset.l]: val }); } else m.v[k] = val; m.touched[k] = true; if (k === 'name' || k === 'address' || k === 'phone') m.dupAck = false; };
  A.needReason = m => { const tb = T(m.tid); return m.mode === 'edit' && !!tb.stateField && changesOf(m).includes(tb.stateField); };
  inp.comment = v => { const m = S.modal; m.comment = v; const b = document.getElementById('btnSubmit'); if (b) b.disabled = +b.dataset.nb > 0 || (A.needReason(m) && v.trim().length < 10); return false; };
  act.toValidate = () => { const m = S.modal; m.tried = true; m.step = 2; };
  act.backEdit = () => { S.modal.step = 1; };
  act.submit = () => {
    const m = S.modal, tb = T(m.tid), ch = A.nextCh();
    if (A.needReason(m) && (m.comment || '').trim().length < 10) return false;
    const res = A.runValidation(m.tid, m.v, m.id, opOf(m)), w = res.filter(x => x.fail && x.rule.sev === 'warning').length;
    const dups = dupsOf(m).filter(d => d.score >= D.MATCH.threshold);
    if (m.mode === 'create') {
      const n = R(m.tid).length + 1;
      const r = Object.assign({ _id: 'n' + Date.now(), _uoid: 'a0000000-0000-4000-8000-0000000001' + String(n).padStart(2, '0'), _oids: [], _status: 'validated', _by: me().name, _at: stamp(), _new: true }, clone(m.v));
      D.records[m.tid].push(r);
      D.INBOX.unshift({ id: ch, kind: 'create', table: m.tid, rec: r._id, by: S.user, at: stamp(), title: D.E('New ' + T(m.tid).label.en.toLowerCase(), T(m.tid).label.vi + ' mới'), val: { b: 0, w }, status: 'awaiting', reason: m.comment ? { en: m.comment, vi: m.comment } : null,
        dup: dups.length ? D.E(`Possible duplicate of ${dups[0].r.code} ${dups[0].r.name} (${A.pct(dups[0].score)}). Requester chose “Not a duplicate”.`, `Có thể trùng với ${dups[0].r.code} ${dups[0].r.name} (${A.pct(dups[0].score)}). Người đề nghị chọn “Không trùng”.`) : null });
      S.sel = r._id;
    } else {
      const r = rec(m.tid, m.id), ks = changesOf(m), pv = {};
      ks.forEach(k => { pv[k] = clone(m.v[k]); });
      r._pending = { ch, v: pv }; r._status = 'validated';
      D.INBOX.unshift({ id: ch, kind: 'update', table: m.tid, rec: r._id, by: S.user, at: stamp(), title: D.E('Update ' + T(m.tid).label.en.toLowerCase(), 'Cập nhật ' + T(m.tid).label.vi.toLowerCase()),
        changes: ks.map(k => [k, plain(tb, F(tb, k), r[k]), plain(tb, F(tb, k), m.v[k])]), val: { b: 0, w }, status: 'awaiting', reason: m.comment ? { en: m.comment, vi: m.comment } : null });
    }
    m.step = 3; m.ch = ch;
  };

  act.corr = (v, el) => { const tb = T(S.table); S.modal = { type: 'corr', tid: S.table, id: v || S.sel || null, field: (el && el.dataset.f) || (tb.id === 'outlet_change_request' ? 'requested' : ''), to: '', reason: '', origin: (el && el.dataset.o) || null }; };
  chg.corrRec = v => { S.modal.id = v; };
  chg.corrField = v => { S.modal.field = v; };
  inp.corrTo = v => { S.modal.to = v; };
  inp.corrReason = v => { S.modal.reason = v; };
  act.corrSend = () => {
    const m = S.modal, tb = T(m.tid), r = rec(m.tid, m.id), f = F(tb, m.field), id = A.nextCr();
    D.CORRECTIONS.unshift({ id, table: m.tid, rec: m.id, field: m.field, from: plain(tb, f, r[m.field]), to: m.to, reason: m.reason, by: me().name, origin: m.origin || 'records', status: 'sent', at: stamp() });
    S.modal = null; A.toast(`${id} ${tx('sent to', 'đã gửi tới')} ${tb.owner}`);
  };

  const noRetire = () => A.toast(tx('Your role cannot delete or retire records here.', 'Vai trò của bạn không được xóa hoặc ngừng sử dụng bản ghi ở đây.'));
  act.del = v => { if (!A.can('retire')) return noRetire(); S.modal = { type: 'del', tid: S.table, id: v }; };
  act.delSubmit = () => {
    if (!A.can('retire')) { S.modal = null; return noRetire(); }
    const m = S.modal, r = rec(m.tid, m.id), ch = A.nextCh();
    r._pending = { ch, v: {}, del: true };
    D.INBOX.unshift({ id: ch, kind: 'delete', table: m.tid, rec: r._id, by: S.user, at: stamp(), title: D.E('Delete ' + T(m.tid).label.en.toLowerCase(), 'Xóa ' + T(m.tid).label.vi.toLowerCase()), val: { b: 0, w: 0 }, status: 'awaiting' });
    S.modal = null; A.toast(`${ch} · ${t('Sent for approval')}`);
  };
  act.fixRec = v => { S.view = 'quality'; S.fix = { rule: v, v: {} }; };
  act.openRule = v => { S.view = 'rules'; S.ruleSel = v; S.modal = { type: 'rule', id: v }; };

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-a]');
    if (S.pop && !e.target.closest('.pop') && !(el && el.dataset.a === 'cols')) { S.pop = null; if (!el) { renderOverlay(); return; } }
    if (!el || el.disabled) return;
    if (el.dataset.a === 'closeModal' && el.classList.contains('scrim') && e.target !== el) return;
    const fn = act[el.dataset.a];
    if (!fn) { console.warn('No action', el.dataset.a); return; }
    if (fn(el.dataset.v, el, e) !== false) render();
  });
  document.addEventListener('dblclick', e => {
    const el = e.target.closest('[data-dbl]'); if (!el || !el.dataset.dbl) return;
    if (e.target.closest('button')) return;
    const fn = act[el.dataset.dbl]; if (fn) { fn(el.dataset.v, el, e); render(); }
  });
  document.addEventListener('change', e => {
    const el = e.target.closest('[data-c]'); if (!el) return;
    const fn = chg[el.dataset.c]; if (fn && fn(el.value, el, e) !== false) render();
  });
  document.addEventListener('input', e => {
    const el = e.target.closest('[data-i]'); if (!el) return;
    const fn = inp[el.dataset.i]; if (!fn) return;
    if (fn(el.value, el, e) === false) return;
    if (e.isComposing) return;
    schedule();
  });
  document.addEventListener('compositionend', e => { if (e.target.closest && e.target.closest('[data-i]')) schedule(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (S.pop) S.pop = null; else if (S.modal) S.modal = null; else if (S.notes) S.notes = false; else return; render(); return; }
    const tag = (e.target.tagName || '').toLowerCase();
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !S.modal && !S.global && S.view === 'records' && !['input', 'select', 'textarea'].includes(tag)) {
      const rows = A.visibleRows(S.table); if (!rows.length) return;
      let i = rows.findIndex(r => r._id === S.sel); i = Math.max(0, Math.min(rows.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)));
      S.sel = rows[i]._id; e.preventDefault(); render();
      const tr = document.querySelector('tr.sel'); if (tr) tr.scrollIntoView({ block: 'nearest' });
    }
    if (e.key === 'Enter' && !S.modal && S.view === 'records' && S.sel && !['input', 'select', 'textarea', 'button'].includes(tag) && A.canWrite(T(S.table))) { A.openEdit('edit', S.sel); render(); }
  });
  /* column drag & drop */
  let dragCol = null;
  document.addEventListener('dragstart', e => { const r = e.target.closest && e.target.closest('.colrow[data-col]'); if (r) { dragCol = r.dataset.col; r.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; } });
  document.addEventListener('dragover', e => { const r = e.target.closest && e.target.closest('.colrow[data-col]'); if (dragCol && r) { e.preventDefault(); document.querySelectorAll('.colrow.over').forEach(x => x.classList.remove('over')); r.classList.add('over'); } });
  document.addEventListener('drop', e => {
    const r = e.target.closest && e.target.closest('.colrow[data-col]'); if (!dragCol || !r) return; e.preventDefault();
    const cs = A.colState(S.table), to = r.dataset.col; if (to === dragCol) return;
    const o = cs.order.filter(k => k !== dragCol); o.splice(o.indexOf(to), 0, dragCol); cs.order = o; A.saveCols(S.table); dragCol = null; render();
  });
  document.addEventListener('dragend', () => { dragCol = null; document.querySelectorAll('.dragging,.over').forEach(x => x.classList.remove('dragging', 'over')); });

  /* seed pending changes that match the approval inbox */
  rec('outlet', 'o3')._pending = { ch: 'CH-1042', v: { address: '5A Trần Duy Hưng' } };
  rec('channel', 'c5')._pending = { ch: 'CH-1038', v: { desc: { en: 'Online marketplaces and social commerce', vi: 'Sàn thương mại điện tử và thương mại xã hội' } } };
  /* a change the approver sent back with a question (clarification loop) */
  (() => { const r = rec('outlet', 'o8'); if (!r) return; const nv = '0912 446 018';
    r._pending = { ch: 'CH-1036', v: { phone: nv }, prev: r._status }; r._status = 'validated';
    D.INBOX.splice(D.INBOX.findIndex(x => x.id === 'CH-1035'), 0, { id: 'CH-1036', kind: 'update', table: 'outlet', rec: 'o8', by: 'steward', at: '2026-11-29 15:05', title: D.E('Update outlet phone', 'Cập nhật số điện thoại điểm bán'),
      changes: [['phone', r.phone, nv]], val: { b: 0, w: 0 }, status: 'clarify', reason: D.E('Owner gave a new number during the store visit.', 'Chủ cửa hàng cung cấp số mới khi ghé thăm.'),
      events: [{ at: '2026-11-30 09:10', who: 'Trần Minh Đức', kind: 'ask', what: D.E('Asked for clarification', 'Yêu cầu làm rõ'), note: D.E('Is this the owner’s personal number or the shop line? DMS still shows the old one.', 'Đây là số cá nhân của chủ hay số cửa hàng? DMS vẫn hiển thị số cũ.') }] }); })();

  window.addEventListener('DOMContentLoaded', () => { if (A.init) A.init(); render(); });
})();
