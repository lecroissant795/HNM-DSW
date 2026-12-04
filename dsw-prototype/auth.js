/* Hanoimilk DSW prototype – sign in / sign out.
   Demo accounts and their roles live in data.js (D.USERS / D.ROLES). Passwords are stored only as
   SHA-256('dsw:' + username + ':' + password); this runs entirely in the browser, so it is a demo gate,
   not real security – a production DSW would authenticate against the corporate identity provider.
   The session (username + sign-in time) is kept in localStorage for 8 hours; 5 failed attempts lock the
   form for 30 seconds. Error messages never say whether the username or the password was wrong. */
'use strict';
(() => {
  const A = window.A, D = A.D, S = A.S, { esc, tx, L, I, LS } = A;
  const SESSION_MS = 8 * 3600e3, MAX_TRIES = 5, LOCK_MS = 30e3;

  /* ---------- SHA-256 (pure JS: crypto.subtle is unavailable on file:// and plain http) ---------- */
  const K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  const sha256 = str => {
    const bytes = Array.from(new TextEncoder().encode(str)), bitLen = bytes.length * 8;
    bytes.push(0x80); while (bytes.length % 64 !== 56) bytes.push(0);
    for (let i = 7; i >= 0; i--) bytes.push(i > 3 ? 0 : (bitLen >>> (i * 8)) & 0xff);
    const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19], W = new Array(64);
    const rot = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < bytes.length; o += 64) {
      for (let i = 0; i < 16; i++) W[i] = (bytes[o + i * 4] << 24) | (bytes[o + i * 4 + 1] << 16) | (bytes[o + i * 4 + 2] << 8) | bytes[o + i * 4 + 3];
      for (let i = 16; i < 64; i++) {
        const s0 = rot(W[i - 15], 7) ^ rot(W[i - 15], 18) ^ (W[i - 15] >>> 3), s1 = rot(W[i - 2], 17) ^ rot(W[i - 2], 19) ^ (W[i - 2] >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
        const t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      [a, b, c, d, e, f, g, h].forEach((v, i) => { H[i] = (H[i] + v) | 0; });
    }
    return H.map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
  };
  /* constant-time compare so a wrong guess takes the same time wherever it differs */
  const same = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0); return d === 0; };

  /* ---------- session ---------- */
  const lock = () => LS('lock') || { n: 0, until: 0 };
  const lockedFor = () => Math.max(0, Math.ceil((lock().until - Date.now()) / 1000));
  const startSession = u => {
    S.user = u; LS('session', { user: u, at: Date.now() }); LS('lock', null);
    S.global = 'overview'; S.view = 'records'; S.modal = null; S.pop = null; S.inboxSel = null;
    S.inboxF = A.can('review') ? 'awaiting' : 'mine'; S.login = null;
    roleDefaults();
  };
  /* per-role starting view: technical identifiers (remembered per user) and the Published-only filter for business viewers */
  const roleDefaults = () => { S.tech = A.defaultTech(); A.resetFilters(); };
  A.login = (user, pw) => {
    if (lockedFor()) return { ok: false, locked: true };
    const u = String(user || '').trim().toLowerCase(), acc = D.USERS[u];
    const ok = !!acc && same(sha256('dsw:' + u + ':' + pw), acc.pw);
    if (ok) { startSession(u); return { ok: true }; }
    const l = lock(); l.n += 1; if (l.n >= MAX_TRIES) { l.until = Date.now() + LOCK_MS; l.n = 0; } LS('lock', l);
    return { ok: false, locked: !!lockedFor(), left: MAX_TRIES - l.n };
  };
  A.logout = () => {
    LS('session', null); S.user = null; S.modal = null; S.pop = null; S.notes = false; S.tech = false; S.fStatus = ''; S.global = 'overview'; S.toasts = [];
  };
  const restore = () => {
    const s = LS('session');
    if (s && D.USERS[s.user] && Date.now() - (s.at || 0) < SESSION_MS) { S.user = s.user; roleDefaults(); }
    else if (s) LS('session', null);
  };
  const prevInit = A.init;
  A.init = () => { if (prevInit) prevInit(); restore(); if (S.user && !A.can('review')) S.inboxF = 'mine'; };

  /* ---------- sign-in screen ---------- */
  let lockTimer = 0;
  const lg = () => S.login || (S.login = { user: '', err: null, show: false });
  A.loginView = () => {
    const st = lg(), secs = lockedFor();
    clearTimeout(lockTimer); if (secs) lockTimer = setTimeout(() => { if (!S.user) A.render(); }, 1000); /* live countdown */
    const err = secs ? tx(`Too many failed attempts. Try again in ${secs} s.`, `Đăng nhập sai quá nhiều lần. Thử lại sau ${secs} giây.`) : st.err;
    const accounts = Object.entries(D.USERS).map(([k, u]) => `<button type="button" class="lg-acc ${st.user === k ? 'on' : ''}" data-a="loginPick" data-v="${esc(k)}">
        <span class="avatar sm">${esc(u.ini)}</span><span class="lg-acc-t"><b>${esc(k)}</b><span>${esc(L(D.ROLES[u.code].label))}</span></span><code>${esc(u.code)}</code></button>`).join('');
    return `<main class="login">
      <section class="lg-card" aria-labelledby="lg-title">
        <div class="lg-brand"><span class="logo">HM</span><div><b>Hanoimilk · ODS</b><span>Data Steward Workbench</span></div>
          <div class="lang" role="group" aria-label="Language"><button class="${S.lang === 'vi' ? 'on' : ''}" data-a="lang" data-v="vi">VI</button><button class="${S.lang === 'en' ? 'on' : ''}" data-a="lang" data-v="en">EN</button></div></div>
        <h1 id="lg-title">${esc(tx('Sign in', 'Đăng nhập'))}</h1>
        <p class="muted small">${esc(tx('Use your workbench account. What you can see and do depends on your role.', 'Dùng tài khoản workbench của bạn. Quyền xem và thao tác tùy theo vai trò.'))}</p>
        <form id="lg-form" class="lg-form" novalidate autocomplete="on">
          <label for="lg-u">${esc(tx('Username', 'Tên đăng nhập'))}</label>
          <input id="lg-u" class="inp" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(st.user)}" data-i="loginUser" ${secs ? 'disabled' : ''} required>
          <label for="lg-p">${esc(tx('Password', 'Mật khẩu'))}</label>
          <div class="lg-pw"><input id="lg-p" class="inp" name="password" type="${st.show ? 'text' : 'password'}" autocomplete="current-password" ${secs ? 'disabled' : ''} required>
            <button type="button" class="hbtn" data-a="loginShow" aria-pressed="${st.show}" title="${esc(st.show ? tx('Hide password', 'Ẩn mật khẩu') : tx('Show password', 'Hiện mật khẩu'))}" aria-label="${esc(st.show ? tx('Hide password', 'Ẩn mật khẩu') : tx('Show password', 'Hiện mật khẩu'))}">${I('eye')}</button></div>
          <div class="lg-err" role="alert" aria-live="assertive">${err ? `${I('alert', 'sm')}<span>${esc(err)}</span>` : ''}</div>
          <button type="submit" class="btn primary lg-go" ${secs ? 'disabled' : ''}>${I('lock', 'sm')}${esc(tx('Sign in', 'Đăng nhập'))}</button>
        </form>
      </section>
      <aside class="lg-demo" aria-label="${esc(tx('Demo accounts', 'Tài khoản demo'))}">
        <h2>${esc(tx('Demo accounts', 'Tài khoản demo'))}</h2>
        <p class="muted small">${esc(tx('Pick an account to fill the username. All demo accounts share the demo password from the test brief.', 'Chọn một tài khoản để điền tên đăng nhập. Mọi tài khoản demo dùng chung mật khẩu demo trong tài liệu kiểm thử.'))}</p>
        <div class="lg-accs">${accounts}</div>
      </aside>
    </main>`;
  };

  const act = A.act;
  A.inp.loginUser = v => { lg().user = v; return false; };
  act.loginPick = v => { const st = lg(); st.user = v; st.err = null; A.render(); const p = document.getElementById('lg-p'); if (p) p.focus(); return false; };
  act.loginShow = () => { const st = lg(), p = document.getElementById('lg-p'), val = p ? p.value : ''; st.show = !st.show; A.render();
    const q = document.getElementById('lg-p'); if (q) { q.value = val; q.focus(); } return false; };
  act.logout = () => { const name = A.me() ? A.me().name : ''; A.logout(); lg().err = null; lg().user = '';
    if (name) A.toast(tx('Signed out', 'Đã đăng xuất') + ' · ' + esc(name)); A.render(); return false; };

  document.addEventListener('submit', e => {
    if (e.target.id !== 'lg-form') return;
    e.preventDefault();
    const st = lg(), u = document.getElementById('lg-u').value, p = document.getElementById('lg-p').value;
    st.user = u.trim();
    if (!st.user || !p) { st.err = tx('Enter your username and password.', 'Nhập tên đăng nhập và mật khẩu.'); A.render(); return; }
    const r = A.login(u, p);
    if (r.ok) { A.toast(tx('Signed in as', 'Đã đăng nhập:') + ' ' + esc(A.me().name) + ' · ' + esc(L(A.me().role))); A.render(); return; }
    st.err = r.locked ? null : tx('Incorrect username or password.', 'Tên đăng nhập hoặc mật khẩu không đúng.')
      + (r.left && r.left <= 2 ? ' ' + tx(`${r.left} attempt(s) left before a short lock.`, `Còn ${r.left} lần thử trước khi bị khóa tạm.`) : '');
    A.render(); const f = document.getElementById('lg-p'); if (f && !f.disabled) f.focus();
  });
})();
