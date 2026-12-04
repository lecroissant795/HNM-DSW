/* Hanoimilk DSW prototype – E7-02 / E7-03 / E7-04: promote approved changes to Production.
   Who: roles with the `push` capability (Administrator, ODS Owner).
   Checklist: target database bound (hard stop) · approvals complete · no blocking quality issues in Published data ·
   test/demo records flagged and excluded. Push needs every check to pass, or an override with a reason.
   Only the ODS Owner may override (push + review): an administrator pushes only a fully green release.
   Before pushing, a rollback snapshot is taken; the release is written to the promotion history. */
'use strict';
(() => {
  const A = window.A, D = A.D, S = A.S, act = A.act, chg = A.chg, inp = A.inp;
  const { t, tx, L, esc, I, R, T, E } = Object.assign({ E: D.E }, A);
  const ODS_TABLES = ['outlet', 'channel'];
  const MIN_REASON = 15;

  const route = () => { const p = D.PROMOTE[S.model]; return p ? Object.assign({ target: D.TARGETS[p.to] || { bound: false } }, p) : null; };
  const looksTest = (tid, r) => /\b(demo|test|thu nghiem)\b/.test(A.norm(A.titleTxt(tid, r)));
  A.isTestRec = (tid, r) => !!r._test || looksTest(tid, r);
  A.canOverride = () => A.hasCap('push') && A.hasCap('review');

  /* the release = approved changes not yet promoted; records in it = Published records that are not test data */
  A.promoState = () => {
    const rt = route();
    const changes = D.INBOX.filter(x => x.status === 'approved' && !x.promoted);
    const open = D.INBOX.filter(x => x.status === 'awaiting' || x.status === 'clarify');
    const tests = ODS_TABLES.flatMap(tid => R(tid).filter(r => A.isTestRec(tid, r)).map(r => ({ tid, r })));
    const unflagged = tests.filter(x => !x.r._test);
    const blocking = ODS_TABLES.flatMap(tid => R(tid).filter(r => r._status === 'published' && !r._test)
      .map(r => ({ tid, r, iss: A.issuesOf(tid, r).filter(i => i.sev === 'blocking') })).filter(x => x.iss.length));
    const checks = [
      { id: 'target', hard: true, ok: !!(rt && rt.target.bound),
        title: tx('Target database is bound', 'Đã gắn cơ sở dữ liệu đích'),
        pass: rt && rt.target.bound ? `${rt.target.db} · ${rt.target.host}` : '',
        fail: tx('No database is attached to this Production space yet. Ask the data engineer to bind it.', 'Không gian Vận hành này chưa được gắn cơ sở dữ liệu. Hãy nhờ kỹ sư dữ liệu gắn.') },
      { id: 'approvals', ok: !open.length,
        title: tx('All approvals are complete', 'Mọi phê duyệt đã hoàn tất'),
        pass: tx('No change is waiting for a decision.', 'Không có thay đổi nào đang chờ quyết định.'),
        fail: tx(`${open.length} change(s) are still waiting for a decision. They would be left behind.`, `${open.length} thay đổi vẫn đang chờ quyết định và sẽ bị bỏ lại.`), list: open },
      { id: 'dq', ok: !blocking.length,
        title: tx('No blocking data-quality issues', 'Không có lỗi chất lượng dữ liệu nghiêm trọng'),
        pass: tx('Every Published record passes the blocking rules.', 'Mọi bản ghi Đã xuất bản đều đạt các quy tắc chặn.'),
        fail: tx(`${blocking.length} Published record(s) break a blocking rule.`, `${blocking.length} bản ghi Đã xuất bản vi phạm quy tắc chặn.`), list: blocking },
      { id: 'test', ok: !unflagged.length,
        title: tx('Test and demo data excluded', 'Đã loại dữ liệu thử nghiệm và demo'),
        pass: tests.length ? tx(`${tests.length} test record(s) are flagged and will stay out of Production.`, `${tests.length} bản ghi thử nghiệm đã được đánh dấu và sẽ không lên Vận hành.`) : tx('No test or demo records found.', 'Không có bản ghi thử nghiệm hay demo.'),
        fail: tx(`${unflagged.length} record(s) look like test data but are not flagged. Flag them to keep them out of Production.`, `${unflagged.length} bản ghi trông như dữ liệu thử nhưng chưa được đánh dấu. Hãy đánh dấu để không đưa lên Vận hành.`), list: unflagged },
    ];
    const failed = checks.filter(c => !c.ok), hardFail = failed.some(c => c.hard);
    const reason = (S.promo && S.promo.reason || '').trim(), ovr = !!(S.promo && S.promo.ovr);
    let block = '';
    if (!rt) block = tx('This data model has no Production space.', 'Mô hình dữ liệu này chưa có không gian Vận hành.');
    else if (!A.hasCap('push')) block = tx('Your role cannot promote to Production.', 'Vai trò của bạn không được đẩy lên Vận hành.');
    else if (hardFail) block = tx('Push is blocked: the target database is not bound.', 'Không thể đẩy: chưa gắn cơ sở dữ liệu đích.');
    else if (!changes.length) block = tx('Nothing to promote: no approved change since the last release.', 'Không có gì để đẩy: chưa có thay đổi được duyệt kể từ lần phát hành trước.');
    else if (failed.length && !A.canOverride()) block = tx('Some checks failed. Only the ODS owner can override a failed check.', 'Một số kiểm tra chưa đạt. Chỉ chủ sở hữu ODS được bỏ qua kiểm tra chưa đạt.');
    else if (failed.length && !ovr) block = tx('Some checks failed. Fix them, or override with a reason.', 'Một số kiểm tra chưa đạt. Hãy sửa, hoặc bỏ qua kèm lý do.');
    else if (failed.length && reason.length < MIN_REASON) block = tx(`Write an override reason (at least ${MIN_REASON} characters).`, `Hãy ghi lý do bỏ qua (ít nhất ${MIN_REASON} ký tự).`);
    return { rt, changes, open, tests, unflagged, blocking, checks, failed, hardFail, block, override: failed.length ? reason : null };
  };

  const recLink = (tid, r) => `<button class="fk" data-a="goto" data-t="${tid}" data-v="${r._id}">${esc(A.titleTxt(tid, r))} <span class="c">${esc(r[T(tid).keyField])}</span></button>`;
  const checkRow = (c, st) => {
    let extra = '';
    if (!c.ok && c.id === 'approvals') extra = `<div class="pr-list">${c.list.slice(0, 5).map(x => `<span class="tag mono">${esc(x.id)}</span>`).join('')}${c.list.length > 5 ? `<span class="tag">+${c.list.length - 5}</span>` : ''}
      ${A.can('review') ? `<button class="btn sm ghost" data-a="global" data-v="inbox" data-f="awaiting">${t('Approvals')} →</button>` : ''}</div>`;
    if (!c.ok && c.id === 'dq') extra = `<div class="pr-list">${c.list.slice(0, 4).map(x => `${recLink(x.tid, x.r)}<span class="tiny muted">${x.iss.map(i => esc(i.id)).join(', ')}</span>`).join('')}
      <button class="btn sm ghost" data-a="promoDq" data-v="${c.list[0].tid}">${t('Data quality')} →</button></div>`;
    if (c.id === 'test' && st.tests.length) extra = `<div class="pr-list">${st.tests.map(x => `${recLink(x.tid, x.r)}${x.r._test
      ? `<span class="tag">${I('block', 'xs')} ${tx('Excluded', 'Đã loại')}</span>${A.hasCap('push') ? `<button class="btn sm ghost" data-a="promoFlag" data-v="${x.tid}|${x.r._id}|0">${tx('Include again', 'Đưa vào lại')}</button>` : ''}`
      : A.hasCap('push') ? `<button class="btn sm" data-a="promoFlag" data-v="${x.tid}|${x.r._id}|1">${I('block', 'sm')}${tx('Flag as test data', 'Đánh dấu là dữ liệu thử')}</button>` : ''}`).join('')}</div>`;
    const state = c.ok ? 'ok' : c.hard ? 'hard' : 'fail';
    return `<li class="pr-chk ${state}"><span class="pr-ic">${I(c.ok ? 'check' : c.hard ? 'block' : 'alert', 'sm')}</span><div class="grow">
      <div class="row"><b>${esc(c.title)}</b><span class="grow"></span>${c.ok ? `<span class="sev ok">${I('check', 'xs')}${tx('Pass', 'Đạt')}</span>` : `<span class="sev blocking">${I('x', 'xs')}${tx('Fail', 'Chưa đạt')}${c.hard ? ' · ' + tx('cannot override', 'không thể bỏ qua') : ''}</span>`}</div>
      <div class="small muted">${esc(c.ok ? c.pass : c.fail)}</div>${extra}</div></li>`;
  };

  A.gviews.promote = () => {
    if (!A.hasCap('push')) return A.denied();
    const st = A.promoState(), rt = st.rt;
    if (!rt) return `<div class="content"><div class="sec-h"><h2>${tx('Promote to Production', 'Đẩy lên Vận hành')}</h2></div><div class="card"><div class="empty-state">${I('info', 'lg')}<div class="mt-8">${esc(st.block)}</div></div></div></div>`;
    const sp = id => L(D.SPACES[id].name), nOk = st.checks.filter(c => c.ok).length;
    const P = S.promo = S.promo || { ovr: false, reason: '' };
    const space = (id, tone, sub) => `<div class="tcard pr-sp ${tone}"><div class="k"><span class="sdot ${tone}"></span> ${tone === 'prod' ? tx('To', 'Đến') : tx('From', 'Từ')}</div><b>${esc(sp(id))}</b><span class="small muted">${sub}</span></div>`;
    const tg = rt.target;
    const routeCard = `<div class="card mb-16"><div class="card-b"><div class="pr-route">
        ${space(rt.from, D.SPACES[rt.from].tone, tx('Approved changes', 'Thay đổi đã duyệt'))}
        <div class="card-arrow"><div class="ln"></div><span class="tiny">${st.changes.length} ${tx('change(s)', 'thay đổi')}</span></div>
        ${space(rt.to, 'prod', tg.bound ? `${I('db', 'xs')} <span class="mono">${esc(tg.db)}</span>` : `<span style="color:var(--blocking)">${I('alert', 'xs')} ${tx('Target database not attached', 'Chưa gắn cơ sở dữ liệu đích')}</span>`)}
      </div></div></div>`;
    const checklist = `<div class="card mb-16"><div class="card-h"><h3>${tx('Pre-push checklist', 'Danh sách kiểm tra trước khi đẩy')}</h3><span class="sp"></span><span class="small muted">${nOk}/${st.checks.length} ${tx('passed', 'đạt')}</span></div>
      <ul class="pr-chks">${st.checks.map(c => checkRow(c, st)).join('')}</ul></div>`;
    const changes = `<div class="card"><div class="card-h"><h3>${tx('In this release', 'Trong lần phát hành này')}</h3><span class="sp"></span><span class="small muted">${tx('Approved since the last release', 'Đã duyệt kể từ lần phát hành trước')}</span></div>
      ${st.changes.length ? `<div class="card-b flush"><table class="t"><thead><tr><th>ID</th><th>${tx('Change', 'Thay đổi')}</th><th>${tx('Table', 'Bảng')}</th><th>${tx('Approved by', 'Người duyệt')}</th><th>${tx('Approved', 'Thời điểm duyệt')}</th></tr></thead><tbody>
        ${st.changes.map(x => `<tr><td class="mono small">${esc(x.id)}</td><td class="strong">${esc(L(x.title))}</td><td class="small">${esc(L(T(x.table).plural || T(x.table).label))}</td><td class="small">${esc(x.decidedBy || '')}</td><td class="small">${esc(x.decidedAt || '')}</td></tr>`).join('')}</tbody></table></div>`
      : `<div class="empty-state small">${tx('No approved change is waiting to be promoted.', 'Không có thay đổi đã duyệt nào chờ đẩy lên.')}</div>`}</div>`;
    const ovrBox = st.failed.length && !st.hardFail && st.changes.length ? (A.canOverride()
      ? `<div class="pr-ovr mt-16"><label class="chk"><input type="checkbox" data-c="promoOvr" ${P.ovr ? 'checked' : ''}>${tx('Override the failed checks', 'Bỏ qua các kiểm tra chưa đạt')}</label>
          ${P.ovr ? `<label class="small muted mt-8" for="promoReason" style="display:block">${tx('Reason (kept in the promotion history)', 'Lý do (lưu trong lịch sử phát hành)')}</label><textarea id="promoReason" class="inp" style="width:100%" data-i="promoReason" placeholder="${esc(tx('e.g. Open approvals are next month’s price list; not needed for this release.', 'VD: Các phê duyệt đang mở là bảng giá tháng sau; không cần cho lần phát hành này.'))}">${esc(P.reason)}</textarea>` : ''}</div>`
      : `<div class="help mt-16">${I('lock', 'xs')} ${tx('Only the ODS owner can override a failed check.', 'Chỉ chủ sở hữu ODS được bỏ qua kiểm tra chưa đạt.')}</div>`) : '';
    const push = `<div class="card mb-16"><div class="card-h"><h3>${tx('Push', 'Đẩy lên')}</h3></div><div class="card-b">
        <div class="pr-sum"><div class="stat"><b>${st.changes.length}</b><span>${tx('changes', 'thay đổi')}</span></div><div class="stat"><b>${st.tests.filter(x => x.r._test).length}</b><span>${tx('test records excluded', 'bản ghi thử bị loại')}</span></div><div class="stat"><b>${nOk}/${st.checks.length}</b><span>${tx('checks passed', 'kiểm tra đạt')}</span></div></div>
        ${ovrBox}
        <button class="btn primary block mt-16" id="btnPromote" data-a="promoGo" ${st.block ? 'disabled' : ''}>${I('upload', 'sm')}${tx('Promote to', 'Đẩy lên')} ${esc(sp(rt.to))}</button>
        <div class="small mt-8" id="promoWhy" style="color:${st.block ? 'var(--blocking)' : 'var(--ink-3)'}">${esc(st.block || tx('A rollback snapshot is taken automatically before the push.', 'Một ảnh chụp để khôi phục được tạo tự động trước khi đẩy.'))}</div>
      </div></div>`;
    const hist = D.RELEASES.filter(r => r.to === rt.to);
    const history = `<div class="card"><div class="card-h"><h3>${tx('Promotion history', 'Lịch sử phát hành')}</h3></div>
      ${hist.length ? `<div class="card-b flush"><table class="t"><thead><tr><th>ID</th><th>${tx('When', 'Thời điểm')}</th><th>${tx('By', 'Bởi')}</th><th>${tx('Changes', 'Thay đổi')}</th><th>${tx('Rollback', 'Khôi phục')}</th></tr></thead><tbody>
        ${hist.map(r => `<tr><td class="mono small">${esc(r.id)}</td><td class="small">${esc(r.at)}</td><td class="small">${esc(r.by)}</td><td>${r.changes.length}${r.excluded ? ` <span class="tiny muted">· ${r.excluded} ${tx('test excluded', 'thử bị loại')}</span>` : ''}${r.override ? `<div class="pr-ovr-note"><span class="sev warning">${I('alert', 'xs')}${tx('Override', 'Bỏ qua')}</span> ${esc(r.override)}</div>` : ''}</td><td class="mono small">${esc(r.snap)}</td></tr>`).join('')}</tbody></table></div>`
      : `<div class="empty-state small">${tx('Nothing promoted yet.', 'Chưa có lần phát hành nào.')}</div>`}</div>`;
    return `<div class="content"><div class="sec-h"><h2>${tx('Promote to Production', 'Đẩy lên Vận hành')}</h2><span class="sp"></span><span class="small muted">${esc(L(D.MODELS.find(m => m.id === S.model).name))}</span></div>
      ${routeCard}<div class="split pr-split"><div>${checklist}${changes}</div><div>${push}${history}</div></div></div>`;
  };

  act.promoDq = v => { A.goTable(v, 'quality'); };
  act.promoFlag = v => {
    if (!A.hasCap('push')) return false;
    const [tid, id, on] = v.split('|'), r = A.rec(tid, id); if (!r) return false;
    if (on === '1') { r._test = true; A.toast(`${r[T(tid).keyField]} ${tx('flagged as test data — it stays out of Production', 'đã đánh dấu là dữ liệu thử — sẽ không lên Vận hành')}`); }
    else { delete r._test; A.toast(`${r[T(tid).keyField]} ${tx('is no longer flagged as test data', 'không còn bị đánh dấu là dữ liệu thử')}`, 'warn'); }
  };
  chg.promoOvr = (v, el) => { S.promo.ovr = el.checked; if (!el.checked) S.promo.reason = ''; };
  /* typing updates the button in place (no re-render) so the textarea keeps focus */
  inp.promoReason = v => {
    S.promo.reason = v; const st = A.promoState(), b = document.getElementById('btnPromote'), w = document.getElementById('promoWhy');
    if (b) b.disabled = !!st.block;
    if (w) { w.textContent = st.block || tx('A rollback snapshot is taken automatically before the push.', 'Một ảnh chụp để khôi phục được tạo tự động trước khi đẩy.'); w.style.color = st.block ? 'var(--blocking)' : 'var(--ink-3)'; }
    return false;
  };
  act.promoGo = () => { const st = A.promoState(); if (st.block) return false; S.modal = { type: 'promote' }; };

  const nextSnapId = () => 'S-' + String(1 + Math.max(...D.SNAPS.map(s => +s.id.slice(2)))).padStart(4, '0');
  const nextRelId = () => 'PR-' + String(1 + Math.max(0, ...D.RELEASES.map(r => +r.id.slice(3)))).padStart(4, '0');

  A.modals.promote = () => {
    const st = A.promoState(), rt = st.rt, to = L(D.SPACES[rt.to].name);
    return `<div class="modal sm" data-a="noop" role="dialog" aria-modal="true" aria-labelledby="prH"><div class="modal-h"><div class="grow"><h2 id="prH">${tx('Promote to', 'Đẩy lên')} ${esc(to)}?</h2><div class="sub">${esc(L(D.SPACES[rt.from].name))} → ${esc(to)} · <span class="mono">${esc(rt.target.db)}</span></div></div><button class="btn icon ghost" data-a="closeModal" aria-label="${esc(t('Cancel'))}">${I('x')}</button></div>
      <div class="modal-b"><ul class="pr-steps">
        <li>${I('camera', 'sm')}${tx('Take rollback snapshot', 'Tạo ảnh chụp để khôi phục')} <span class="mono">${nextSnapId()}</span></li>
        <li>${I('upload', 'sm')}${tx(`Push ${st.changes.length} approved change(s)`, `Đẩy ${st.changes.length} thay đổi đã duyệt`)}</li>
        ${st.tests.some(x => x.r._test) ? `<li>${I('block', 'sm')}${tx(`Leave out ${st.tests.filter(x => x.r._test).length} test record(s)`, `Bỏ ra ${st.tests.filter(x => x.r._test).length} bản ghi thử`)}</li>` : ''}
        <li>${I('note', 'sm')}${tx('Record the release in the promotion history', 'Ghi lần phát hành vào lịch sử')} <span class="mono">${nextRelId()}</span></li></ul>
        ${st.override ? `<div class="banner warn mt-12">${I('alert')}<div class="grow"><b>${tx(`Overriding ${st.failed.length} failed check(s)`, `Bỏ qua ${st.failed.length} kiểm tra chưa đạt`)}</b>${esc(st.override)}</div></div>` : ''}
        <div class="help mt-12">${tx('Downstream systems read Production. To undo, restore the rollback snapshot (needs approval).', 'Các hệ thống phía sau đọc dữ liệu Vận hành. Để hoàn tác, hãy khôi phục ảnh chụp (cần phê duyệt).')}</div></div>
      <div class="modal-f"><span class="sp"></span><button class="btn" data-a="closeModal">${t('Cancel')}</button><button class="btn primary" data-a="promoConfirm">${I('upload', 'sm')}${tx('Promote now', 'Đẩy lên ngay')}</button></div></div>`;
  };
  act.promoConfirm = () => {
    const st = A.promoState(); if (st.block) { S.modal = null; return; }
    const rt = st.rt, rid = nextRelId(), sid = nextSnapId(), me = A.me().name, at = A.stamp();
    D.SNAPS.unshift({ id: sid, label: E(`Rollback point before ${rid}`, `Điểm khôi phục trước ${rid}`), at, by: me, counts: { outlet: R('outlet').length, channel: R('channel').length, outlet_change_request: R('outlet_change_request').length } });
    st.changes.forEach(x => { x.promoted = rid; });
    D.RELEASES.unshift({ id: rid, at, by: me, from: rt.from, to: rt.to, changes: st.changes.map(x => x.id), excluded: st.tests.filter(x => x.r._test).length, override: st.override, failed: st.failed.map(c => c.id), snap: sid });
    S.modal = null; S.promo = { ovr: false, reason: '' };
    A.toast(`${rid} · ${tx(`${st.changes.length} change(s) promoted to`, `đã đẩy ${st.changes.length} thay đổi lên`)} ${L(D.SPACES[rt.to].name)} · ${tx('rollback', 'khôi phục')} ${sid}`);
  };

  /* design notes for the new screen */
  if (window.DSW_NOTES) window.DSW_NOTES.promote = {
    title: E('Promote to Production', 'Đẩy lên Vận hành'), dg: E('E7 Environments, promotion and safety', 'E7 Môi trường, phát hành và an toàn'),
    pierre: [
      { src: 'Backlog E7-02', q: 'Push blocked when the target database is not bound.', how: E('The route card shows the bound database. With none (OEM-Partner), the check fails, cannot be overridden and Push stays disabled with the reason.', 'Thẻ tuyến hiển thị cơ sở dữ liệu đã gắn. Nếu chưa gắn (OEM-Partner), kiểm tra không đạt, không thể bỏ qua và nút Đẩy bị khóa kèm lý do.') },
      { src: 'Backlog E7-03', q: 'Pre-push checklist: no blocking errors, approvals complete, demo/test data excluded, target bound.', how: E('Each condition shows pass or fail with the records or changes behind it. Push needs all passes, or the ODS owner overrides with a written reason that is kept in the history.', 'Mỗi điều kiện hiện Đạt hoặc Chưa đạt kèm bản ghi hay thay đổi liên quan. Đẩy lên cần đạt tất cả, hoặc chủ sở hữu ODS bỏ qua kèm lý do được lưu trong lịch sử.') },
      { src: 'Backlog E7-04', q: 'Demo and test records flagged and excluded from Production.', how: E('Records that look like test data are listed; one click flags them and they are left out of the release.', 'Bản ghi trông như dữ liệu thử được liệt kê; một cú bấm để đánh dấu và chúng bị loại khỏi lần phát hành.') },
    ],
    ldm: 'Release(id, from space, to space, at, by, override reason, failed checks, rollback snapshot). ReleaseItem(release, change). TargetBinding(space, database, host, checkedAt). Record.testFlag.',
  };
})();
