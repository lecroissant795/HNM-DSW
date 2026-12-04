/* Hanoimilk DSW prototype – browser persistence (G-07).
   Records, change items (inbox), Living Data history, merges and matching settings are saved to localStorage
   after every interaction, so approvals and history survive a page reload. "Reset demo data" in the header
   clears the store and goes back to the seed in data.js / history.js.
   Limitation: an inbox item that carries a callback (configuration changes, snapshot restore) loses that callback
   if it was submitted before a reload; it can still be approved, but the configuration is not re-applied. */
'use strict';
(() => {
  const A = window.A, D = A.D, KEY = 'dsw.store', VER = 'e7-1'; /* e7-1: adds snapshots and Production releases; re-seeds older stores */
  /* arrays are refilled in place: rules and screens keep references to the original arrays */
  const fill = (arr, items) => { arr.length = 0; items.forEach(x => arr.push(x)); };
  const snapshot = () => ({ ver: VER, at: Date.now(), records: D.records, INBOX: D.INBOX, LIVING: D.LIVING, MERGES: D.MERGES, GROUPS: D.GROUPS, MATCH: D.MATCH, SNAPS: D.SNAPS, RELEASES: D.RELEASES });
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(snapshot())); } catch (e) { console.warn('DSW store: not saved', e); } };
  const load = () => {
    let s; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    if (!s || s.ver !== VER) return false;
    Object.keys(s.records || {}).forEach(k => { if (Array.isArray(D.records[k])) fill(D.records[k], s.records[k]); });
    if (Array.isArray(s.INBOX)) { const fns = {}; D.INBOX.forEach(x => { if (x.apply) fns[x.id] = x.apply; });
      fill(D.INBOX, s.INBOX.map(x => (fns[x.id] ? Object.assign(x, { apply: fns[x.id] }) : x))); }
    ['LIVING', 'MERGES', 'GROUPS', 'SNAPS', 'RELEASES'].forEach(k => { if (Array.isArray(s[k]) && Array.isArray(D[k])) fill(D[k], s[k]); });
    if (s.MATCH && D.MATCH) Object.assign(D.MATCH, s.MATCH);
    return true;
  };
  const prevInit = A.init;
  A.init = () => { A.restored = load(); if (prevInit) prevInit(); };
  let tm = 0;
  const later = () => { clearTimeout(tm); tm = setTimeout(save, 250); };
  ['click', 'change', 'input'].forEach(ev => document.addEventListener(ev, later, true));
  window.addEventListener('beforeunload', save);
  A.act.resetDemo = () => {
    window.removeEventListener('beforeunload', save); clearTimeout(tm);
    ['click', 'change', 'input'].forEach(ev => document.removeEventListener(ev, later, true));
    localStorage.removeItem(KEY); location.reload(); return false;
  };
})();
