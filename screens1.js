/* Hanoimilk DSW prototype – table screens: Data quality (DG-10), Correction requests, History (DG-05),
   Duplicates (DG-02), Rules (DG-08), Editable fields by state (DG-09), Table settings */
'use strict';
(() => {
  const A = window.A, D = A.D, S = A.S;
  const { t, L, tx, esc, T, R, rec, F, I } = A;
  const act = A.act, chg = A.chg, inp = A.inp;
  const pad = n => String(n).padStart(2, '0');
  const digits = s => String(s ?? '').replace(/\D/g, '');

  /* ---------- shared: config change goes through approval ---------- */
  A.submitConfig = (title, changes, apply, table) => {
    const ch = A.nextCh();
    D.INBOX.unshift({ id: ch, kind: 'config', table: table || S.table, by: S.user, at: A.stamp(), title, changes, val: { b: 0, w: 0 }, status: 'awaiting', apply });
    A.toast(`${ch} · ${t('Sent for approval')}`);
    return ch;
  };
  const subTabs = (key, items) => `<div class="seg" style="display:inline-flex;margin-bottom:16px">${items.map(([k, l, n]) => `<button class="${S[key] === k ? 'on' : ''}" style="padding:0 12px" data-a="setS" data-k="${key}" data-v="${k}">${esc(l)}${n != null ? ` <span class="faint">${n}</span>` : ''}</button>`).join('')}</div>`;
  act.setS = (v, el) => { S[el.dataset.k] = v; };
  const editorFor = (tb, f, val, id, extra = '', dis = '') => {
    if (f.type === 'enum' || f.type === 'state') return `<select id="${id}" class="sel sm" ${extra} ${dis}>${Object.keys(D.ENUMS[f.en]).map(k => `<option value="${k}" ${val === k ? 'selected' : ''}>${esc(A.enumL(f.en, k))}</option>`).join('')}</select>`;
    if (f.type === 'fk') return `<select id="${id}" class="sel sm" ${extra} ${dis}><option value="">—</option>${R(f.ref).map(x => { const kv = f.ref === 'channel' ? x.code : x._id; return `<option value="${kv}" ${val === kv ? 'selected' : ''}>${esc(A.fkText(f.ref, x))}</option>`; }).join('')}</select>`;
    return `<input id="${id}" class="inp sm ${f.mono ? 'mono' : ''}" value="${esc(val)}" ${extra} ${dis} autocomplete="off" style="width:100%">`;
  };

  /* ============================== DG-10 DATA QUALITY ============================== */
  const CHECKS = ['completeness', 'uniqueness', 'consistency', 'validity'];
  const CHECK_I = { completeness: 'layers', uniqueness: 'copy', consistency: 'link', validity: 'shield' };
  const CHECK_D = {
    completeness: () => tx('Required values are filled in', 'Giá trị bắt buộc đã được nhập'),
    uniqueness: () => tx('No two records share a business key', 'Không có hai bản ghi trùng khóa nghiệp vụ'),
    consistency: () => tx('Values agree with related records', 'Giá trị khớp với bản ghi liên quan'),
    validity: () => tx('Values have the right format and range', 'Giá trị đúng định dạng và phạm vi'),
  };
  A.qualityOf = tid => {
    const rows = R(tid), rules = A.rulesFor(tid).filter(r => r.test);
    const out = {};
    CHECKS.forEach(c => {
      const rs = rules.filter(r => r.check === c);
      const bad = new Set(); rs.forEach(r => rows.forEach(x => { try { if (r.test(x, rows)) bad.add(x._id); } catch (e) { } }));
      out[c] = { rules: rs, bad: bad.size, total: rows.length, pct: rs.length && rows.length ? (rows.length - bad.size) / rows.length : null };
    });
    return out;
  };
  A.failing = (tid, rule) => R(tid).filter(x => { try { return rule.test(x, R(tid)); } catch (e) { return false; } });
  const ring = p => {
    const r = 32, c = 2 * Math.PI * r, col = p >= .95 ? 'var(--published)' : p >= .85 ? '#D99A18' : 'var(--blocking)';
    return `<svg class="score-ring" viewBox="0 0 76 76"><circle cx="38" cy="38" r="${r}" fill="none" stroke="var(--surface-3)" stroke-width="8"/><circle cx="38" cy="38" r="${r}" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c * p} ${c}" transform="rotate(-90 38 38)"/><text x="38" y="43" text-anchor="middle" font-size="17" font-weight="700" fill="var(--ink)">${Math.round(p * 100)}</text></svg>`;
  };

  A.views.quality = tb => {
    if (S.fix) return fixView(tb);
    const q = A.qualityOf(tb.id), avail = CHECKS.filter(c => q[c].pct != null);
    const overall = avail.length ? avail.reduce((s, c) => s + q[c].pct, 0) / avail.length : 1;
    const issues = R(tb.id).filter(x => A.issuesOf(tb.id, x).length).length;
    const sel = S.qCheck || null;
    const cards = CHECKS.map(c => {
      const x = q[c], p = x.pct;
      return `<button class="qcard ${sel === c ? 'on' : ''}" data-a="qCheck" data-v="${c}">
        <div class="qh"><span class="qi">${I(CHECK_I[c], 'sm')}</span>${esc(A.checkL(c))}<span class="grow"></span>${x.bad ? `<span class="sev ${x.rules.some(r => r.sev === 'blocking' && A.failing(tb.id, r).length) ? 'blocking' : 'warning'}">${x.bad}</span>` : p != null ? A.sev('ok') : ''}</div>
        <div class="pct">${p == null ? '—' : Math.round(p * 100)}<small>${p == null ? '' : '%'}</small></div>
        <div class="bar ${p == null ? '' : p >= .95 ? '' : p >= .85 ? 'mid' : 'low'}"><i style="width:${p == null ? 0 : p * 100}%"></i></div>
        <div class="q-d">${p == null ? tx('No rule of this type yet', 'Chưa có quy tắc loại này') : `${x.bad} ${tx('of', 'trên')} ${x.total} ${tx('records fail', 'bản ghi không đạt')} · ${x.rules.length} ${tx(x.rules.length === 1 ? 'rule' : 'rules', 'quy tắc')}`}<br>${esc(CHECK_D[c]())}</div></button>`;
    }).join('');
    const rules = A.rulesFor(tb.id).filter(r => r.test && (!sel || r.check === sel));
    const canFix = A.canWrite(tb) || (tb.ownership === 'source' && A.can('corr'));
    const rows = rules.map(r => { const n = A.failing(tb.id, r).length;
      return `<tr class="${n ? 'click' : ''}" ${n && canFix ? `data-a="fixOpen" data-v="${r.id}"` : ''}><td class="mono small">${r.id}</td><td>${esc(L(r.name))}</td><td>${esc(A.checkL(r.check))}</td><td>${A.sev(r.sev)}</td>
        <td>${n ? `<b>${n}</b> <span class="muted">/ ${R(tb.id).length}</span>` : `<span class="muted">0</span>`}</td>
        <td style="text-align:right">${n && canFix ? `<button class="btn sm primary" data-a="fixOpen" data-v="${r.id}">${I('wrench', 'sm')}${tb.ownership === 'source' ? t('Request a correction') : t('Fix')} ${n}</button>` : n ? '' : `<span class="small" style="color:var(--published)">${I('check', 'xs')} ${t('No issues')}</span>`}</td></tr>`; }).join('');
    return `<div class="row gap-16 mb-12" style="align-items:center">
        <div class="card" style="padding:12px 16px;display:flex;gap:16px;align-items:center">${ring(overall)}<div class="stat"><span>${t('Overall score')}</span><b>${Math.round(overall * 100)}%</b><span>${tx('average of the 4 checks', 'trung bình 4 kiểm tra')}</span></div></div>
        <div class="card" style="padding:12px 18px;display:flex;gap:28px">
          <div class="stat"><span>${tx('Records', 'Bản ghi')}</span><b>${R(tb.id).length}</b></div>
          <div class="stat"><span>${tx('Records with issues', 'Bản ghi có lỗi')}</span><b style="color:${issues ? 'var(--warning)' : 'var(--published)'}">${issues}</b></div>
          <div class="stat"><span>${tx('Active rules', 'Quy tắc đang áp dụng')}</span><b>${A.rulesFor(tb.id).filter(r => r.test).length}</b></div>
          <div class="stat"><span>${tx('Last run', 'Lần chạy gần nhất')}</span><b style="font-size:14px;margin-top:5px">${S.qRun || '2026-12-03 06:00'}</b></div></div>
        <span class="grow"></span><button class="btn" data-a="qRun">${I('refresh', 'sm')}${t('Run checks now')}</button></div>
      ${tb.ownership === 'source' ? `<div class="banner src mb-12">${I('lock')}<div class="grow"><b>${tx('Issues here are fixed at source', 'Lỗi ở đây được sửa tại nguồn')}</b>${tx(`This data is owned by ${tb.owner}. “Request a correction” sends the issue with your proposed value to the ${tb.owner} team.`, `Dữ liệu thuộc ${tb.owner}. “Yêu cầu chỉnh sửa” gửi lỗi kèm giá trị đề xuất tới đội ${tb.owner}.`)}</div></div>` : ''}
      <div class="grid-4 mb-12">${cards}</div>
      <div class="card"><div class="card-h"><h3>${sel ? `${esc(A.checkL(sel))} · ` : ''}${tx('Rules and affected records', 'Quy tắc và bản ghi bị ảnh hưởng')}</h3>${sel ? `<button class="btn sm ghost" data-a="qCheck" data-v="${sel}">${I('x', 'xs')}${tx('All checks', 'Mọi kiểm tra')}</button>` : ''}<span class="sp"></span><span class="tiny muted">${tx('Click a rule to open its correction screen', 'Nhấp vào quy tắc để mở màn hình sửa lỗi')}</span></div>
        <div class="card-b flush"><table class="t"><thead><tr><th style="width:100px">${t('Rule')}</th><th>${tx('Description', 'Mô tả')}</th><th>${t('Check')}</th><th>${t('Severity')}</th><th>${t('Records affected')}</th><th></th></tr></thead><tbody>${rows || `<tr><td colspan="6" class="muted">${tx('No rules', 'Không có quy tắc')}</td></tr>`}</tbody></table></div></div>`;
  };
  act.qCheck = v => { S.qCheck = S.qCheck === v ? null : v; };
  act.qRun = () => { S.qRun = A.stamp(); A.toast(tx('Checks finished — results are up to date.', 'Đã chạy xong — kết quả đã cập nhật.')); };
  act.fixOpen = v => { S.fix = { rule: v, v: {}, ids: null }; };
  act.fixBack = () => { S.fix = null; };

  /* ---------- correction screen for one rule ---------- */
  const fixView = tb => {
    const rule = D.RULES.find(r => r.id === S.fix.rule);
    if (!S.fix.ids) S.fix.ids = A.failing(tb.id, rule).map(r => r._id);
    const src = tb.ownership === 'source', rows = S.fix.ids.map(id => rec(tb.id, id)).filter(Boolean);
    const draft = id => S.fix.v[id] || {};
    const all = R(tb.id).map(r => Object.assign({}, r, draft(r._id)));
    const fixedN = rows.filter(r => { const d = draft(r._id); return Object.keys(d).length && !rule.test(Object.assign({}, r, d), all); }).length;
    const fields = rule.fields.length ? rule.fields : [];
    const body = rows.map(r => {
      const d = draft(r._id), v = Object.assign({}, r, d), edited = Object.keys(d).length;
      const still = rule.test(v, all), st = tb.stateField ? r[tb.stateField] : null;
      const others = A.rulesFor(tb.id).filter(x => x.test && x.id !== rule.id && x.kind === 'validation' && x.sev === 'blocking' && (() => { try { return x.test(v, all); } catch (e) { return false; } })());
      const pend = r._pending;
      const cells = fields.map(k => {
        const f = F(tb, k), lock = st && A.lockState(tb, k, st);
        if (src) return `<td><div class="small muted">${esc(A.plain(tb, f, r[k]) || '—')}</div><input id="fx-${r._id}-${k}" class="inp sm" placeholder="${esc(t('Proposed value'))}" value="${esc(d[k] ?? '')}" data-i="fixV" data-r="${r._id}" data-k="${k}" style="width:100%;margin-top:4px"></td>`;
        return `<td>${editorFor(tb, f, v[k] ?? '', `fx-${r._id}-${k}`, `data-${f.type === 'enum' || f.type === 'fk' || f.type === 'state' ? 'c' : 'i'}="fixV" data-r="${r._id}" data-k="${k}"`, lock || pend ? 'disabled' : '')}
          ${lock ? `<div class="tiny muted mt-8">${I('lock', 'xs')} ${t('Locked while the outlet is')} ${esc(A.enumL(tb.stateEnum, lock).toLowerCase())}</div>` : ''}</td>`;
      }).join('');
      const status = pend ? `<span class="tag">${I('clock', 'xs')} ${pend.ch}</span>` : src ? (d[fields[0]] ? `<span class="pill validated nodot">${tx('Ready to send', 'Sẵn sàng gửi')}</span>` : `<span class="pill neutral nodot">${tx('To do', 'Cần xử lý')}</span>`)
        : !edited ? `<span class="pill neutral nodot">${tx('To do', 'Cần xử lý')}</span>` : still ? `<span class="pill rejected nodot">${I('alert', 'xs')} ${tx('Still failing', 'Vẫn lỗi')}</span>` : `<span class="pill published nodot">${I('check', 'xs')} ${tx('Fixed', 'Đã sửa')}</span>`;
      const uniqHint = rule.check === 'uniqueness' && tb.id === 'outlet' ? `<div class="tiny muted mt-8">${tx('Code is locked once Active. Review in Duplicates, or ask an admin to re-code one of them.', 'Mã bị khóa khi Đang hoạt động. Xem ở mục Trùng lặp hoặc nhờ quản trị đổi mã.')} <button class="btn link tiny" data-a="view" data-v="duplicates">${t('Duplicates')} →</button></div>` : '';
      return `<tr><td style="width:240px"><button class="fk" data-a="goto" data-t="${tb.id}" data-v="${r._id}">${esc(A.titleTxt(tb.id, r))}</button><div class="tiny muted"><span class="mono">${esc(r[tb.keyField])}</span>${st ? ' · ' + esc(A.enumL(tb.stateEnum, st)) : ''}</div>${uniqHint}</td>
        ${cells}${fields.length ? '' : `<td class="muted small">${tx('Review the record', 'Xem lại bản ghi')}</td>`}
        <td style="width:150px">${status}${others.length && edited ? `<div class="tiny mt-8" style="color:var(--blocking)" title="${esc(others.map(o => o.id + ' · ' + L(o.desc || o.name || '')).join('\n'))}">${I('alert', 'xs')} ${tx('Also fails', 'Còn lỗi')} ${others.map(o => o.id).join(', ')}</div>` : ''}</td></tr>`;
    }).join('');
    const nReady = src ? rows.filter(r => (draft(r._id)[fields[0]] || '').trim()).length : fixedN;
    return `<div class="row mb-12"><button class="btn sm ghost" data-a="fixBack">${I('chev', 'sm')}${t('Back to data quality')}</button></div>
      <div class="row mb-12" style="align-items:flex-start"><div class="grow"><div class="row"><span class="mono muted">${rule.id}</span>${A.sev(rule.sev)}<span class="tag">${esc(A.checkL(rule.check))}</span></div>
        <h2 style="margin:6px 0 2px;font-size:17px">${esc(L(rule.name))}</h2><div class="help">${src ? tx('Propose the correct value for each record. Requests go to the source owner; nothing changes in ODS until the next sync.', 'Đề xuất giá trị đúng cho từng bản ghi. Yêu cầu được gửi tới chủ sở hữu nguồn; ODS chỉ thay đổi ở lần đồng bộ sau.') : tx('Correct the values inline — each row is re-checked as you type. Fixes are saved as one draft change and sent for approval together.', 'Sửa trực tiếp — mỗi dòng được kiểm tra lại khi bạn nhập. Các bản sửa được lưu thành một bản nháp thay đổi và gửi duyệt cùng lúc.')}</div></div>
        <div class="card" style="padding:10px 16px"><div class="stat"><span>${src ? tx('Ready to send', 'Sẵn sàng gửi') : tx('Fixed', 'Đã sửa')}</span><b>${nReady} / ${rows.length}</b></div></div></div>
      <div class="card"><div class="card-b flush"><table class="t"><thead><tr><th>${tx('Record', 'Bản ghi')}</th>${fields.map(k => `<th>${esc(L(F(tb, k).l))}${src ? '' : ` <span class="faint">(${tx('new value', 'giá trị mới')})</span>`}</th>`).join('')}${fields.length ? '' : '<th></th>'}<th>${tx('Result', 'Kết quả')}</th></tr></thead><tbody>${body || `<tr><td colspan="9"><div class="empty-state small">${I('check')} ${t('No issues')}</div></td></tr>`}</tbody></table></div>
      <div class="modal-f" style="border-radius:0 0 var(--r-lg) var(--r-lg)">${src ? `<input class="inp sm" style="width:360px" id="fixReason" placeholder="${esc(tx('Reason for all requests (optional)', 'Lý do chung (không bắt buộc)'))}" value="${esc(S.fix.reason || '')}" data-i="fixReason">` : `<span class="small muted">${I('info', 'xs')} ${tx('Records still failing are not included.', 'Bản ghi vẫn lỗi sẽ không được gửi.')}</span>`}
        <span class="sp"></span><button class="btn primary" data-a="fixSubmit" ${nReady ? '' : 'disabled'}>${I('send', 'sm')}${src ? `${tx('Send', 'Gửi')} ${nReady} ${tx('correction request(s) to', 'yêu cầu chỉnh sửa tới')} ${tb.owner}` : `${tx('Submit', 'Gửi duyệt')} ${nReady} ${tx('fix(es) for approval', 'bản sửa')}`}</button></div></div>`;
  };
  const setFix = (val, el) => { const id = el.dataset.r, k = el.dataset.k, tb = T(S.table), f = F(tb, k); const d = S.fix.v[id] = S.fix.v[id] || {};
    const orig = rec(S.table, id)[k]; const v = f.type === 'num' && val !== '' && !isNaN(+val) ? +val : val;
    if (!T(S.table).ownership.includes('source') && String(orig ?? '') === String(v)) delete d[k]; else d[k] = v; };
  inp.fixV = setFix; chg.fixV = setFix;
  inp.fixReason = v => { S.fix.reason = v; return false; };
  act.fixSubmit = () => {
    const tb = T(S.table), rule = D.RULES.find(r => r.id === S.fix.rule), src = tb.ownership === 'source';
    const all = R(tb.id).map(r => Object.assign({}, r, S.fix.v[r._id] || {}));
    if (src) {
      let n = 0;
      S.fix.ids.forEach(id => { const d = S.fix.v[id] || {}; rule.fields.forEach(k => { if (!(d[k] || '').trim()) return; const r = rec(tb.id, id), f = F(tb, k);
        D.CORRECTIONS.unshift({ id: A.nextCr(), table: tb.id, rec: id, field: k, from: A.plain(tb, f, r[k]), to: d[k], reason: S.fix.reason || L(rule.name), by: A.me().name, origin: rule.id, status: 'sent', at: A.stamp() }); n++; }); });
      A.toast(`${n} ${tx('correction request(s) sent to', 'yêu cầu chỉnh sửa đã gửi tới')} ${tb.owner}`); S.fix = null; S.view = 'requests'; return;
    }
    const ch = A.nextCh(), fixes = [];
    S.fix.ids.forEach(id => { const d = S.fix.v[id]; if (!d || !Object.keys(d).length) return; const r = rec(tb.id, id);
      if (rule.test(Object.assign({}, r, d), all)) return;
      r._pending = { ch, v: A.clone(d), prev: r._status }; r._status = 'validated';
      Object.keys(d).forEach(k => fixes.push([k, A.plain(tb, F(tb, k), r[k]), A.plain(tb, F(tb, k), d[k]), id])); });
    D.INBOX.unshift({ id: ch, kind: 'dqfix', table: tb.id, rule: rule.id, recs: [...new Set(fixes.map(f => f[3]))], by: S.user, at: A.stamp(), title: D.E(`Data quality fixes · ${rule.id}`, `Sửa lỗi chất lượng · ${rule.id}`), changes: fixes, val: { b: 0, w: 0 }, status: 'awaiting' });
    A.toast(`${ch} · ${fixes.length} ${tx('fix(es) sent for approval', 'bản sửa đã gửi duyệt')}`); S.fix = null;
  };

  /* ============================== CORRECTION REQUESTS (source-owned data) ============================== */
  const CST = { sent: ['pending', E2('Sent to source', 'Đã gửi nguồn')], ack: ['validated', E2('Acknowledged', 'Nguồn đã nhận')], fixed: ['published', E2('Fixed at source', 'Đã sửa tại nguồn')] };
  function E2(en, vi) { return { en, vi }; }
  A.views.requests = tb => {
    const list = D.CORRECTIONS.filter(c => c.table === tb.id);
    const steps = [['sent', 'send'], ['ack', 'check'], ['fixed', 'shield']];
    return `<div class="split"><div class="card"><div class="card-h"><h3>${t('Correction requests')}</h3><span class="tag">${list.length}</span><span class="sp"></span><button class="btn sm primary" data-a="corr">${I('plus', 'sm')}${t('Request a correction')}</button></div>
      <div class="card-b flush"><table class="t"><thead><tr><th>ID</th><th>${tx('Record', 'Bản ghi')}</th><th>${t('Field')}</th><th>${t('Current value')} → ${t('Proposed value')}</th><th>${tx('Raised from', 'Phát sinh từ')}</th><th>${t('Status')}</th></tr></thead><tbody>
      ${list.map(c => { const r = rec(c.table, c.rec), f = F(tb, c.field), [cls, lab] = CST[c.status];
        return `<tr><td class="mono small">${c.id}<div class="tiny muted">${esc(c.at)}</div></td><td>${r ? `<button class="fk" data-a="goto" data-t="${c.table}" data-v="${r._id}">${esc(r[tb.keyField])}</button>` : '—'}<div class="tiny muted">${esc(c.by)}</div></td><td>${esc(f ? L(f.l) : c.field)}</td>
          <td><span style="text-decoration:line-through;color:var(--ink-3)">${esc(c.from || '—')}</span><br><b>${esc(c.to)}</b><div class="tiny muted">${esc(c.reason)}</div></td><td>${c.origin === 'records' ? `<span class="muted small">${tx('Manual', 'Thủ công')}</span>` : `<span class="mono small">${esc(c.origin)}</span>`}</td><td><span class="pill ${cls}">${esc(L(lab))}</span></td></tr>`; }).join('') || `<tr><td colspan="6"><div class="empty-state small">${tx('No correction requests yet.', 'Chưa có yêu cầu chỉnh sửa.')}</div></td></tr>`}
      </tbody></table></div></div>
      <div class="col gap-12"><div class="card"><div class="card-h"><h3 class="small">${tx('How a correction travels', 'Hành trình của một yêu cầu chỉnh sửa')}</h3></div><div class="card-b"><div class="tl">
        ${steps.map(([k, i]) => `<div class="tl-i"><div class="h"><span class="pill ${CST[k][0]}">${esc(L(CST[k][1]))}</span></div><div class="ch">${esc({ sent: tx(`You propose a value. ${tb.owner} receives it in its queue.`, `Bạn đề xuất giá trị. ${tb.owner} nhận trong hàng đợi.`), ack: tx(`${tb.owner} data team accepts and schedules the fix.`, `Đội dữ liệu ${tb.owner} tiếp nhận và lên lịch sửa.`), fixed: tx('Fixed at source. The next sync updates ODS and closes the request.', 'Đã sửa tại nguồn. Lần đồng bộ sau cập nhật ODS và đóng yêu cầu.') }[k])}</div></div>`).join('')}</div></div></div>
        <div class="banner neutral">${I('info')}<div class="grow"><b>${tx('Why not edit directly?', 'Tại sao không sửa trực tiếp?')}</b>${tx(`${L(tb.plural)} are operational data owned by ${tb.owner}. Editing in ODS would be overwritten by the next load and break the audit trail.`, `${L(tb.plural)} là dữ liệu nghiệp vụ thuộc ${tb.owner}. Sửa trên ODS sẽ bị ghi đè ở lần nạp sau và làm mất dấu vết kiểm toán.`)}</div></div></div></div>`;
  };

  /* ============================== DG-05 HISTORY (Header + Living Data) ============================== */
  const pick = (r, ks) => { const o = {}; ks.forEach(k => { o[k] = A.clone(r[k] ?? ''); }); return o; };
  /* Living Data rows are stored in D.LIVING (seeded from history.js, kept in localStorage by store.js).
     Publishing a change closes the current row (valid_to) and appends a new one. */
  D.LIVING = D.LIVING || [];
  A.livingOf = (tid, r) => D.LIVING.filter(x => x.t === tid && x.rid === r._id).sort((a, b) => a.v - b.v);
  A.pushHist = (tid, r, ch) => {
    const tb = T(tid); if (!tb.historised) return;
    const rows = A.livingOf(tid, r), last = rows[rows.length - 1], vals = pick(r, tb.historised);
    if (last && JSON.stringify(last.vals) === JSON.stringify(vals)) return;
    if (last) last.to = r._at;
    D.LIVING.push({ t: tid, rid: r._id, v: (last ? last.v : 0) + 1, from: r._at, to: '', by: r._by, ch: ch || '', vals });
  };
  A.histOf = (tid, r) => {
    const tb = T(tid), hs = A.livingOf(tid, r).map(x => ({ at: x.from, to: x.to, by: x.by, ch: x.ch, vals: x.vals }));
    return hs.map((s, k) => ({ no: k + 1, from: s.at, to: s.to, by: s.by, ch: s.ch, vals: s.vals,
      changes: k ? (tb.historised || []).filter(f => JSON.stringify(s.vals[f]) !== JSON.stringify(hs[k - 1].vals[f])).flatMap(f => { const fd = F(tb, f), o = hs[k - 1].vals[f], nv = s.vals[f];
        /* bilingual attributes: name the language that changed instead of showing the unchanged one twice */
        if (fd.type === 'i18n') return ['vi', 'en'].filter(l => ((o || {})[l] || '') !== ((nv || {})[l] || '')).map(l => ({ k: f, label: `${L(fd.l)} (${l.toUpperCase()})`, from: (o || {})[l] || '', to: (nv || {})[l] || '' }));
        return [{ k: f, label: L(fd.l), from: A.plain(tb, fd, o), to: A.plain(tb, fd, nv) }]; }) : [] }));
  };
  A.views.history = tb => {
    const rs = R(tb.id); const r = rec(tb.id, S.sel) || rs[0];
    if (!r) return `<div class="empty-state">${tx('No records', 'Không có bản ghi')}</div>`;
    if (!A.livingOf(tb.id, r).length) A.pushHist(tb.id, r, '');
    const vs = A.histOf(tb.id, r), n = vs.length;
    if (!n) return `<div class="empty-state">${tx('This table keeps no history.', 'Bảng này không lưu lịch sử.')}</div>`;
    let pk = (S.hPick && S.hPick.rid === r._id) ? S.hPick.v : [Math.max(1, n - 1), n];
    pk = pk.filter(x => x <= n).sort((a, b) => a - b); if (!pk.length) pk = [n];
    const [a, b] = pk.length > 1 ? [vs[pk[0] - 1], vs[pk[1] - 1]] : [vs[pk[0] - 1], vs[pk[0] - 1]];
    const hist = tb.historised || [], other = tb.fields.filter(f => !hist.includes(f.k) && f.k !== tb.keyField);
    const pend = r._pending && !r._pending.del ? `<div class="tl-i"><div class="h"><span class="pill validated">${tx('Awaiting approval', 'Chờ duyệt')}</span><span class="tag">${r._pending.ch}</span></div><div class="ch">${Object.keys(r._pending.v).map(k => `<span class="f">${esc(L(F(tb, k).l))}:</span> ${esc(A.plain(tb, F(tb, k), r._pending.v[k]))}`).join(' · ')}<div class="tiny muted">${tx('Becomes a new version when published', 'Thành phiên bản mới khi được xuất bản')}</div></div></div>` : '';
    const tl = vs.slice().reverse().map(v => `<div class="tl-i ${v.no === n ? 'cur' : ''} ${pk.includes(v.no) ? 'pick' : ''}" data-a="hPick" data-v="${v.no}" style="cursor:pointer">
      <div class="h"><b>v${v.no}</b>${v.no === n ? `<span class="tag">${t('current')}</span>` : ''}<span class="small muted">${esc(v.from)} → ${esc(v.to || tx('now', 'nay'))}</span></div>
      <div class="ch">${v.changes.length ? v.changes.map(c => `<span class="f">${esc(c.label)}:</span> ${esc(c.from || '—')} → <b>${esc(c.to || '—')}</b>`).join('<br>') : tx('First version (record created)', 'Phiên bản đầu (tạo bản ghi)')}<div class="tiny muted">${t('Changed by')} ${esc(v.by)}${v.ch ? ` · <span class="mono">${esc(v.ch)}</span>` : ''}</div></div></div>`).join('');
    const lv = A.livingOf(tb.id, r);
    const stored = `<div class="card"><div class="card-h"><h3>${tx('Stored rows for this record', 'Các dòng đã lưu của bản ghi này')}</h3><span class="sp"></span><span class="small muted">${tx('Kept in the browser, survives a reload', 'Lưu trong trình duyệt, giữ nguyên khi tải lại trang')}</span></div>
      <div class="card-b"><div class="small strong mb-8">Header</div>
        <table class="t mb-12"><thead><tr><th>UOID</th><th>${esc(L(F(tb, tb.keyField).l))}</th><th>${tx('Created on', 'Ngày tạo')}</th></tr></thead><tbody><tr><td class="mono small">${esc(r._uoid || r._id)}</td><td class="mono small">${esc(r[tb.keyField])}</td><td class="small">${esc(lv[0] ? lv[0].from : r._at)}</td></tr></tbody></table>
        <div class="small strong mb-8">Living Data</div>
        <div style="overflow:auto"><table class="t"><thead><tr><th>v</th><th>${tx('Valid from', 'Hiệu lực từ')}</th><th>${tx('Valid to', 'Hiệu lực đến')}</th><th>${tx('Published by', 'Người xuất bản')}</th><th>${tx('Change', 'Thay đổi')}</th>${hist.map(k => `<th>${esc(L(F(tb, k).l))}</th>`).join('')}</tr></thead><tbody>
        ${lv.slice().reverse().map(x => `<tr><td class="mono small">${x.v}</td><td class="small">${esc(x.from)}</td><td class="small">${x.to ? esc(x.to) : `<span class="tag">${tx('open', 'mở')}</span>`}</td><td class="small">${esc(x.by)}</td><td class="mono small">${esc(x.ch || tx('sync', 'đồng bộ'))}</td>${hist.map(k => `<td class="small">${esc(A.plain(tb, F(tb, k), x.vals[k]) || '—')}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div></div>`;
    const diff = hist.map(k => { const f = F(tb, k), x = A.plain(tb, f, a.vals[k]), y = A.plain(tb, f, b.vals[k]), same = x === y;
      return `<div class="fl">${esc(L(f.l))}</div><div class="${same ? 'same' : 'old'}" style="${same ? '' : 'text-decoration:none'}">${esc(x || '—')}</div><div class="${same ? 'same' : 'new'}">${esc(y || '—')}</div>`; }).join('');
    return `<div class="row mb-12"><label class="small strong" for="hRec">${tx('Record', 'Bản ghi')}</label>
        <select id="hRec" class="sel" style="width:340px" data-c="hRec">${rs.map(x => `<option value="${x._id}" ${x._id === r._id ? 'selected' : ''}>${esc(x[tb.keyField])} · ${esc(A.titleTxt(tb.id, x))}</option>`).join('')}</select>
        <span class="tag">${n} ${tx(n === 1 ? 'version' : 'versions', 'phiên bản')}</span><span class="grow"></span><span class="small muted">${tx('Click two versions to compare them', 'Chọn hai phiên bản để so sánh')}</span></div>
      <div class="split" style="grid-template-columns:380px 1fr">
        <div class="card"><div class="card-h"><h3>${tx('Version timeline', 'Dòng thời gian phiên bản')}</h3></div><div class="card-b"><div class="tl">${pend}${tl}</div></div></div>
        <div class="col gap-16">
          <div class="card"><div class="card-h"><h3>${t('Compare')}: v${a.no} → v${b.no}</h3><span class="sp"></span><span class="small muted">${esc(a.from)} → ${esc(b.from)}</span></div>
            <div class="card-b"><div class="diff"><div class="hd">${tx('Historised attribute', 'Thuộc tính lưu lịch sử')}</div><div class="hd">v${a.no}</div><div class="hd">v${b.no}</div>${diff}</div></div></div>
          <div class="card"><div class="card-h"><h3>${tx('How history is kept: Header + Living Data', 'Cách lưu lịch sử: Header + Living Data')}</h3>${A.can('config') && tb.ownership !== 'integration' ? `<span class="sp"></span><button class="btn sm" data-a="view" data-v="settings" data-s="hist">${I('sliders', 'sm')}${tx('Choose historised attributes', 'Chọn thuộc tính lưu lịch sử')}</button>` : ''}</div>
            <div class="card-b"><div class="grid-2">
              <div><div class="small strong mb-8">Header <span class="faint">· ${tx('one row, never changes', 'một dòng, không đổi')}</span></div><div class="small muted">${esc(L(F(tb, tb.keyField).l))}, ${tx('identifier (UOID), created on', 'định danh (UOID), ngày tạo')}. ${tx('Foreign keys always point here, so links survive every change.', 'Khóa ngoại luôn trỏ tới đây nên liên kết không bị mất khi thay đổi.')}</div></div>
              <div><div class="small strong mb-8">Living Data <span class="faint">· ${tx('one row per version, with valid from/to', 'mỗi phiên bản một dòng, có hiệu lực từ/đến')}</span></div><div class="row wrap gap-4">${hist.map(k => `<span class="tag">${esc(L(F(tb, k).l))}</span>`).join('')}</div>
                ${other.length ? `<div class="tiny muted mt-8">${tx('Not historised (latest value only)', 'Không lưu lịch sử (chỉ giữ giá trị mới nhất)')}: ${esc(other.map(f => L(f.l)).join(', '))}</div>` : ''}</div></div></div></div>
          ${stored}
        </div></div>`;
  };
  act.hPick = v => { const r = rec(S.table, S.sel) || R(S.table)[0], no = +v; let cur = (S.hPick && S.hPick.rid === r._id) ? S.hPick.v.slice() : [];
    if (cur.includes(no)) cur = cur.filter(x => x !== no); else { cur.push(no); if (cur.length > 2) cur.shift(); } S.hPick = { rid: r._id, v: cur }; };
  chg.hRec = v => { S.sel = v; S.hPick = null; };

  /* ============================== DG-02 DUPLICATES ============================== */
  const pairKey = (a, b) => [a, b].sort().join('|');
  const decided = (a, b) => D.GROUPS.some(g => g.recs.includes(a) && g.recs.includes(b) && ['notdup', 'merging'].includes(g.status));
  A.dupPairs = (cfg = D.MATCH) => {
    const rs = R('outlet'), out = [];
    for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
      const a = rs[i], b = rs[j]; if (cfg === D.MATCH && decided(a._id, b._id)) continue;
      const m = A.matchScore(a, b, cfg); if (m.score >= cfg.threshold) out.push(Object.assign({ a, b, id: pairKey(a._id, b._id) }, m));
    }
    return out.sort((x, y) => y.score - x.score);
  };
  const CMP_F = ['name', 'type', 'channel', 'owner', 'phone', 'address', 'ward', 'district', 'lat', 'lng', 'scale', 'state'];
  const crCount = id => R('outlet_change_request').filter(c => c.outlet === id).length;
  const defSurvivor = p => { const rank = r => (r._status === 'published' ? 0 : 1) * 10 + (r.state === 'active' ? 0 : 1); return rank(p.a) <= rank(p.b) ? 'a' : 'b'; };
  A.views.duplicates = tb => {
    S.dupTab = S.dupTab || 'cand';
    const pairs = A.dupPairs(), merging = D.GROUPS.filter(g => g.status === 'merging');
    const tabs = subTabs('dupTab', [['cand', t('Candidates'), pairs.length], ['hist', t('Merge history'), D.MERGES.length], ['rules', t('Matching rules'), 'v' + D.MATCH.version]]);
    if (S.dupTab === 'hist') return tabs + mergeHist();
    if (S.dupTab === 'rules') return tabs + matchRules();
    const p = pairs.find(x => x.id === S.dupSel) || pairs[0];
    const list = pairs.map(x => `<button class="inbox-item ${p && x.id === p.id ? 'on' : ''}" data-a="dupSel" data-v="${x.id}"><div class="top"><span class="score ${A.scoreCls(x.score)}">${A.pct(x.score)}</span><span class="small muted">${tx('found', 'phát hiện')} 2026-12-02 06:10</span></div>
      <div class="ttl">${esc(x.a.name || '—')}</div><div class="ttl" style="margin-top:0;font-weight:500">${esc(x.b.name || '—')}</div><div class="meta"><span class="mono">${esc(x.a.code)}</span>·<span class="mono">${esc(x.b.code)}</span>·${esc(x.a.district)}</div></button>`).join('');
    let right = `<div class="empty-state">${I('check', 'lg')}<div class="mt-8"><b>${tx('No duplicate candidates', 'Không có ứng viên trùng lặp')}</b></div>${tx('at the current threshold of', 'ở ngưỡng hiện tại')} ${A.pct(D.MATCH.threshold)}.</div>`;
    if (p) {
      const surv = (S.dupSurv && S.dupSurv[p.id]) || defSurvivor(p), sv = p[surv], lo = p[surv === 'a' ? 'b' : 'a'];
      const picks = (S.dupPick && S.dupPick[p.id]) || {};
      const side = k => picks[k] || surv;
      const tbO = T('outlet');
      const rows = CMP_F.map(k => { const f = F(tbO, k), x = A.plain(tbO, f, p.a[k]), y = A.plain(tbO, f, p.b[k]), diff = x !== y;
        const cellv = (s, v) => `<div class="pick ${side(k) === s ? 'on' : ''} ${diff ? 'diffv' : ''}" data-a="dupPick" data-v="${k}" data-s="${s}"><span class="rd"></span>${f.type === 'fk' ? A.fkChip(f, p[s][k]).replace('data-a="goto"', 'data-x="goto"') : esc(v || '—')}</div>`;
        return `<div class="fl">${esc(L(f.l))}${diff ? ' <span class="faint">≠</span>' : ''}</div>${cellv('a', x)}${cellv('b', y)}`; }).join('');
      const part = p.parts.map(x => `<span class="tag">${esc(L(F(tbO, x.k).l))} ${A.pct(x.sim)}</span>`).join(' ');
      const hdr = s => `<div class="hd"><label class="chk"><input type="radio" name="surv" data-c="dupSurv" value="${s}" ${surv === s ? 'checked' : ''}>${surv === s ? `<b>${t('Survivor')}</b>` : tx('Merge into survivor', 'Hợp nhất vào bản giữ lại')}</label><div class="mono small muted" style="font-weight:500">${esc(p[s].code)} · ${A.statusPill(p[s]._status)}</div></div>`;
      right = `<div class="row mb-12"><div class="grow"><h2 style="margin:0;font-size:16px">${tx('Are these the same outlet?', 'Đây có phải cùng một điểm bán?')}</h2><div class="small muted mt-8">${tx('Match score', 'Điểm so khớp')} <span class="score ${A.scoreCls(p.score)}">${A.pct(p.score)}</span> · ${part} · ${tx('rules', 'quy tắc')} v${D.MATCH.version}</div></div></div>
        <div class="cmp" style="grid-template-columns:150px 1fr 1fr"><div class="hd">${t('Field')}</div>${hdr('a')}${hdr('b')}${rows}
          <div class="fl">${tx('Change requests', 'Yêu cầu thay đổi')}</div><div>${crCount(p.a._id)}</div><div>${crCount(p.b._id)}</div></div>
        <div class="banner info mt-12">${I('merge')}<div class="grow"><b>${tx('What a merge does', 'Hợp nhất sẽ làm gì')}</b>${tx(`${sv.code} survives with the values you picked (green). ${lo.code} is retired: its identifier becomes an alias of ${sv.code}, so systems that still send it are recognised. ${crCount(lo._id)} change request(s) are re-linked. The merge can be undone from Merge history.`, `${sv.code} được giữ lại với các giá trị bạn chọn (màu xanh). ${lo.code} ngừng sử dụng: định danh của nó thành bí danh của ${sv.code} để hệ thống vẫn nhận ra. ${crCount(lo._id)} yêu cầu thay đổi được gắn lại. Có thể hoàn tác trong Lịch sử hợp nhất.`)}</div></div>
        <div class="row mt-12"><button class="btn" data-a="notDup" data-v="${p.id}">${I('x', 'sm')}${t('Not duplicates')}</button><span class="grow"></span><span class="small muted">${tx('An approver must confirm the merge', 'Người duyệt phải xác nhận việc hợp nhất')}</span><button class="btn primary" data-a="mergeSend" data-v="${p.id}">${I('merge', 'sm')}${t('Merge — send for approval')}</button></div>`;
    }
    return tabs + (merging.length ? `<div class="banner warn mb-12">${I('clock')}<div class="grow"><b>${merging.length} ${tx('merge(s) awaiting approval', 'hợp nhất đang chờ duyệt')}</b>${merging.map(g => `${g.ch}: ${g.recs.map(id => (rec('outlet', id) || {}).code).join(' + ')}`).join(' · ')}</div></div>` : '')
      + `<div class="card" style="display:grid;grid-template-columns:300px 1fr;min-height:480px;overflow:hidden"><div class="inbox-list">${list || `<div class="empty-state small">${tx('Nothing to review', 'Không có gì cần xem xét')}</div>`}</div><div class="inbox-d">${right}</div></div>`;
  };
  act.dupSel = v => { S.dupSel = v; };
  chg.dupSurv = (v) => { const p = A.dupPairs().find(x => x.id === (S.dupSel || A.dupPairs()[0].id)); S.dupSurv = S.dupSurv || {}; S.dupSurv[p.id] = v; if (S.dupPick) delete S.dupPick[p.id]; };
  act.dupPick = (v, el) => { const p = A.dupPairs().find(x => x.id === (S.dupSel || A.dupPairs()[0].id)); S.dupPick = S.dupPick || {}; const pk = S.dupPick[p.id] = S.dupPick[p.id] || {}; pk[v] = el.dataset.s; };
  act.notDup = v => { const [a, b] = v.split('|'); D.GROUPS.push({ id: 'G-' + String(D.GROUPS.length + 1).padStart(3, '0'), recs: [a, b], status: 'notdup', found: A.stamp(), decidedBy: A.me().name }); S.dupSel = null; A.toast(tx('Marked as not duplicates — this pair will not be suggested again.', 'Đã đánh dấu không trùng — cặp này sẽ không được gợi ý lại.')); };
  act.mergeSend = v => {
    const p = A.dupPairs().find(x => x.id === v); const surv = (S.dupSurv && S.dupSurv[v]) || defSurvivor(p), sv = p[surv], lo = p[surv === 'a' ? 'b' : 'a'];
    const picks = (S.dupPick && S.dupPick[v]) || {}, vals = {}, tbO = T('outlet');
    Object.keys(picks).forEach(k => { if (picks[k] !== surv && JSON.stringify(p[picks[k]][k]) !== JSON.stringify(sv[k])) vals[k] = p[picks[k]][k]; });
    const ch = A.nextCh();
    D.GROUPS.push({ id: 'G-' + String(D.GROUPS.length + 1).padStart(3, '0'), recs: [sv._id, lo._id], status: 'merging', ch, found: A.stamp() });
    D.INBOX.unshift({ id: ch, kind: 'merge', table: 'outlet', rec: sv._id, loser: lo._id, vals, by: S.user, at: A.stamp(), title: D.E(`Merge ${lo.code} into ${sv.code}`, `Hợp nhất ${lo.code} vào ${sv.code}`), score: p.score,
      changes: Object.keys(vals).map(k => [k, A.plain(tbO, F(tbO, k), sv[k]), A.plain(tbO, F(tbO, k), vals[k])]), val: { b: 0, w: 0 }, status: 'awaiting' });
    S.dupSel = null; A.toast(`${ch} · ${t('Sent for approval')}`);
  };
  const mergeHist = () => `<div class="card"><div class="card-h"><h3>${t('Merge history')}</h3><span class="sp"></span><span class="small muted">${tx('Every merge is reversible. Undo restores the retired outlet with its own identifier.', 'Mọi hợp nhất đều hoàn tác được. Hoàn tác khôi phục điểm bán đã ngừng với định danh riêng.')}</span></div>
    <div class="card-b flush"><table class="t"><thead><tr><th>ID</th><th>${t('Survivor')}</th><th>${tx('Retired outlet', 'Điểm bán ngừng sử dụng')}</th><th>${tx('Merged by', 'Người hợp nhất')}</th><th>${tx('Approved by', 'Người duyệt')}</th><th>${tx('Re-linked', 'Gắn lại')}</th><th>${t('Status')}</th><th></th></tr></thead><tbody>
    ${D.MERGES.map(m => { const sv = rec('outlet', m.survivor); return `<tr><td class="mono small">${m.id}<div class="tiny muted">${esc(m.at)}</div></td><td>${sv ? A.fkChip(F(T('outlet'), 'channel') && { type: 'fk', ref: 'outlet' }, sv._id) : '—'}</td><td><span class="mono small">${esc(m.merged.code)}</span> ${esc(m.merged.name)}${A.can('tech') && S.tech ? `<div class="tiny mono muted">UOID ${esc(m.merged.uoid)} → alias</div>` : ''}</td><td>${esc(m.by)}</td><td>${esc(m.approvedBy)}</td><td>${m.relinked}</td>
      <td>${m.undone ? `<span class="pill neutral">${tx('Undone', 'Đã hoàn tác')} ${esc(m.undoneAt || '')}</span>` : m.undoing ? `<span class="pill validated">${tx('Undo awaiting approval', 'Hoàn tác chờ duyệt')}</span>` : `<span class="pill published">${tx('Merged', 'Đã hợp nhất')}</span>`}</td>
      <td style="text-align:right">${!m.undone && !m.undoing && A.can('edit') ? `<button class="btn sm" data-a="undoMerge" data-v="${m.id}">${I('undo', 'sm')}${t('Undo merge')}</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div></div>`;
  act.undoMerge = v => { S.modal = { type: 'undo', id: v }; };
  A.modals.undo = m => { const mg = D.MERGES.find(x => x.id === m.id), sv = rec('outlet', mg.survivor);
    return `<div class="modal sm" data-a="noop" role="dialog" aria-modal="true"><div class="modal-h"><div class="grow"><h2>${t('Undo merge')} ${mg.id}</h2><div class="sub">${esc(mg.merged.code)} → ${esc(sv ? sv.code : '')}</div></div><button class="btn icon ghost" data-a="closeModal">${I('x')}</button></div>
      <div class="modal-b"><div class="vlist"><div class="vitem"><span class="rid">1</span><div>${tx('Restore', 'Khôi phục')} <b>${esc(mg.merged.code)} ${esc(mg.merged.name)}</b> ${tx('with its original identifier (alias removed)', 'với định danh gốc (gỡ bí danh)')}</div>${A.sev('ok')}</div>
        <div class="vitem"><span class="rid">2</span><div>${tx('Move back', 'Chuyển lại')} ${mg.relinked} ${tx('re-linked change request(s)', 'yêu cầu đã gắn lại')}</div>${A.sev('ok')}</div>
        <div class="vitem"><span class="rid">3</span><div>${tx('Survivor values chosen during the merge stay — review them after the undo', 'Giá trị đã chọn khi hợp nhất được giữ — hãy rà soát sau khi hoàn tác')}</div>${A.sev('warning')}</div></div></div>
      <div class="modal-f"><span class="sp"></span><button class="btn" data-a="closeModal">${t('Cancel')}</button><button class="btn primary" data-a="undoSend" data-v="${mg.id}">${I('send', 'sm')}${t('Submit for approval')}</button></div></div>`; };
  act.undoSend = v => { const mg = D.MERGES.find(x => x.id === v), ch = A.nextCh(); mg.undoing = ch;
    D.INBOX.unshift({ id: ch, kind: 'unmerge', table: 'outlet', merge: v, rec: mg.survivor, by: S.user, at: A.stamp(), title: D.E(`Undo merge ${v}`, `Hoàn tác hợp nhất ${v}`), val: { b: 0, w: 0 }, status: 'awaiting' });
    S.modal = null; A.toast(`${ch} · ${t('Sent for approval')}`); };

  /* ---------- matching rules editor (editable, versioned, approved) ---------- */
  const METHODS = { fuzzy: E2('Similar text', 'Văn bản tương tự'), exact: E2('Exact (ignoring accents)', 'Chính xác (bỏ dấu)'), digits: E2('Same digits', 'Trùng chữ số') };
  const matchRules = () => {
    const d = S.mDraft = S.mDraft || A.clone(D.MATCH), tbO = T('outlet');
    const now = A.dupPairs(D.MATCH).length, next = A.dupPairs(d), tw = d.fields.reduce((s, f) => s + f.w, 0) || 1;
    const dirty = JSON.stringify(d) !== JSON.stringify(D.MATCH);
    const awaiting = D.INBOX.find(x => x.kind === 'config' && x.status === 'awaiting' && /Matching rules|Quy tắc so khớp/.test(L(x.title)));
    const avail = ['ward', 'district', 'owner', 'type'].filter(k => !d.fields.some(f => f.k === k));
    const admin = A.can('config');
    return `${awaiting ? `<div class="banner warn mb-12">${I('clock')}<div class="grow"><b>${esc(L(awaiting.title))} · ${awaiting.id}</b>${tx('A new version is awaiting approval. You can still prepare another draft.', 'Một phiên bản mới đang chờ duyệt. Bạn vẫn có thể soạn bản nháp khác.')}</div></div>` : ''}
      <div class="split" style="grid-template-columns:1fr 380px"><div class="card"><div class="card-h"><h3>${t('Matching rules')} · v${D.MATCH.version}</h3><span class="small muted">${tx('updated', 'cập nhật')} ${esc(D.MATCH.updatedAt)} · ${esc(D.MATCH.updatedBy)}</span><span class="sp"></span>${dirty ? `<span class="pill validated nodot">${tx('Draft', 'Bản nháp')} v${D.MATCH.version + 1}</span>` : ''}</div>
        <div class="card-b"><table class="t"><thead><tr><th>${tx('Compare on', 'So khớp theo')}</th><th>${tx('Method', 'Phương pháp')}</th><th style="width:220px">${tx('Weight', 'Trọng số')}</th><th></th></tr></thead><tbody>
        ${d.fields.map((f, i) => `<tr><td class="strong">${esc(L(F(tbO, f.k).l))}</td><td><select class="sel sm" data-c="mMethod" data-n="${i}" ${admin ? '' : 'disabled'}>${Object.keys(METHODS).map(m => `<option value="${m}" ${f.method === m ? 'selected' : ''}>${esc(L(METHODS[m]))}</option>`).join('')}</select></td>
          <td><div class="row"><input type="range" min="0" max="100" step="5" value="${Math.round(f.w * 100)}" data-c="mW" data-n="${i}" style="flex:1" ${admin ? '' : 'disabled'} aria-label="weight"><span class="mono small" style="width:38px;text-align:right">${Math.round(f.w / tw * 100)}%</span></div></td>
          <td style="text-align:right">${admin && d.fields.length > 1 ? `<button class="btn sm icon ghost" data-a="mDel" data-v="${i}" aria-label="Remove">${I('x', 'sm')}</button>` : ''}</td></tr>`).join('')}</tbody></table>
        ${admin && avail.length ? `<div class="row mt-12"><select class="sel sm" id="mAddSel" style="width:200px">${avail.map(k => `<option value="${k}">${esc(L(F(tbO, k).l))}</option>`).join('')}</select><button class="btn sm" data-a="mAdd">${I('plus', 'sm')}${tx('Add field', 'Thêm trường')}</button></div>` : ''}
        <div class="fgrp mt-16"><h4>${tx('Decision', 'Quyết định')}</h4>
          <div class="row"><span class="small strong" style="width:200px">${tx('Flag as possible duplicate from', 'Gắn cờ có thể trùng từ')}</span><input type="range" min="60" max="100" step="1" value="${Math.round(d.threshold * 100)}" data-c="mThr" style="flex:1" ${admin ? '' : 'disabled'} aria-label="threshold"><span class="score ${A.scoreCls(d.threshold, 2)}" style="width:52px;text-align:center">${A.pct(d.threshold)}</span></div>
          <label class="chk mt-12"><span class="switch"><input type="checkbox" data-c="mCreate" ${d.runInCreate ? 'checked' : ''} ${admin ? '' : 'disabled'}><span></span></span>${tx('Check for duplicates while a steward creates an outlet', 'Kiểm tra trùng khi tạo điểm bán mới')}</label></div></div>
        <div class="modal-f" style="border-radius:0 0 var(--r-lg) var(--r-lg)">${admin ? `<button class="btn" data-a="mReset" ${dirty ? '' : 'disabled'}>${t('Reset')}</button><span class="sp"></span><button class="btn primary" data-a="mSubmit" ${dirty ? '' : 'disabled'}>${I('send', 'sm')}${tx('Submit', 'Gửi duyệt')} v${D.MATCH.version + 1} ${tx('for approval', '')}</button>` : `<span class="small muted">${I('lock', 'xs')} ${tx('Only administrators can change matching rules. Changes are versioned and approved.', 'Chỉ quản trị viên được đổi quy tắc so khớp. Thay đổi có phiên bản và cần phê duyệt.')}</span>`}</div></div>
      <div class="card"><div class="card-h"><h3>${t('Preview')}</h3></div><div class="card-b">
        <div class="row gap-16 mb-12"><div class="stat"><span>${tx('Candidates now', 'Ứng viên hiện tại')}</span><b>${now}</b></div><div class="faint">→</div><div class="stat"><span>${tx('With this draft', 'Với bản nháp này')}</span><b style="color:${next.length > now ? 'var(--warning)' : next.length < now ? 'var(--published)' : 'inherit'}">${next.length}</b></div></div>
        ${next.slice(0, 6).map(x => `<div class="row small" style="padding:6px 0;border-top:1px solid var(--line)"><span class="score ${A.scoreCls(x.score, d.threshold)}">${A.pct(x.score)}</span><span class="grow">${esc(x.a.name)} <span class="faint">↔</span> ${esc(x.b.name)}</span></div>`).join('') || `<div class="small muted">${tx('No pair reaches the threshold.', 'Không có cặp nào đạt ngưỡng.')}</div>`}
        <div class="tiny muted mt-12">${tx('Includes pairs already marked “Not duplicates”.', 'Bao gồm cả các cặp đã đánh dấu “Không trùng”.')}</div></div></div></div>`;
  };
  chg.mMethod = (v, el) => { S.mDraft.fields[+el.dataset.n].method = v; };
  chg.mW = (v, el) => { S.mDraft.fields[+el.dataset.n].w = +v / 100; };
  chg.mThr = v => { S.mDraft.threshold = +v / 100; };
  chg.mCreate = (v, el) => { S.mDraft.runInCreate = el.checked; };
  act.mDel = v => { S.mDraft.fields.splice(+v, 1); };
  act.mAdd = () => { const k = document.getElementById('mAddSel').value; S.mDraft.fields.push({ k, method: 'fuzzy', w: 0.1 }); };
  act.mReset = () => { S.mDraft = null; };
  act.mSubmit = () => {
    const d = A.clone(S.mDraft), o = D.MATCH, tbO = T('outlet'), fl = x => x.fields.map(f => `${L(F(tbO, f.k).l)} ${Math.round(f.w * 100)}`).join(', ');
    const ch = [];
    if (d.threshold !== o.threshold) ch.push([tx('Score threshold', 'Ngưỡng điểm'), A.pct(o.threshold), A.pct(d.threshold)]);
    if (fl(d) !== fl(o) || JSON.stringify(d.fields.map(f => f.method)) !== JSON.stringify(o.fields.map(f => f.method))) ch.push([tx('Match fields', 'Trường so khớp'), fl(o), fl(d)]);
    if (d.runInCreate !== o.runInCreate) ch.push([tx('Check during Create', 'Kiểm tra khi tạo'), o.runInCreate ? 'On' : 'Off', d.runInCreate ? 'On' : 'Off']);
    const nv = o.version + 1;
    const author = A.userName(S.user);
    A.submitConfig(D.E(`Matching rules v${o.version} → v${nv}`, `Quy tắc so khớp v${o.version} → v${nv}`), ch, () => { Object.assign(D.MATCH, d, { version: nv, updatedBy: author, updatedAt: '2026-12-03' }); }, 'outlet');
    S.mDraft = null;
  };

  /* ============================== DG-08 RULES ============================== */
  const WHEN = { save: E2('On save', 'Khi lưu'), import: E2('On import', 'Khi nhập'), ingest: E2('On load', 'Khi nạp'), scheduled: E2('Nightly', 'Hằng đêm') };
  const opsHtml = ops => ['C', 'U', 'D'].map(o => `<span class="op ${ops.includes(o) ? o : 'off'}" title="${esc(t({ C: 'Create', U: 'Update', D: 'Delete' }[o]))}">${o}</span>`).join('');
  A.views.rules = tb => {
    const all = A.rulesFor(tb.id), op = S.rOp || '', kd = S.rKind || '';
    const rs = all.filter(r => (!op || r.ops.includes(op)) && (!kd || r.kind === kd));
    const opBtn = (k, l) => `<button class="chipf ${op === k ? 'on' : ''}" data-a="rOp" data-v="${k}">${k ? `<span class="op ${k}">${k}</span>` : ''}${esc(l)} <span class="faint">${k ? all.filter(r => r.ops.includes(k)).length : all.length}</span></button>`;
    return `<div class="row mb-12 wrap">${opBtn('', t('All'))}${opBtn('C', t('Create'))}${opBtn('U', t('Update'))}${opBtn('D', t('Delete'))}<span style="width:12px"></span>
        <select class="sel sm" data-c="rKind" style="width:200px"><option value="">${tx('All rule types', 'Mọi loại quy tắc')}</option><option value="validation" ${kd === 'validation' ? 'selected' : ''}>${t('Validation rule')}</option><option value="dq" ${kd === 'dq' ? 'selected' : ''}>${t('Quality control')}</option></select>
        <span class="grow"></span>${A.can('config') ? `<button class="btn primary" data-a="ruleNew">${I('plus', 'sm')}${t('New rule')}</button>` : ''}</div>
      <div class="card"><div class="card-b flush"><table class="t"><thead><tr><th>${tx('Rule ID', 'Mã quy tắc')}</th><th>${t('Rule')}</th><th>${t('Check')}</th><th>${t('Type')}</th><th>${t('Operations')}</th><th>${t('Severity')}</th><th>${t('Runs')}</th><th>${t('Open issues')}</th></tr></thead><tbody>
      ${rs.map(r => { const n = r.test ? A.failing(tb.id, r).length : null; return `<tr class="click ${S.ruleSel === r.id ? 'sel' : ''}" data-a="openRule" data-v="${r.id}"><td class="mono small strong">${r.id}</td><td>${esc(L(r.name))}<div class="tiny muted">${r.fields.map(k => esc(L(F(tb, k).l))).join(', ') || '—'}</div></td><td>${esc(A.checkL(r.check))}</td>
        <td><span class="kind ${r.kind}">${I(r.kind === 'validation' ? 'shield' : 'target', 'xs')}${t(r.kind === 'validation' ? 'Validation rule' : 'Quality control')}</span></td><td class="nowrap">${opsHtml(r.ops)}</td><td>${A.sev(r.sev)}</td><td class="small muted">${r.when.map(w => esc(L(WHEN[w]))).join(', ')}</td><td>${n == null ? '<span class="faint">—</span>' : n ? `<b style="color:var(--warning)">${n}</b>` : '<span class="muted">0</span>'}</td></tr>`; }).join('') || `<tr><td colspan="8"><div class="empty-state small">${tx('No rule matches the filters.', 'Không có quy tắc phù hợp.')}</div></td></tr>`}</tbody></table></div></div>
      <div class="grid-2 mt-16"><div class="banner neutral">${I('shield')}<div class="grow"><b>${t('Validation rule')}</b>${tx('Runs when a record is created, updated or deleted (C/U/D). A Blocking result stops the change; a Warning lets it through and is shown to the approver.', 'Chạy khi tạo, sửa hoặc xóa bản ghi (C/U/D). Kết quả Chặn sẽ dừng thay đổi; Cảnh báo vẫn cho qua và hiển thị cho người duyệt.')}</div></div>
        <div class="banner neutral">${I('target')}<div class="grid grow"><b>${t('Quality control')}</b>${tx('Runs on load and nightly over all records. It never blocks saving; results appear in Data quality with a link to the correction screen.', 'Chạy khi nạp và hằng đêm trên mọi bản ghi. Không chặn việc lưu; kết quả hiển thị ở Chất lượng dữ liệu kèm liên kết tới màn hình sửa.')}</div></div></div>`;
  };
  act.rOp = v => { S.rOp = v; };
  chg.rKind = v => { S.rKind = v; };
  act.ruleNew = () => { const tb = T(S.table), pre = { outlet: 'R-OUT', channel: 'R-CH', outlet_change_request: 'R-OCR', outlet_landing: 'R-LD' }[tb.id];
    const n = Math.max(0, ...A.rulesFor(tb.id).map(r => +r.id.split('-').pop())) + 1;
    S.modal = { type: 'rule', isNew: true, d: { id: `${pre}-${pad(n).padStart(3, '0')}`, table: tb.id, name: { en: '', vi: '' }, check: 'completeness', kind: 'validation', fields: [], ops: ['C', 'U'], sev: 'warning', when: ['save', 'import'], test: null } }; };
  A.modals.rule = m => {
    const r = m.isNew ? m.d : D.RULES.find(x => x.id === m.id), tb = T(r.table), admin = A.can('config');
    if (admin && !m.d) m.d = Object.assign({}, r, { name: Object.assign({}, r.name), ops: r.ops.slice(), fields: r.fields.slice(), when: r.when.slice() });
    const d = admin ? m.d : r, n = r.test ? A.failing(tb.id, r).length : 0, dis = admin ? '' : 'disabled';
    const dirty = admin && (m.isNew || JSON.stringify([d.name, d.ops, d.sev, d.fields, d.check, d.kind]) !== JSON.stringify([r.name, r.ops, r.sev, r.fields, r.check, r.kind]));
    return `<div class="modal md" data-a="noop" role="dialog" aria-modal="true"><div class="modal-h"><div class="grow"><div class="row"><span class="mono strong">${d.id}</span>${A.sev(d.sev)}${m.isNew ? `<span class="tag">${tx('new', 'mới')}</span>` : ''}</div><h2 class="mt-8">${esc(L(d.name) || tx('New rule', 'Quy tắc mới'))}</h2><div class="sub">${esc(L(tb.label))} · ${tx('Rule IDs are permanent and never reused', 'Mã quy tắc cố định và không tái sử dụng')}</div></div><button class="btn icon ghost" data-a="closeModal">${I('x')}</button></div>
      <div class="modal-b"><div class="col gap-12">
        <div class="fld"><label>${tx('Rule text', 'Nội dung quy tắc')}</label><div class="i18n-pair"><div><span class="lang-tag">VI</span><input class="inp" id="ru-vi" value="${esc(d.name.vi)}" data-i="ruName" data-l="vi" ${dis}></div><div><span class="lang-tag">EN</span><input class="inp" id="ru-en" value="${esc(d.name.en)}" data-i="ruName" data-l="en" ${dis}></div></div></div>
        <div class="fields"><div class="fld"><label>${t('Check')}</label><select class="sel" data-c="ruSet" data-k="check" ${dis}>${CHECKS.map(c => `<option value="${c}" ${d.check === c ? 'selected' : ''}>${esc(A.checkL(c))}</option>`).join('')}</select></div>
          <div class="fld"><label>${t('Type')}</label><select class="sel" data-c="ruSet" data-k="kind" ${dis}><option value="validation" ${d.kind === 'validation' ? 'selected' : ''}>${t('Validation rule')}</option><option value="dq" ${d.kind === 'dq' ? 'selected' : ''}>${t('Quality control')}</option></select></div>
          <div class="fld"><label>${t('Operations')}</label><div class="row">${['C', 'U', 'D'].map(o => `<label class="chk"><input type="checkbox" data-c="ruOp" value="${o}" ${d.ops.includes(o) ? 'checked' : ''} ${dis || (d.kind === 'dq' ? 'disabled' : '')}><span class="op ${o}">${o}</span>${t({ C: 'Create', U: 'Update', D: 'Delete' }[o])}</label>`).join('')}</div></div>
          <div class="fld"><label>${t('Severity')}</label><div class="row">${['blocking', 'warning'].map(s => `<label class="chk"><input type="radio" name="sev" data-c="ruSet" data-k="sev" value="${s}" ${d.sev === s ? 'checked' : ''} ${dis}>${A.sev(s)}</label>`).join('')}</div></div>
          <div class="fld wide"><label>${tx('Fields checked', 'Trường được kiểm tra')}</label><div class="row wrap">${tb.fields.map(f => `<label class="chk small"><input type="checkbox" data-c="ruField" value="${f.k}" ${d.fields.includes(f.k) ? 'checked' : ''} ${dis}>${esc(L(f.l))}</label>`).join('')}</div></div></div>
        ${m.isNew ? `<div class="banner info">${I('info')}<div class="grow"><b>${tx('Condition', 'Điều kiện')}</b>${tx('The technical condition is written by the data team in the rule library and linked to this Rule ID before activation.', 'Điều kiện kỹ thuật do đội dữ liệu viết trong thư viện quy tắc và gắn với Mã quy tắc này trước khi kích hoạt.')}</div></div>`
          : `<div class="banner ${n ? 'warn' : 'ok'}">${I(n ? 'alert' : 'check')}<div class="grow"><b>${n} ${tx('record(s) currently fail this rule', 'bản ghi hiện không đạt quy tắc này')}</b>${n ? `<button class="btn link small" data-a="ruleFix" data-v="${r.id}">${tx('Open the correction screen', 'Mở màn hình sửa lỗi')} →</button>` : ''}</div></div>`}
      </div></div>
      <div class="modal-f">${admin ? `<span class="small muted">${tx('Rule changes are approved before they apply.', 'Thay đổi quy tắc cần được duyệt trước khi áp dụng.')}</span><span class="sp"></span><button class="btn" data-a="closeModal">${t('Cancel')}</button><button class="btn primary" data-a="ruleSave" ${dirty && d.name.vi && d.name.en ? '' : 'disabled'}>${I('send', 'sm')}${t('Submit for approval')}</button>` : `<span class="sp"></span><button class="btn" data-a="closeModal">${t('Close')}</button>`}</div></div>`;
  };
  inp.ruName = (v, el) => { S.modal.d.name[el.dataset.l] = v; };
  chg.ruSet = (v, el) => { S.modal.d[el.dataset.k] = v; if (el.dataset.k === 'kind') S.modal.d.ops = v === 'dq' ? [] : ['C', 'U']; };
  chg.ruOp = (v, el) => { const o = S.modal.d.ops; if (el.checked) o.push(v); else o.splice(o.indexOf(v), 1); };
  chg.ruField = (v, el) => { const o = S.modal.d.fields; if (el.checked) o.push(v); else o.splice(o.indexOf(v), 1); };
  act.ruleFix = v => { S.modal = null; S.view = 'quality'; S.fix = { rule: v, v: {}, ids: null }; };
  act.ruleSave = () => {
    const m = S.modal, d = m.d, r = m.isNew ? null : D.RULES.find(x => x.id === m.id), ch = [];
    if (m.isNew) ch.push([tx('New rule', 'Quy tắc mới'), '—', `${d.id} · ${L(d.name)}`]);
    else {
      if (JSON.stringify(d.name) !== JSON.stringify(r.name)) ch.push([tx('Rule text', 'Nội dung'), L(r.name), L(d.name)]);
      if (d.sev !== r.sev) ch.push([t('Severity'), t(r.sev === 'blocking' ? 'Blocking' : 'Warning'), t(d.sev === 'blocking' ? 'Blocking' : 'Warning')]);
      if (d.ops.join() !== r.ops.join()) ch.push([t('Operations'), r.ops.join(' ') || '—', d.ops.join(' ') || '—']);
      if (d.fields.join() !== r.fields.join()) ch.push([tx('Fields', 'Trường'), r.fields.join(', '), d.fields.join(', ')]);
      if (d.check !== r.check || d.kind !== r.kind) ch.push([t('Check'), r.check + ' / ' + r.kind, d.check + ' / ' + d.kind]);
    }
    const copy = A.clone(Object.assign({}, d, { test: null }));
    A.submitConfig(D.E(`${m.isNew ? 'New rule' : 'Change rule'} ${d.id}`, `${m.isNew ? 'Quy tắc mới' : 'Sửa quy tắc'} ${d.id}`), ch, () => {
      if (m.isNew) D.RULES.push(Object.assign(copy, { test: null })); else Object.assign(r, { name: copy.name, sev: copy.sev, ops: copy.ops.slice().sort((a, b) => 'CUD'.indexOf(a) - 'CUD'.indexOf(b)), fields: copy.fields, check: copy.check, kind: copy.kind });
    });
    S.modal = null;
  };

  /* ============================== DG-09 EDITABLE FIELDS BY STATE (isUpdate matrix) ============================== */
  A.views.states = tb => {
    if (!A.can('config')) return denied();
    const d = S.mx && S.mx.tid === tb.id ? S.mx : (S.mx = { tid: tb.id, matrix: A.clone(tb.matrix), deleteIn: tb.deleteIn.slice() });
    const nDirty = Object.keys(d.matrix).reduce((s, k) => s + d.matrix[k].filter((v, i) => v !== tb.matrix[k][i]).length, 0) + d.deleteIn.filter((v, i) => v !== tb.deleteIn[i]).length;
    const prev = S.mxPrev || 'active', pi = tb.states.indexOf(prev);
    const tog = (k, i, on, orig) => `<button class="cell-tog ${on ? 'on' : 'off'} ${on !== orig ? 'dirty' : ''}" data-a="mxTog" data-k="${k}" data-v="${i}" aria-pressed="${!!on}">${on ? I('edit', 'xs') + t('Editable') : I('lock', 'xs') + t('Locked')}</button>`;
    const rows = Object.keys(tb.groups).map(g => { const fs = tb.fields.filter(f => f.grp === g); return `<tr class="sep"><td colspan="${tb.states.length + 1}">${esc(L(tb.groups[g]))}</td></tr>`
      + fs.map(f => `<tr><td>${esc(L(f.l))}${f.req ? ' <span style="color:var(--blocking)">*</span>' : ''}</td>${tb.states.map((s, i) => `<td>${tog(f.k, i, d.matrix[f.k][i], tb.matrix[f.k][i])}</td>`).join('')}</tr>`).join(''); }).join('');
    const delRow = `<tr class="sep"><td colspan="${tb.states.length + 1}">${tx('Record', 'Bản ghi')}</td></tr><tr><td><span class="op D">D</span> ${tx('Can be deleted', 'Được phép xóa')} <span class="tiny muted">R-OUT-009</span></td>${tb.states.map((s, i) => `<td><button class="cell-tog ${d.deleteIn[i] ? 'on' : 'off'} ${d.deleteIn[i] !== tb.deleteIn[i] ? 'dirty' : ''}" data-a="mxDel" data-v="${i}">${d.deleteIn[i] ? tx('Allowed', 'Cho phép') : tx('Blocked', 'Chặn')}</button></td>`).join('')}</tr>`;
    const editable = tb.fields.filter(f => d.matrix[f.k][pi]);
    return `<div class="row mb-12"><div class="help grow">${tx('Decide which fields a steward may change in each outlet state. The edit form locks fields automatically, and the backend enforces the same matrix on save and import.', 'Quyết định trường nào được sửa ở từng trạng thái điểm bán. Biểu mẫu tự khóa trường và backend áp dụng cùng ma trận khi lưu và nhập.')}</div>
        ${nDirty ? `<span class="pill validated nodot">${nDirty} ${tx('unsaved change(s)', 'thay đổi chưa gửi')}</span><button class="btn" data-a="mxReset">${t('Reset')}</button>` : ''}<button class="btn primary" data-a="mxSubmit" ${nDirty ? '' : 'disabled'}>${I('send', 'sm')}${t('Submit for approval')}</button></div>
      <div class="split" style="grid-template-columns:1fr 320px"><div class="card" style="overflow:hidden"><table class="mx"><thead><tr><th>${t('Field')}</th>${tb.states.map(s => `<th>${A.statePill(tb, s)}</th>`).join('')}</tr></thead><tbody>${rows}${delRow}</tbody></table></div>
      <div class="card"><div class="card-h"><h3 class="small">${tx('What a steward sees', 'Chuyên viên sẽ thấy')}</h3></div><div class="card-b">
        <div class="seg mb-12">${tb.states.map(s => `<button class="${prev === s ? 'on' : ''}" data-a="mxPrev" data-v="${s}">${esc(A.enumL(tb.stateEnum, s))}</button>`).join('')}</div>
        <div class="small mb-8">${tx('Editing an outlet that is', 'Khi sửa điểm bán đang')} <b>${esc(A.enumL(tb.stateEnum, prev))}</b>: ${editable.length} ${tx('of', 'trên')} ${tb.fields.length} ${tx('fields editable', 'trường được sửa')}</div>
        ${tb.fields.map(f => `<div class="row small" style="padding:4px 0;border-top:1px dashed var(--line)">${d.matrix[f.k][pi] ? `<span style="color:var(--published)">${I('edit', 'xs')}</span>` : `<span class="faint">${I('lock', 'xs')}</span>`}<span class="${d.matrix[f.k][pi] ? '' : 'faint'}">${esc(L(f.l))}</span></div>`).join('')}</div></div></div>`;
  };
  act.mxTog = (v, el) => { const m = S.mx.matrix[el.dataset.k]; m[+v] = m[+v] ? 0 : 1; };
  act.mxDel = v => { S.mx.deleteIn[+v] = S.mx.deleteIn[+v] ? 0 : 1; };
  act.mxPrev = v => { S.mxPrev = v; };
  act.mxReset = () => { S.mx = null; };
  act.mxSubmit = () => {
    const tb = T(S.table), d = S.mx, ch = [];
    Object.keys(d.matrix).forEach(k => d.matrix[k].forEach((v, i) => { if (v !== tb.matrix[k][i]) ch.push([`${L(F(tb, k).l)} · ${A.enumL(tb.stateEnum, tb.states[i])}`, t(tb.matrix[k][i] ? 'Editable' : 'Locked'), t(v ? 'Editable' : 'Locked')]); }));
    d.deleteIn.forEach((v, i) => { if (v !== tb.deleteIn[i]) ch.push([`${tx('Delete', 'Xóa')} · ${A.enumL(tb.stateEnum, tb.states[i])}`, tb.deleteIn[i] ? 'Allowed' : 'Blocked', v ? 'Allowed' : 'Blocked']); });
    const copy = A.clone(d);
    A.submitConfig(D.E('Editable fields by state (isUpdate)', 'Trường được sửa theo trạng thái (isUpdate)'), ch, () => { tb.matrix = copy.matrix; tb.deleteIn = copy.deleteIn; });
    S.mx = null;
  };
  const denied = () => `<div class="denied"><div class="empty-state">${I('lock', 'lg')}<div class="mt-8"><b>${tx('Your role cannot open this screen', 'Vai trò của bạn không mở được màn hình này')}</b></div>${tx('Signed in as', 'Đang đăng nhập:')} ${A.esc(A.S.user)} · ${A.esc(A.L(A.me().role))}. ${tx('Sign out and sign in with an account that has this permission (see Administration → Roles & access).', 'Đăng xuất và đăng nhập bằng tài khoản có quyền này (xem Quản trị → Vai trò & quyền).')}</div></div>`;
  A.denied = denied;

  /* ============================== TABLE SETTINGS (admin) ============================== */
  A.views.settings = tb => {
    if (!A.can('config')) return denied();
    S.setTab = S.setTab || 'labels';
    const tabs = subTabs('setTab', [['labels', tx('Field labels', 'Nhãn trường')], ['hist', tx('History', 'Lịch sử')], ['fk', tx('Linked records', 'Bản ghi liên kết')], ['own', tx('Classification', 'Phân loại')]]);
    const d = S.setD && S.setD.tid === tb.id ? S.setD : (S.setD = { tid: tb.id, labels: A.clone(tb.fields.map(f => f.l)), hist: (tb.historised || []).slice() });
    let body = '';
    if (S.setTab === 'labels') {
      const dirty = JSON.stringify(d.labels) !== JSON.stringify(tb.fields.map(f => f.l));
      body = `<div class="card"><div class="card-h"><h3>${tx('Business labels', 'Nhãn nghiệp vụ')}</h3><span class="small muted">${tx('Shown everywhere instead of technical names', 'Hiển thị thay cho tên kỹ thuật ở mọi nơi')}</span><span class="sp"></span><button class="btn primary sm" data-a="setLabels" ${dirty ? '' : 'disabled'}>${I('send', 'sm')}${t('Submit for approval')}</button></div>
        <div class="card-b flush"><table class="t"><thead><tr><th>${tx('Technical name (LDM)', 'Tên kỹ thuật (LDM)')}</th><th>${tx('Vietnamese label', 'Nhãn tiếng Việt')}</th><th>${tx('English label', 'Nhãn tiếng Anh')}</th><th>${t('Type')}</th><th>${tx('Required', 'Bắt buộc')}</th></tr></thead><tbody>
        ${tb.fields.map((f, i) => `<tr><td class="mono small muted">${f.k}</td><td><input class="inp sm" style="width:100%" id="lb-vi-${i}" value="${esc(d.labels[i].vi)}" data-i="setLabel" data-n="${i}" data-l="vi"></td><td><input class="inp sm" style="width:100%" id="lb-en-${i}" value="${esc(d.labels[i].en)}" data-i="setLabel" data-n="${i}" data-l="en"></td><td class="small">${f.type === 'fk' ? `${tx('Link to', 'Liên kết tới')} ${esc(L(T(f.ref).label))}` : f.type === 'i18n' ? tx('Text VI + EN', 'Văn bản VI + EN') : f.type}</td><td>${f.req ? I('check', 'sm') : ''}</td></tr>`).join('')}</tbody></table></div></div>`;
    } else if (S.setTab === 'hist') {
      const dirty = d.hist.slice().sort().join() !== (tb.historised || []).slice().sort().join();
      body = `<div class="card"><div class="card-h"><h3>${tx('Historised attributes', 'Thuộc tính lưu lịch sử')}</h3><span class="small muted">${tx('One standard mechanism: Header + Living Data. Only the list of attributes is configurable.', 'Một cơ chế chuẩn: Header + Living Data. Chỉ cấu hình danh sách thuộc tính.')}</span><span class="sp"></span><button class="btn primary sm" data-a="setHist" ${dirty ? '' : 'disabled'}>${I('send', 'sm')}${t('Submit for approval')}</button></div>
        <div class="card-b"><div class="grid-3">${tb.fields.map(f => { const hdr = f.k === tb.keyField; return `<label class="choice ${hdr ? 'dis' : d.hist.includes(f.k) ? 'on' : ''}" style="align-items:center"><input type="checkbox" data-c="setHistF" value="${f.k}" ${d.hist.includes(f.k) ? 'checked' : ''} ${hdr ? 'disabled' : ''} style="accent-color:var(--primary)"><div><b>${esc(L(f.l))}</b><span>${hdr ? tx('Header — identifies the record, never versioned', 'Header — định danh bản ghi, không tạo phiên bản') : d.hist.includes(f.k) ? tx('New version on every change', 'Tạo phiên bản mới mỗi khi đổi') : tx('Latest value only', 'Chỉ giữ giá trị mới nhất')}</span></div></label>`; }).join('')}</div>
        <div class="banner info mt-16">${I('info')}<div class="grid grow"><b>${tx('Effect', 'Tác động')}</b>${tx('Turning an attribute on starts versioning from the next change. Turning it off keeps past versions, read-only.', 'Bật thuộc tính sẽ bắt đầu tạo phiên bản từ lần thay đổi kế tiếp. Tắt sẽ giữ các phiên bản cũ ở chế độ chỉ đọc.')}</div></div></div></div>`;
    } else if (S.setTab === 'fk') {
      const refs = [...new Set(Object.values(D.TABLES).flatMap(x => (x.fields || []).filter(f => f.type === 'fk').map(f => f.ref)))];
      const sample = ref => R(ref)[ref === 'channel' ? 1 : 2];
      body = `<div class="card"><div class="card-h"><h3>${tx('How linked records are shown', 'Cách hiển thị bản ghi liên kết')}</h3><span class="small muted">${tx('Applies to grids, forms, exports and approvals', 'Áp dụng cho lưới, biểu mẫu, xuất dữ liệu và phê duyệt')}</span></div><div class="card-b flush"><table class="t"><thead><tr><th>${tx('Linked table', 'Bảng liên kết')}</th><th>${tx('Display', 'Hiển thị')}</th><th>${t('Preview')}</th></tr></thead><tbody>
        ${refs.map(ref => `<tr><td class="strong">${esc(L(T(ref).label))}</td><td><div class="seg" style="width:300px">${[['name_code', tx('Name (code)', 'Tên (mã)')], ['name', tx('Name', 'Tên')], ['code', t('Code')]].map(([k, l]) => `<button class="${S.fkTpl[ref] === k ? 'on' : ''}" data-a="fkTpl" data-k="${ref}" data-v="${k}">${esc(l)}</button>`).join('')}</div></td><td>${A.fkChip({ type: 'fk', ref }, ref === 'channel' ? sample(ref).code : sample(ref)._id)}</td></tr>`).join('')}</tbody></table></div></div>
        <div class="help mt-12">${tx('Display only — applied immediately for everyone, no approval needed. Never shows internal identifiers.', 'Chỉ thay đổi hiển thị — áp dụng ngay cho mọi người, không cần duyệt. Không bao giờ hiển thị định danh nội bộ.')}</div>`;
    } else {
      const pkg = Object.values(D.PACKAGES).flat().find(p => p.tables.includes(tb.id));
      body = `<div class="card"><div class="card-h"><h3>${tx('Classification', 'Phân loại')}</h3><span class="sp"></span><span class="tag">${I('lock', 'xs')} ${tx('From Business Glossary & LDM', 'Từ Business Glossary & LDM')}</span></div><div class="card-b"><div class="kv" style="grid-template-columns:200px 1fr">
        <div>${tx('Root package', 'Gói gốc')}</div><div>${esc(L(pkg.name))}</div><div>${tx('Data category', 'Loại dữ liệu')}</div><div>${A.catChip(tb.category)}</div>
        <div>${tx('Ownership', 'Quyền sở hữu')}</div><div>${A.ownTxt(tb)}</div><div>${tx('What stewards can do', 'Chuyên viên được làm gì')}</div><div>${tb.ownership === 'ods' ? tx('Create, edit and delete — through approval', 'Tạo, sửa, xóa — qua phê duyệt') : tb.ownership === 'source' ? tx('Read and send correction requests', 'Xem và gửi yêu cầu chỉnh sửa') : tx('Read only', 'Chỉ xem')}</div>
        <div>${tx('Business key', 'Khóa nghiệp vụ')}</div><div>${esc(L(F(tb, tb.keyField).l))}</div></div>
        <div class="help mt-12">${tx('Category and ownership come from the glossary so every screen behaves the same way. Change them in the glossary, not here.', 'Loại và quyền sở hữu lấy từ glossary để mọi màn hình hoạt động nhất quán. Thay đổi trong glossary, không phải tại đây.')} <button class="btn link small" data-a="global" data-v="admin">${t('Administration')} →</button></div></div></div>`;
    }
    return tabs + body;
  };
  inp.setLabel = (v, el) => { S.setD.labels[+el.dataset.n][el.dataset.l] = v; };
  chg.setHistF = (v, el) => { const h = S.setD.hist; if (el.checked) h.push(v); else h.splice(h.indexOf(v), 1); };
  act.fkTpl = (v, el) => { S.fkTpl[el.dataset.k] = v; A.LS('fkTpl', S.fkTpl); A.toast(tx('Display updated for everyone.', 'Đã cập nhật hiển thị cho mọi người.')); };
  act.setLabels = () => { const tb = T(S.table), labels = A.clone(S.setD.labels), ch = [];
    tb.fields.forEach((f, i) => { if (JSON.stringify(f.l) !== JSON.stringify(labels[i])) ch.push([f.k, `${f.l.vi} / ${f.l.en}`, `${labels[i].vi} / ${labels[i].en}`]); });
    A.submitConfig(D.E(`Field labels · ${tb.label.en}`, `Nhãn trường · ${tb.label.vi}`), ch, () => { tb.fields.forEach((f, i) => { f.l = labels[i]; }); }); S.setD = null; };
  act.setHist = () => { const tb = T(S.table), h = S.setD.hist.slice(), o = tb.historised || [], lab = ks => ks.map(k => L(F(tb, k).l)).join(', ');
    const add = h.filter(k => !o.includes(k)), rem = o.filter(k => !h.includes(k)), ch = [];
    if (add.length) ch.push([tx('Start versioning', 'Bắt đầu lưu lịch sử'), '—', lab(add)]); if (rem.length) ch.push([tx('Stop versioning', 'Ngừng lưu lịch sử'), lab(rem), '—']);
    A.submitConfig(D.E(`Historised attributes · ${tb.label.en}`, `Thuộc tính lưu lịch sử · ${tb.label.vi}`), ch, () => { tb.historised = h; }); S.setD = null; };

  /* view switch with sub-tab (e.g. History → Settings/History) */
  const baseView = act.view;
  act.view = (v, el) => { baseView(v, el); if (el && el.dataset.s) S.setTab = el.dataset.s; };

  /* ============================== INIT ============================== */
  const prevInit = A.init;
  A.init = () => {
    const ft = A.LS('fkTpl'); if (ft) Object.assign(S.fkTpl, ft);
    const c5 = rec('channel', 'c5'); if (c5) c5._status = 'validated';
    if (prevInit) prevInit();
  };
})();
