/* Hanoimilk DSW prototype – Overview dashboard (landing page) */
'use strict';
(() => {
  const A = window.A, D = A.D, S = A.S;
  const { t, tx, L, esc, T, R, I, act, chg } = A;

  const tablesInModel = () => (D.PACKAGES[S.model] || []).flatMap(p => p.tables.map(id => ({ id, pkg: p })));
  const qScore = tid => {
    const q = A.qualityOf(tid), v = Object.values(q).filter(x => x.pct != null);
    return v.length ? v.reduce((s, x) => s + x.pct, 0) / v.length : null;
  };
  const issuesIn = tid => R(tid).filter(x => { try { return A.issuesOf(tid, x).length; } catch (e) { return false; } }).length;

  /* Deterministic demo series: changes published per day + open quality issues */
  const DAYS = ['20/11', '21/11', '22/11', '23/11', '24/11', '25/11', '26/11', '27/11', '28/11', '29/11', '30/11', '01/12', '02/12', '03/12'];
  const SERIES = {
    all: { pub: [3, 5, 0, 0, 6, 9, 4, 7, 5, 2, 1, 26, 8, 4], iss: [14, 13, 13, 13, 12, 11, 11, 10, 10, 10, 10, 15, 12, 11] },
    outlet: { pub: [2, 4, 0, 0, 5, 7, 3, 6, 4, 1, 1, 23, 6, 3], iss: [11, 10, 10, 10, 9, 8, 8, 8, 8, 8, 8, 12, 10, 9] },
    channel: { pub: [1, 0, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 0], iss: [1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0] },
    outlet_change_request: { pub: [0, 1, 0, 0, 0, 1, 1, 1, 0, 0, 0, 3, 1, 1], iss: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 2, 2] },
  };

  const chart = () => {
    const s = SERIES[S.ovTable || 'all'] || SERIES.all, n = S.ovRange === 7 ? 7 : 14;
    const pub = s.pub.slice(-n), iss = s.iss.slice(-n), days = DAYS.slice(-n);
    const W = 560, H = 210, pl = 34, pr = 34, pt = 10, pb = 26, cw = W - pl - pr, ch = H - pt - pb;
    const maxP = Math.max(4, Math.ceil(Math.max(...pub) / 4) * 4), maxI = Math.max(4, Math.ceil(Math.max(...iss) / 4) * 4);
    const step = cw / n, bw = Math.min(26, step * .52);
    const y = (v, m) => pt + ch - (v / m) * ch;
    const grid = [0, .25, .5, .75, 1].map(f => { const yy = pt + ch - f * ch;
      return `<line x1="${pl}" x2="${W - pr}" y1="${yy}" y2="${yy}" class="gl"/><text x="${pl - 8}" y="${yy + 4}" text-anchor="end">${Math.round(maxP * f)}</text><text x="${W - pr + 8}" y="${yy + 4}">${Math.round(maxI * f)}</text>`; }).join('');
    const vgrid = days.map((d, i) => `<line x1="${pl + step * i}" x2="${pl + step * i}" y1="${pt}" y2="${pt + ch}" class="gl v"/>`).join('');
    const bars = pub.map((v, i) => { const x = pl + step * i + (step - bw) / 2, yy = y(v, maxP);
      return `<rect x="${x}" y="${yy}" width="${bw}" height="${Math.max(0, pt + ch - yy)}" rx="2" class="bar-c"><title>${days[i]}: ${v} ${tx('changes published', 'thay đổi đã xuất bản')}</title></rect>`; }).join('');
    const pts = iss.map((v, i) => `${pl + step * i + step / 2},${y(v, maxI)}`).join(' ');
    const lbls = days.map((d, i) => (n === 14 ? i % 3 === 0 || i === n - 1 : true) ? `<text x="${pl + step * i + step / 2}" y="${H - 6}" text-anchor="middle">${d}</text>` : '').join('');
    return `<svg class="ov-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(tx('Changes published per day and open quality issues', 'Số thay đổi xuất bản mỗi ngày và lỗi chất lượng còn mở'))}">
      <defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#EEF1F5" stroke-width="3"/></pattern></defs>
      <rect x="${pl}" y="${pt}" width="${cw}" height="${ch}" fill="url(#hatch)"/>${vgrid}${grid}${bars}
      <polyline points="${pts}" class="ln-c"/>${iss.map((v, i) => `<circle cx="${pl + step * i + step / 2}" cy="${y(v, maxI)}" r="2.5" class="dot-c"><title>${days[i]}: ${v} ${tx('open issues', 'lỗi còn mở')}</title></circle>`).join('')}${lbls}
      <text x="10" y="${pt + ch / 2}" transform="rotate(-90 10 ${pt + ch / 2})" text-anchor="middle" class="ax">${tx('Changes', 'Thay đổi')}</text>
      <text x="${W - 6}" y="${pt + ch / 2}" transform="rotate(90 ${W - 6} ${pt + ch / 2})" text-anchor="middle" class="ax">${tx('Open issues', 'Lỗi mở')}</text></svg>`;
  };

  A.gviews.overview = () => {
    const all = tablesInModel(), acc = all.filter(x => !T(x.id).noAccess);
    const scored = acc.filter(x => T(x.id).category !== 'landing').map(x => qScore(x.id)).filter(v => v != null);
    const avgQ = scored.length ? scored.reduce((a, b) => a + b, 0) / scored.length : 1;
    const awaiting = D.INBOX.filter(x => x.status === 'awaiting'), toReview = awaiting.filter(x => x.by !== S.user).length;
    const issues = acc.some(x => x.id === 'outlet') ? issuesIn('outlet') : 0;
    const dupGroups = (D.GROUPS || []).length;
    const isAppr = A.can('review');

    const cards = [
      isAppr ? { ic: 'inbox', tone: 'blue', a: 'global', v: 'inbox', f: 'awaiting', h: tx('Review approvals', 'Duyệt thay đổi'), d: tx(`${toReview} changes are waiting for a second pair of eyes.`, `${toReview} thay đổi đang chờ người thứ hai duyệt.`) }
        : { ic: 'send', tone: 'blue', a: 'global', v: 'inbox', f: 'mine', h: tx('Track my requests', 'Theo dõi yêu cầu của tôi'), d: tx('See what is waiting, approved or sent back to you.', 'Xem yêu cầu đang chờ, đã duyệt hoặc bị trả lại.') },
      { ic: 'shield', tone: 'green', a: 'ovGo', v: 'outlet:quality', h: tx('Fix data quality', 'Sửa chất lượng dữ liệu'), d: tx(`${issues} outlets fail a validation rule. Fix them in one place.`, `${issues} điểm bán vi phạm quy tắc. Sửa tập trung tại một nơi.`) },
      { ic: 'merge', tone: 'violet', a: 'ovGo', v: 'outlet:duplicates', h: tx('Resolve duplicates', 'Xử lý bản ghi trùng'), d: tx(`${dupGroups} candidate groups found by matching rules. Merges can be undone.`, `${dupGroups} nhóm nghi trùng theo quy tắc so khớp. Có thể hoàn tác.`) },
      A.can('move') ? { ic: 'move', tone: 'pink', a: 'global', v: 'movement', h: tx('Map source data', 'Ánh xạ dữ liệu nguồn'), d: tx('Load landing data from DMS into ODS tables, 1-1 in V1.', 'Đưa dữ liệu landing từ DMS vào bảng ODS, 1-1 ở V1.') }
        : { ic: 'camera', tone: 'pink', a: 'global', v: 'snapshots', h: t('Snapshots'), d: tx('Compare the data set at two points in time.', 'So sánh bộ dữ liệu tại hai thời điểm.') },
    ];
    const start = S.ovDismiss ? '' : `<section class="ov-start"><div class="ov-start-h"><h3>${tx('Start your stewardship day', 'Bắt đầu ngày làm việc')}</h3><button class="btn link" data-a="ovDismiss">${tx('Dismiss', 'Ẩn')}</button></div>
      <div class="ov-cards">${cards.map(c => `<button class="ov-card" data-a="${c.a}" data-v="${c.v}" ${c.f ? `data-f="${c.f}"` : ''}><span class="ov-ic ${c.tone}">${I(c.ic)}</span>${I('chev', 'sm go')}<b>${esc(c.h)}</b><span>${esc(c.d)}</span></button>`).join('')}</div></section>`;

    const kpi = (ic, tone, label, val, of, tip, go) => `<${go ? `button data-a="global" data-v="inbox" data-f="${go}"` : 'div'} class="kpi ${go ? 'go' : ''}"><span class="kpi-ic ${tone}">${I(ic)}</span><div><div class="kpi-l">${esc(label)} <span title="${esc(tip)}">${I('info', 'xs')}</span></div><div class="kpi-v">${val}<span>${of}</span></div></div>${go ? I('chev', 'sm go') : ''}</${go ? 'button' : 'div'}>`;
    const open = D.INBOX.filter(x => x.status === 'awaiting' || x.status === 'clarify');
    const oldest = open.slice().sort((p, q) => p.at < q.at ? -1 : 1)[0];
    const days = oldest ? Math.max(0, Math.round((new Date('2026-12-03T12:00') - new Date(oldest.at.replace(' ', 'T'))) / 864e5)) : null;
    const latest = {}; D.INBOX.slice().reverse().forEach(x => { latest[x.table + ':' + (x.rec || x.id)] = x; });
    const sentBack = Object.values(latest).filter(x => x.by === S.user && (x.status === 'rejected' || x.status === 'clarify'));
    const dqPend = D.INBOX.filter(x => x.kind === 'dqfix' && !['approved', 'rejected'].includes(x.status)).length;
    const kpis = `<section class="ov-kpis">
      ${kpi('inbox', 'orange', tx('Awaiting approval', 'Chờ phê duyệt'), awaiting.length, isAppr ? ' · ' + tx(`${toReview} for you`, `${toReview} cho bạn`) : '', tx('Draft changes waiting for a second pair of eyes before Publish.', 'Bản nháp thay đổi đang chờ người thứ hai duyệt trước khi xuất bản.'), isAppr ? 'awaiting' : 'mine')}
      ${kpi('clock', days > 3 ? 'pink' : 'blue', tx('Oldest open change', 'Thay đổi chờ lâu nhất'), days == null ? '—' : days + tx('d', ' ngày'), oldest ? ' · ' + oldest.id : '', tx('Days since the oldest change still waiting for approval or clarification. Aim: under 3 days.', 'Số ngày kể từ thay đổi chờ lâu nhất (chờ duyệt hoặc làm rõ). Mục tiêu: dưới 3 ngày.'))}
      ${kpi('undo', sentBack.length ? 'pink' : 'green', tx('Sent back to you', 'Trả lại cho bạn'), sentBack.length, sentBack.length ? ' · ' + tx('needs action', 'cần xử lý') : ' · ' + tx('all clear', 'không có'), tx('Your changes that were rejected or need clarification and have not been resubmitted.', 'Thay đổi của bạn bị từ chối hoặc cần làm rõ và chưa gửi lại.'), 'mine')}
      ${kpi('gauge', 'green', tx('Data quality', 'Chất lượng dữ liệu'), Math.round(avgQ * 100) + '%', ' / 100%', tx('Average of the 4 checks (completeness, uniqueness, consistency, validity) on master and reference tables.', 'Trung bình 4 kiểm tra (đầy đủ, duy nhất, nhất quán, hợp lệ) trên bảng master và danh mục.') + (dqPend ? ' ' + tx(`${dqPend} fix(es) pending approval are not counted yet.`, `${dqPend} bản sửa đang chờ duyệt chưa được tính.`) : ''))}
    </section>`;

    const tblOpts = [['all', tx('All tables', 'Tất cả bảng')], ...acc.filter(x => SERIES[x.id]).map(x => [x.id, L(T(x.id).plural || T(x.id).label)])];
    const perf = `<section class="card ov-perf"><div class="ov-card-h"><h3>${tx('Change activity', 'Hoạt động thay đổi')}</h3><button class="btn link" data-a="global" data-v="snapshots">${tx('Compare snapshots', 'So sánh snapshot')}</button></div>
      <div class="ov-filters"><label class="fl"><span>${tx('Table', 'Bảng')}</span><select class="sel" data-c="ovTable">${tblOpts.map(([k, l]) => `<option value="${k}" ${(S.ovTable || 'all') === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
        <label class="fl"><span>${tx('Period', 'Khoảng thời gian')}</span><div class="seg"><button class="${S.ovRange === 7 ? 'on' : ''}" data-a="ovRange" data-v="7">7 ${tx('days', 'ngày')}</button><button class="${S.ovRange !== 7 ? 'on' : ''}" data-a="ovRange" data-v="14">14 ${tx('days', 'ngày')}</button></div></label>
        <span class="grow"></span><span class="live"><i></i>${tx('In sync', 'Đã đồng bộ')}</span><button class="btn icon ghost" data-a="ovRefresh" title="${esc(tx('Refresh', 'Làm mới'))}">${I('refresh', 'sm')}</button></div>
      ${chart()}
      <div class="ov-legend"><span><i class="sw bar"></i>${tx('Changes published', 'Thay đổi đã xuất bản')}</span><span><i class="sw ln"></i>${tx('Open quality issues', 'Lỗi chất lượng còn mở')}</span><span class="faint">${tx('1 Dec spike: DMS import CH-1040', 'Đỉnh 1/12: lần nhập DMS CH-1040')}</span></div></section>`;

    const pend = tid => awaiting.filter(x => x.table === tid).length;
    const rows = all.map(({ id, pkg }) => { const tb = T(id), q = tb.noAccess || tb.category === 'landing' ? null : qScore(id), p = pend(id);
      const qc = q == null ? '' : q >= .95 ? 'ok' : q >= .85 ? 'mid' : 'low';
      const own = tb.ownership === 'ods' ? 'ODS' : tb.ownership === 'source' ? 'DMS' : tb.ownership === 'integration' ? tx('Integration', 'Tích hợp') : '—';
      return `<tr class="${tb.noAccess ? 'locked' : 'click'}" ${tb.noAccess ? '' : `data-a="table" data-v="${id}"`}>
        <td><div class="tname"><span class="cat-dot ${tb.category}"></span><b>${esc(L(tb.plural || tb.label))}</b>${id === S.table && !tb.noAccess ? `<span class="tag">${tx('Last opened', 'Mở gần nhất')}</span>` : ''}</div><div class="tiny muted">${esc(L(pkg.name))} · ${esc(own)}</div></td>
        <td><span class="cu">${tb.noAccess ? '—' : R(id).length}</span></td>
        <td>${q == null ? '<span class="faint">—</span>' : `<span class="qpill ${qc}">${Math.round(q * 100)}%</span>`}</td>
        <td>${tb.noAccess ? `<span class="st idle">${I('lock', 'xs')}${tx('No access', 'Không có quyền')}</span>` : p ? `<span class="st pend"><i></i>${p} ${tx('pending', 'chờ duyệt')}</span>` : `<span class="st ok"><i></i>${tx('In sync', 'Đã đồng bộ')}</span>`}</td></tr>`; }).join('');
    const snapNext = `<div class="ov-next"><div class="grow"><b>${tx('Next snapshot', 'Snapshot tiếp theo')}</b><p>${tx('Scheduled tonight at 22:00. Take one now before a large import so you can compare and roll back.', 'Lên lịch lúc 22:00 tối nay. Nên chụp ngay trước khi nhập lớn để so sánh và khôi phục.')}</p></div><button class="btn" data-a="global" data-v="snapshots">${tx('Open snapshots', 'Mở snapshot')}</button></div>`;
    const tables = `<section class="card ov-tables"><div class="ov-card-h"><h3>${tx('Tables', 'Bảng dữ liệu')}</h3>${A.can('admin') ? `<button class="btn link" data-a="global" data-v="admin">${tx('Manage', 'Quản lý')}</button>` : ''}</div>
      <table class="ov-t"><thead><tr><th>${tx('Table', 'Bảng')}</th><th>${tx('Records', 'Bản ghi')}</th><th>${tx('Quality', 'Chất lượng')}</th><th>${tx('Status', 'Trạng thái')}</th></tr></thead><tbody>${rows}</tbody></table>${snapNext}</section>`;

    const newBtn = acc.some(x => x.id === 'outlet') && A.canWrite(T('outlet')) ? `<button class="btn dark" data-a="ovNew">${I('plus', 'sm')}${tx('New outlet', 'Điểm bán mới')}</button>` : '';
    return `<div class="ov">
      <div class="page-h ov-h">${A.crumbs()}<div class="t"><div><h1>${tx('Data Steward Workbench', 'Bàn làm việc Data Steward')}</h1>
        <div class="sub ov-sub">${tx('Monitor data quality, pending approvals, duplicates and source loads for', 'Theo dõi chất lượng dữ liệu, phê duyệt, bản ghi trùng và dữ liệu nguồn cho')} <b>${esc(A.ctxName())}</b>.</div></div>
        <div class="acts">${newBtn}${A.can('move') && acc.some(x => x.id === 'outlet') ? `<button class="btn" data-a="ovGo" data-v="outlet:import">${I('upload', 'sm')}${t('Import')}</button>` : ''}<button class="btn" data-a="ovGo" data-v="outlet:export">${I('download', 'sm')}${t('Export')}</button></div></div></div>
      <div class="ov-body">${start}${kpis}
        <p class="ov-note">${tx('Figures for', 'Số liệu cho')} ${esc(A.ctxName())} ${tx('as of 03/12/2026 09:15. Quality is recalculated after every publish.', 'tính đến 03/12/2026 09:15. Chất lượng được tính lại sau mỗi lần xuất bản.')} <button class="btn link" data-a="notes">${tx('How this is measured', 'Cách đo')}</button></p>
        <div class="ov-grid">${perf}${tables}</div></div></div>`;
  };

  act.ovGo = v => { const [tid, view] = v.split(':'); if (!T(tid) || T(tid).noAccess) return false; A.goTable(tid, view); };
  act.ovNew = () => { A.goTable('outlet'); act.create(); };
  act.ovDismiss = () => { S.ovDismiss = true; };
  act.ovRange = v => { S.ovRange = +v; };
  act.ovRefresh = () => { A.toast(tx('Figures refreshed', 'Đã làm mới số liệu')); };
  chg.ovTable = v => { S.ovTable = v; };
})();
