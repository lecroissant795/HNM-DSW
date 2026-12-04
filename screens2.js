/* Hanoimilk DSW prototype – Import (DG-04), Export (DG-04), Approvals (DG-07), Data movement (DG-03),
   Snapshots (DG-06), Administration */
'use strict';
(() => {
  const A = window.A, D = A.D, S = A.S;
  const { t, L, tx, esc, T, R, rec, F, I } = A;
  const act = A.act, chg = A.chg, inp = A.inp;
  const E = D.E;

  const wizSteps = (labels, cur) => `<div class="wiz"><div class="stepper" style="width:100%">${labels.map((l, i) => `${i ? `<div class="step-line ${i < cur ? 'done' : ''}"></div>` : ''}<div class="step ${i + 1 < cur ? 'done' : i + 1 === cur ? 'cur' : ''}"><span class="n">${i + 1 < cur ? I('check', 'xs') : i + 1}</span><span>${esc(l[0])}<small>${esc(l[1])}</small></span></div>`).join('')}</div></div>`;
  const choice = (on, title, desc, a, v, dis) => `<button class="choice ${on ? 'on' : ''} ${dis ? 'dis' : ''}" ${dis ? 'disabled' : `data-a="${a}" data-v="${v}"`}><span class="rad"></span><div><b>${title}</b><span>${desc}</span></div></button>`;

  /* ============================== DG-04 IMPORT ============================== */
  /* sample files: each row carries the business key (code) and, for outlets, the DMS source OID – never the ODS UOID */
  const FILES = {
    outlet: {
      name: 'outlet_import_2026-12-03.xlsx', size: '24 KB', sheet: 'Outlets', template: 'mau_diem_ban.csv',
      headers: ['Mã điểm bán', 'Mã DMS', 'Tên điểm bán', 'Loại', 'Kênh bán', 'Chủ cửa hàng', 'Số điện thoại', 'Địa chỉ', 'Phường', 'Quận', 'Vĩ độ', 'Kinh độ'],
      map: ['code', '@oid', 'name', 'type', 'channel', 'owner', 'phone', 'address', 'ward', 'district', 'lat', 'lng'],
      rows: [
        ['OUT-0002', 'DMS-OL-10231', 'Siêu thị mini Hòa Bình', 'minimart', 'MT', 'Trần Thị Bình', '0983 112 457', '88 Kim Mã', 'Kim Mã', 'Ba Đình', 21.0317, 105.8233],
        ['OUT-0006', 'DMS-OL-10235', 'Quán cà phê Mộc', 'cafe', 'HORECA', 'Đỗ Minh Châu', '0977 330 118', '19 Nguyễn Khang', 'Yên Hòa', 'Cầu Giấy', 21.0219, 105.7991],
        ['OUT-0009', 'DMS-OL-10238', 'Tạp hóa Thu Hà', 'grocery', 'GT', 'Ngô Thu Hà', '0912 377 410', '7 Phố Vọng', 'Đồng Tâm', 'Hai Bà Trưng', 21.0004, 105.843],
        ['OUT-0011', 'DMS-OL-10240', 'Nhà hàng Sen Tây Hồ (mới)', 'restaurant', 'HORECA', 'Sen Group', '024 3719 9242', '614 Lạc Long Quân', 'Nhật Tân', 'Tây Hồ', 21.078, 105.818],
        ['OUT-0007', 'DMS-OL-10236', 'Căng tin THCS Nguyễn Trãi', 'canteen', 'SCH', 'Vũ Thị Lan', '', '1 Nguyễn Trãi', 'Thượng Đình', 'Thanh Xuân', 20.9985, 105.815],
        ['', 'DMS-OL-10288', 'Tạp hóa Phương Liên', 'grocery', 'GT', 'Mai Thị Liên', '0912 004 551', '18 Phương Mai', 'Phương Mai', 'Đống Đa', 21.0035, 105.838],
        ['', 'DMS-OL-10289', 'Kiot sữa Thanh Xuân', 'milk', 'MT', 'Trịnh Văn Lâm', '0983 777 102', '201 Nguyễn Trãi', 'Thượng Đình', 'Thanh Xuân', 20.9962, 105.8128],
        ['', 'DMS-OL-10290', 'Tạp hoá Hoa Mai', 'grocery', 'GT', 'Phạm Thị Mai', '0936 225 901', '41 Chùa Láng', 'Láng Thượng', 'Đống Đa', 21.0226, 105.8059],
        ['', 'DMS-OL-10291', 'Cửa hàng Bách Hóa Xanh 12', 'minimart', 'BHX', 'Bách Hóa Xanh', '1900 1908', '12 Thái Hà', 'Trung Liệt', 'Đống Đa', 21.0122, 105.8211],
      ],
    },
    /* reference data maintained by stewards: bilingual name/description, no source OID */
    channel: {
      name: 'kenh_ban_2026-12-03.xlsx', size: '9 KB', sheet: 'Kênh bán', template: 'mau_kenh_ban.csv',
      headers: ['Mã kênh', 'Tên kênh (VI)', 'Tên kênh (EN)', 'Mô tả (VI)', 'Mô tả (EN)', 'Đang sử dụng', 'Thứ tự'],
      map: ['code', 'name.vi', 'name.en', 'desc.vi', 'desc.en', 'active', 'sort'],
      rows: [
        ['GT', 'Kênh truyền thống', 'General trade', 'Tạp hóa, cửa hàng gia đình', 'Traditional grocery and family-run stores', 'Có', 1],
        ['MT', 'Kênh hiện đại', 'Modern trade', 'Siêu thị, minimart và chuỗi cửa hàng tiện lợi', 'Supermarkets, minimarts and convenience chains', 'Có', 2],
        ['SCH', 'Trường học', 'Schools', 'Căng tin trường học, trường mầm non', 'School canteens and kindergartens', 'Không', 4],
        ['ECOM', 'Thương mại điện tử', 'E-commerce', 'Sàn thương mại điện tử', 'Online marketplaces', 'Có', 5],
        ['VEND', 'Máy bán hàng tự động', 'Vending machines', 'Máy bán sữa tại trường học và văn phòng', 'Milk vending machines in schools and offices', 'Có', 6],
        ['KA', 'Khách hàng lớn', '', 'Bếp ăn công nghiệp, chuỗi khách sạn', 'Industrial kitchens and hotel chains', 'Có', 7],
      ],
    },
  };
  const fileOf = tb => FILES[tb.id];
  const oidOf = r => (r._oids || []).find(o => o.sys === 'DMS');
  const same = (a, b) => JSON.stringify(a ?? '') === JSON.stringify(b ?? '');
  const newDefaults = tb => tb.id === 'outlet' ? { state: 'draft', scale: 'small' } : tb.id === 'channel' ? { active: true, desc: { en: '', vi: '' } } : {};
  const cellVal = (tb, k, x) => { const f = F(tb, k);
    if (f.type === 'bool') return typeof x === 'boolean' ? x : /^(có|co|yes|true|x|1)$/i.test(String(x ?? '').trim());
    if (f.type === 'num' && x !== '' && x != null) return +x; return x; };
  const nameOf = (tb, r) => { const n = r.v[tb.titleField] ?? (r.ex ? r.ex[tb.titleField] : ''); return (n && typeof n === 'object' ? L(n) || n.vi || n.en : n) || '—'; };
  /* one line per changed value; bilingual fields name the language that changed */
  const diffLines = (tb, k, a, b) => { const f = F(tb, k);
    if (f.type !== 'i18n') return [[L(f.l), A.plain(tb, f, a), A.plain(tb, f, b)]];
    return ['vi', 'en'].filter(l => ((a || {})[l] || '') !== ((b || {})[l] || '')).map(l => [`${L(f.l)} (${l.toUpperCase()})`, (a || {})[l] || '', (b || {})[l] || '']); };
  const analyse = (imp, tb) => {
    const file = fileOf(tb), kf = tb.keyField;
    return file.rows.map((row, i) => {
      const v = {};
      file.map.forEach((_, j) => { const m = imp.map[j]; if (!m || m === '@oid') return; const [k, sub] = m.split('.'); const val = cellVal(tb, k, row[j]);
        if (sub) v[k] = Object.assign({}, v[k] || {}, { [sub]: val ?? '' }); else v[k] = val; });
      const oid = file.map.includes('@oid') ? row[file.map.indexOf('@oid')] : '';
      const ex = imp.key === 'oid' ? R(tb.id).find(r => (oidOf(r) || {}).oid === oid) : (v[kf] ? R(tb.id).find(r => r[kf] === v[kf] && r._id !== 'o13') : null);
      tb.fields.filter(f => f.type === 'i18n' && v[f.k]).forEach(f => { v[f.k] = Object.assign({ en: '', vi: '' }, ex ? ex[f.k] : {}, v[f.k]); });
      const op = ex ? 'U' : 'C', merged = Object.assign({}, ex || newDefaults(tb), v);
      if (!ex && !merged[kf]) merged[kf] = '(auto)';
      const changes = ex ? Object.keys(v).filter(k => !same(v[k], ex[k])) : Object.keys(v).filter(k => v[k] !== '' && v[k] != null);
      const locked = ex && tb.stateField ? changes.filter(k => A.lockState(tb, k, ex[tb.stateField])) : [];
      const res = A.runValidation(tb.id, merged, ex ? ex._id : null, op).filter(x => x.fail && !(x.rule.check === 'uniqueness' && merged[kf] === '(auto)'));
      const dups = op === 'C' && tb.id === 'outlet' ? A.findDups(merged).filter(d => d.score >= D.MATCH.threshold) : [];
      const msgs = [];
      if (ex && ex._pending && changes.length) msgs.push({ sev: 'blocking', id: 'DG-07', txt: tx(`${ex[kf]} already has change ${ex._pending.ch} awaiting approval. Wait for that decision first.`, `${ex[kf]} đang có thay đổi ${ex._pending.ch} chờ duyệt. Hãy chờ quyết định đó trước.`) });
      locked.forEach(k => msgs.push({ sev: 'blocking', id: 'DG-09', txt: tx(`${L(F(tb, k).l)} is locked while the record is ${A.enumL(tb.stateEnum, ex[tb.stateField])}`, `${L(F(tb, k).l)} bị khóa khi bản ghi ${A.enumL(tb.stateEnum, ex[tb.stateField])}`) }));
      if (tb.id === 'channel' && ex && ex.active && v.active === false) { const n = R('outlet').filter(o => o.channel === ex.code).length;
        if (n) msgs.push({ sev: 'warning', id: 'R-OUT-005', txt: tx(`${n} outlets still use this channel. They will fail R-OUT-005 once it is out of use.`, `${n} điểm bán đang dùng kênh này sẽ vi phạm R-OUT-005 khi kênh ngừng sử dụng.`) }); }
      res.forEach(x => msgs.push({ sev: x.rule.sev, id: x.rule.id, txt: L(x.rule.name) }));
      dups.forEach(d => msgs.push({ sev: 'warning', id: 'DG-02', txt: tx(`Possible duplicate of ${d.r.code} ${d.r.name} (${A.pct(d.score)})`, `Có thể trùng với ${d.r.code} ${d.r.name} (${A.pct(d.score)})`) }));
      const blocking = msgs.some(m => m.sev === 'blocking'), warn = msgs.some(m => m.sev === 'warning');
      const result = blocking ? 'rejected' : !changes.length ? 'same' : op === 'C' ? 'new' : 'update';
      return { i: i + 2, row, v, oid, ex, op, changes, msgs, result, warn };
    });
  };
  const RES = { new: ['published', E('New', 'Mới')], update: ['validated', E('Update', 'Cập nhật')], same: ['neutral', E('No change', 'Không đổi')], rejected: ['rejected', E('Rejected', 'Bị loại')] };

  A.views.import = tb => {
    const file = fileOf(tb);
    if (!file) return `<div class="empty-state">${I('upload', 'lg')}<div class="mt-8">${tx('No import template is set up for this table yet.', 'Bảng này chưa có mẫu nhập dữ liệu.')}</div></div>`;
    const kf = tb.keyField, hasOid = file.map.includes('@oid'), lbl = L(tb.label).toLowerCase();
    if (!S.imp || S.imp.tid !== tb.id) S.imp = { tid: tb.id, step: 1, file: false, key: 'code', map: file.map.slice(), show: 'all' };
    const imp = S.imp;
    const keyCol = imp.key === 'code' ? kf : '@oid';
    const steps = [[tx('File', 'Tệp'), tx('Upload & match key', 'Tải lên & khóa so khớp')], [tx('Columns', 'Cột'), tx('Map to fields', 'Ghép với trường')], [tx('Check', 'Kiểm tra'), tx('Rules & duplicates', 'Quy tắc & trùng lặp')], [tx('Submit', 'Gửi'), tx('To approval', 'Gửi phê duyệt')]];
    let body = '', foot = '';
    if (imp.step === 1) {
      body = `<div class="grid-2"><div class="card"><div class="card-h"><h3>${tx('1. Choose a file', '1. Chọn tệp')}</h3></div><div class="card-b">
          ${imp.file ? `<div class="file-chip"><span class="ic">${I('file')}</span><div class="grow"><b>${file.name}</b><div class="tiny muted">${file.size} · ${tx('sheet', 'trang')} “${file.sheet}” · ${file.rows.length} ${tx('rows', 'dòng')}</div></div><button class="btn sm ghost icon" data-a="impFile" data-v="0" aria-label="Remove">${I('x', 'sm')}</button></div>`
            : `<button class="dropzone" style="width:100%;cursor:pointer" data-a="impFile" data-v="1">${I('upload', 'lg')}<div class="mt-8"><b style="color:var(--ink)">${tx('Drop an Excel or CSV file here', 'Kéo thả tệp Excel hoặc CSV vào đây')}</b></div><div class="small">${tx('or click to use the sample file', 'hoặc nhấp để dùng tệp mẫu')} ${file.name}</div></button>`}
          <div class="row mt-12"><button class="btn sm ghost" data-a="impTemplate">${I('download', 'sm')}${tx(`Download the ${L(tb.label)} template`, `Tải mẫu ${L(tb.label)}`)}</button><span class="tiny muted">${tx('Headers in Vietnamese, linked records by code', 'Tiêu đề tiếng Việt, liên kết theo mã')}</span></div></div></div>
        <div class="card"><div class="card-h"><h3>${tx(`2. How should rows find an existing ${lbl}?`, `2. Dòng dữ liệu tìm ${lbl} đã có bằng cách nào?`)}</h3></div><div class="card-b col gap-8">
          ${choice(imp.key === 'code', tx(`By ${L(F(tb, kf).l).toLowerCase()} (business key)`, `Theo ${L(F(tb, kf).l).toLowerCase()} (khóa nghiệp vụ)`), tx(`Rows with a known code update that ${lbl}. Rows without a code create a new one.`, `Dòng có mã đã tồn tại sẽ cập nhật ${lbl} đó. Dòng không có mã sẽ tạo mới.`), 'impKey', 'code')}
          ${hasOid ? choice(imp.key === 'oid', tx('By DMS outlet ID (source OID)', 'Theo mã DMS (OID nguồn)'), tx('Use when the file comes straight from DMS. The ID is stored as the outlet’s DMS identifier.', 'Dùng khi tệp xuất trực tiếp từ DMS. Mã được lưu làm định danh DMS của điểm bán.'), 'impKey', 'oid')
            : `<div class="help">${I('info', 'xs')} ${tx(`${L(tb.plural)} are reference data kept in ODS, so the business key is the only way to match.`, `${L(tb.plural)} là dữ liệu tham chiếu lưu trên ODS nên chỉ so khớp theo khóa nghiệp vụ.`)}</div>`}
          <div class="help">${I('lock', 'xs')} ${tx('The internal ODS identifier (UOID) is never used for matching and never appears in files.', 'Định danh nội bộ ODS (UOID) không bao giờ được dùng để so khớp và không xuất hiện trong tệp.')}</div></div></div></div>`;
      foot = `<span class="sp"></span><button class="btn primary" data-a="impStep" data-v="2" ${imp.file ? '' : 'disabled'}>${t('Next')}${I('arrow', 'sm')}</button>`;
    } else if (imp.step === 2) {
      const fopts = tb.fields.filter(f => f.k !== tb.stateField && f.k !== 'scale').flatMap(f => f.type === 'i18n' ? [[f.k + '.vi', L(f.l) + ' (VI)'], [f.k + '.en', L(f.l) + ' (EN)']] : [[f.k, L(f.l)]]);
      const opts = [['', tx('— Do not import —', '— Không nhập —')]].concat(hasOid ? [['@oid', tx('DMS outlet ID (source OID)', 'Mã DMS (OID nguồn)')]] : [], fopts);
      const sample = j => { const x = file.rows.map(r => r[j]).find(x => x !== '' && x != null); return x ?? ''; };
      body = `<div class="card"><div class="card-h"><h3>${tx(`Match file columns to ${lbl} fields`, `Ghép cột trong tệp với trường ${lbl}`)}</h3><span class="tag">${imp.map.filter(Boolean).length} / ${file.headers.length} ${tx('mapped', 'đã ghép')}</span><span class="sp"></span><span class="small muted">${tx('Recognised automatically from the Vietnamese and English labels', 'Tự nhận diện theo nhãn tiếng Việt và tiếng Anh')}</span></div>
        <div class="card-b flush"><table class="t"><thead><tr><th>${tx('Column in file', 'Cột trong tệp')}</th><th>${tx('Sample', 'Ví dụ')}</th><th style="width:40px"></th><th>${tx('Field', 'Trường')}</th></tr></thead><tbody>
        ${file.headers.map((h, j) => `<tr><td class="strong">${esc(h)}</td><td class="small muted">${esc(sample(j))}</td><td class="faint">${I('arrow', 'sm')}</td><td><select class="sel sm" style="width:260px" data-c="impMap" data-n="${j}">${opts.map(([k, l]) => `<option value="${k}" ${imp.map[j] === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>${imp.map[j] === keyCol ? ` <span class="tag">${I('key', 'xs')} ${tx('match key', 'khóa so khớp')}</span>` : ''}</td></tr>`).join('')}</tbody></table></div></div>
        ${!imp.map.includes(keyCol) ? `<div class="banner err mt-12">${I('alert')}<div class="grow"><b>${tx('The match key column is not mapped', 'Chưa ghép cột khóa so khớp')}</b>${tx(`Every row would be created as a new ${lbl}.`, `Mọi dòng sẽ được tạo thành ${lbl} mới.`)}</div></div>` : ''}`;
      foot = `<button class="btn" data-a="impStep" data-v="1">${I('chev', 'sm')}${t('Back')}</button><span class="sp"></span><button class="btn primary" data-a="impStep" data-v="3">${tx('Check rows', 'Kiểm tra dữ liệu')}${I('arrow', 'sm')}</button>`;
    } else if (imp.step === 3) {
      const rows = analyse(imp, tb), cnt = k => rows.filter(r => r.result === k).length, nw = rows.filter(r => r.warn && r.result !== 'rejected').length;
      const shown = rows.filter(r => imp.show === 'all' || (imp.show === 'warn' ? r.warn && r.result !== 'rejected' : r.result === imp.show));
      const chip = (k, l, n, cls) => `<button class="chipf ${imp.show === k ? 'on' : ''}" data-a="impShow" data-v="${k}">${cls ? `<span class="pill ${cls} nodot" style="height:18px">${n}</span>` : n} ${esc(l)}</button>`;
      body = `<div class="grid-4 mb-12">
          <div class="card" style="padding:12px 16px"><div class="stat"><span>${tx('New records', 'Bản ghi mới')}</span><b style="color:var(--published)">${cnt('new')}</b></div></div>
          <div class="card" style="padding:12px 16px"><div class="stat"><span>${tx('Updates', 'Cập nhật')}</span><b style="color:var(--validated)">${cnt('update')}</b></div></div>
          <div class="card" style="padding:12px 16px"><div class="stat"><span>${tx('With warnings (still imported)', 'Có cảnh báo (vẫn nhập)')}</span><b style="color:var(--warning)">${nw}</b></div></div>
          <div class="card" style="padding:12px 16px"><div class="stat"><span>${tx('Rejected (blocking)', 'Bị loại (lỗi chặn)')}</span><b style="color:var(--blocking)">${cnt('rejected')}</b></div></div></div>
        <div class="row mb-12 wrap">${chip('all', tx('All rows', 'Tất cả'), rows.length)}${chip('new', tx('New', 'Mới'), cnt('new'), 'published')}${chip('update', tx('Updates', 'Cập nhật'), cnt('update'), 'validated')}${chip('same', tx('No change', 'Không đổi'), cnt('same'), 'neutral')}${chip('warn', tx('Warnings', 'Cảnh báo'), nw, 'pending')}${chip('rejected', tx('Rejected', 'Bị loại'), cnt('rejected'), 'rejected')}
          <span class="grow"></span><span class="small muted">${tx('Only blocking errors reject a row. Warnings are imported and shown to the approver.', 'Chỉ lỗi chặn mới loại dòng. Cảnh báo vẫn được nhập và hiển thị cho người duyệt.')}</span></div>
        <div class="card"><div class="card-b flush"><table class="t"><thead><tr><th style="width:56px">${tx('Row', 'Dòng')}</th><th>${esc(L(tb.label))}</th><th style="width:110px">${tx('Result', 'Kết quả')}</th><th>${t('Changes')}</th><th>${tx('Checks', 'Kiểm tra')}</th></tr></thead><tbody>
        ${shown.map(r => `<tr><td class="mono small muted">${r.i}</td><td><b>${esc(nameOf(tb, r))}</b><div class="tiny muted mono">${esc(r.ex ? r.ex[kf] : r.v[kf] || tx('new code on approval', 'cấp mã khi duyệt'))}${r.oid ? ' · ' + esc(r.oid) : ''}</div></td>
          <td><span class="pill ${RES[r.result][0]}">${esc(L(RES[r.result][1]))}</span><div class="mt-8"><span class="op ${r.op}">${r.op}</span></div></td>
          <td class="small">${r.op === 'U' ? (r.changes.flatMap(k => diffLines(tb, k, r.ex[k], r.v[k])).map(([l, x, y]) => `<div><span class="muted">${esc(l)}:</span> <s class="faint">${esc(x || '—')}</s> → <b>${esc(y || '—')}</b></div>`).join('') || `<span class="muted">${tx('Identical to ODS', 'Giống dữ liệu ODS')}</span>`) : `<span class="muted">${r.changes.length} ${tx('fields', 'trường')}</span>`}</td>
          <td class="small">${r.msgs.map(m => `<div class="row gap-4" style="align-items:flex-start;margin-bottom:3px">${A.sev(m.sev)}<span><span class="mono tiny muted">${m.id}</span> ${esc(m.txt)}</span></div>`).join('') || `<span style="color:var(--published)">${I('check', 'xs')} ${t('Passed')}</span>`}</td></tr>`).join('') || `<tr><td colspan="5"><div class="empty-state small">${tx('No rows in this group', 'Không có dòng nào')}</div></td></tr>`}</tbody></table></div></div>`;
      const n = cnt('new') + cnt('update');
      foot = `<button class="btn" data-a="impStep" data-v="2">${I('chev', 'sm')}${t('Back')}</button><button class="btn ghost" data-a="impReport">${I('download', 'sm')}${tx('Download row report', 'Tải báo cáo theo dòng')}</button><span class="sp"></span><span class="small muted">${cnt('rejected')} ${tx('rejected row(s) will be skipped', 'dòng bị loại sẽ được bỏ qua')}</span><button class="btn primary" data-a="impSubmit" ${n ? '' : 'disabled'}>${I('send', 'sm')}${tx('Submit', 'Gửi duyệt')} ${n} ${tx('row(s) for approval', 'dòng')}</button>`;
    } else {
      body = `<div class="card"><div class="card-b" style="padding:40px;text-align:center"><div class="empty-state" style="padding:0"><div class="ic" style="background:var(--published-bg);color:var(--published)">${I('check', 'lg')}</div></div>
        <h2 style="margin:6px 0">${tx('Import sent for approval', 'Đã gửi dữ liệu nhập để phê duyệt')} · ${imp.ch}</h2><div class="muted">${esc(imp.summary)}</div>
        <div class="mt-16" style="max-width:520px;margin:16px auto 0">${A.stepper(3, tx('Awaiting approver', 'Chờ người duyệt'))}</div>
        <div class="row mt-24" style="justify-content:center"><button class="btn" data-a="impReset">${tx('Import another file', 'Nhập tệp khác')}</button><button class="btn primary" data-a="global" data-v="inbox" data-f="mine">${I('send', 'sm')}${t('My requests')}</button></div></div></div>`;
    }
    return wizSteps(steps, imp.step) + body + (foot ? `<div class="card mt-12"><div class="modal-f" style="border-radius:var(--r-lg);border-top:0">${foot}</div></div>` : '');
  };
  act.impFile = v => { S.imp.file = v === '1'; };
  act.impKey = v => { S.imp.key = v; };
  act.impStep = v => { S.imp.step = +v; };
  act.impShow = v => { S.imp.show = v; };
  act.impReset = () => { S.imp = null; };
  chg.impMap = (v, el) => { S.imp.map[+el.dataset.n] = v; };
  act.impTemplate = () => { const f = fileOf(T(S.table)); download(f.template, [f.headers]); return false; };
  act.impReport = () => { const tb = T(S.table), rows = analyse(S.imp, tb); download('bao_cao_nhap.csv', [[tx('Row', 'Dòng'), L(tb.label), tx('Result', 'Kết quả'), tx('Checks', 'Kiểm tra')]].concat(rows.map(r => [r.i, nameOf(tb, r), L(RES[r.result][1]), r.msgs.map(m => `${m.id} ${m.txt}`).join(' | ')]))); return false; };
  act.impSubmit = () => {
    const tb = T(S.table), file = fileOf(tb), kf = tb.keyField, imp = S.imp, all = analyse(imp, tb), ch = A.nextCh();
    const rows = all.filter(r => r.result === 'new' || r.result === 'update');
    const nNew = rows.filter(r => r.result === 'new').length, nUp = rows.length - nNew, nW = rows.filter(r => r.warn).length, nRej = all.filter(r => r.result === 'rejected').length;
    const summary = E(`${nUp} updates · ${nNew} new · ${nW} rows with warnings · ${nRej} rejected`, `${nUp} cập nhật · ${nNew} mới · ${nW} dòng có cảnh báo · ${nRej} dòng bị loại`);
    rows.filter(r => r.ex).forEach(r => { const pv = {}; r.changes.forEach(k => { pv[k] = r.v[k]; }); r.ex._pending = { ch, v: pv, prev: r.ex._status }; r.ex._status = 'validated'; });
    /* new rows travel as data on the change item (not a callback), so they survive a page reload */
    const newRows = rows.filter(r => !r.ex).map(r => A.clone(Object.assign(newDefaults(tb), r.v)));
    D.INBOX.unshift({ id: ch, kind: 'import', table: tb.id, by: S.user, at: A.stamp(), title: E(`Import ${file.name}`, `Nhập tệp ${file.name}`), summary, val: { b: 0, w: nW }, status: 'awaiting', newRows,
      changes: rows.slice(0, 6).map(r => [r.op === 'C' ? tx('New', 'Mới') : r.ex[kf], r.op === 'C' ? '—' : r.changes.map(k => A.plain(tb, F(tb, k), r.ex[k])).join(', '), r.op === 'C' ? nameOf(tb, r) : r.changes.map(k => A.plain(tb, F(tb, k), r.v[k])).join(', ')]) });
    imp.step = 4; imp.ch = ch; imp.summary = L(summary);
  };
  /* called on approval: create the new rows of an import, each with its first Living Data version */
  A.applyImport = x => {
    const tb = T(x.table), kf = tb.keyField; let n = Math.max(0, ...R(tb.id).map(r => +String(r[kf]).replace(/\D/g, '') || 0));
    (x.newRows || []).forEach((v, i) => {
      const o = Object.assign({ _id: x.id.toLowerCase() + '-' + (i + 1), _uoid: '', _oids: [], _status: 'published', _by: A.userName(x.by), _at: A.stamp() }, A.clone(v));
      if (!o[kf] || o[kf] === '(auto)') { n++; o[kf] = 'OUT-' + String(n).padStart(4, '0'); }
      R(tb.id).push(o); A.pushHist && A.pushHist(tb.id, o, x.id);
    });
  };

  /* ============================== DG-04 EXPORT ============================== */
  const csvCell = v => { const s = String(v ?? ''); return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const download = (name, rows) => {
    const blob = new Blob(['﻿' + rows.map(r => r.map(csvCell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    A.toast(`${tx('Downloaded', 'Đã tải')} ${name}`); A.render && A.render();
  };
  const expData = (tb, ex) => {
    const cs = A.colState(tb.id), cols = cs.order.filter(k => !cs.hidden.includes(k) && !k.startsWith('@') && (k !== '_status' || ex.status));
    const rows = ex.scope === 'filtered' ? A.visibleRows(tb.id) : R(tb.id);
    const lbl = (k, l) => k === '_status' ? (l === 'vi' ? 'Tình trạng' : 'Status') : F(tb, k).l[l];
    const hdr = cols.map(k => lbl(k, ex.hdr === 'vi' ? 'vi' : 'en'));
    if (ex.oid) hdr.push(ex.hdr === 'vi' ? 'Mã hệ thống nguồn (OID)' : 'Source system ID (OID)');
    const val = (r, k) => {
      if (k === '_status') return L(D.STATUS[r._status] || {});
      const f = F(tb, k), v = r[k];
      if (f.type === 'fk') { const x = A.fkTarget(f.ref, v); if (!x) return v; const rt = T(f.ref); const nm = L(x[rt.titleField]), cd = x[rt.keyField]; return ex.fk === 'code' ? cd : ex.fk === 'label' ? nm : `${nm} (${cd})`; }
      return A.plain(tb, f, v);
    };
    const body = rows.map(r => cols.map(k => val(r, k)).concat(ex.oid ? [(r._oids || []).map(o => `${o.sys}:${o.oid}`).join(' ')] : []));
    return { hdr, body, cols, n: rows.length };
  };
  A.views.export = tb => {
    const ex = S.ex = S.ex || { scope: 'all', fmt: 'csv', hdr: S.lang, fk: 'both', status: true, oid: false };
    const d = expData(tb, ex), filtered = A.visibleRows(tb.id).length;
    const opt = (k, v, l) => `<button class="${ex[k] === v ? 'on' : ''}" data-a="exSet" data-k="${k}" data-v="${v}">${esc(l)}</button>`;
    return `<div class="split" style="grid-template-columns:360px 1fr"><div class="card"><div class="card-h"><h3>${tx('Export options', 'Tùy chọn xuất')}</h3></div><div class="card-b col gap-16">
        <div class="fld"><label>${t('Rows')}</label><div class="col gap-8">${choice(ex.scope === 'all', `${tx('All records', 'Tất cả bản ghi')} · ${R(tb.id).length}`, tx('Everything in the current data space', 'Toàn bộ trong không gian dữ liệu hiện tại'), 'exScope', 'all')}${choice(ex.scope === 'filtered', `${tx('Current search and filters', 'Theo tìm kiếm và bộ lọc hiện tại')} · ${filtered}`, tx('Same rows as in the Records grid', 'Giống các dòng trong lưới Bản ghi'), 'exScope', 'filtered')}</div></div>
        <div class="fld"><label>${t('Format')}</label><div class="seg">${opt('fmt', 'csv', 'CSV (UTF-8)')}${opt('fmt', 'xlsx', 'Excel .xlsx')}</div></div>
        <div class="fld"><label>${t('Language of headers')}</label><div class="seg">${opt('hdr', 'vi', 'Tiếng Việt')}${opt('hdr', 'en', 'English')}</div></div>
        <div class="fld"><label>${t('Linked records shown as')}</label><div class="seg">${opt('fk', 'label', t('Label'))}${opt('fk', 'code', t('Code'))}${opt('fk', 'both', t('Both'))}</div><div class="help">${tx('Use “Code” if you plan to re-import the file.', 'Chọn “Mã” nếu định nhập lại tệp.')}</div></div>
        <label class="chk"><input type="checkbox" data-c="exChk" data-k="status" ${ex.status ? 'checked' : ''}>${tx('Include the lifecycle status column', 'Gồm cột tình trạng vòng đời')}</label>
        ${A.can('tech') ? `<label class="chk"><input type="checkbox" data-c="exChk" data-k="oid" ${ex.oid ? 'checked' : ''}>${tx('Include source system IDs (OID)', 'Gồm mã hệ thống nguồn (OID)')} <span class="tag">${t('Admin only')}</span></label>` : ''}
        <div class="help">${I('columns', 'xs')} ${tx('Columns follow your grid layout', 'Cột theo bố cục lưới của bạn')} (${d.cols.length}). <button class="btn link small" data-a="view" data-v="records">${t('Columns')} →</button><br>${I('lock', 'xs')} ${tx('The internal ODS identifier (UOID) is never exported.', 'Định danh nội bộ ODS (UOID) không bao giờ được xuất.')}</div>
      </div><div class="modal-f" style="border-radius:0 0 var(--r-lg) var(--r-lg)"><span class="sp"></span><button class="btn primary" data-a="exGo">${I('download', 'sm')}${t('Download')} ${d.n} ${t('records')}</button></div></div>
      <div class="card" style="min-width:0"><div class="card-h"><h3>${t('Preview')}</h3><span class="small muted">${tx('first 6 rows', '6 dòng đầu')}</span><span class="sp"></span><span class="mono small muted">${esc(fileName(tb, ex))}</span></div><div class="card-b flush" style="overflow:auto"><table class="t"><thead><tr>${d.hdr.map(h => `<th class="nowrap">${esc(h)}</th>`).join('')}</tr></thead><tbody>${d.body.slice(0, 6).map(r => `<tr>${r.map(c => `<td class="nowrap small">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div></div>`;
  };
  const fileName = (tb, ex) => `${tb.id}_${S.space}_2026-12-03.${ex.fmt === 'xlsx' ? 'xlsx' : 'csv'}`;
  act.exSet = (v, el) => { S.ex[el.dataset.k] = v; };
  act.exScope = v => { S.ex.scope = v; };
  chg.exChk = (v, el) => { S.ex[el.dataset.k] = el.checked; };
  act.exGo = () => { const tb = T(S.table), d = expData(tb, S.ex); download(fileName(tb, S.ex).replace('.xlsx', '.csv'), [d.hdr].concat(d.body)); if (S.ex.fmt === 'xlsx') A.toast(tx('Prototype saves .xlsx as CSV.', 'Bản mẫu lưu .xlsx dưới dạng CSV.'), 'info'); return false; };

  /* ============================== DG-07 APPROVALS ============================== */
  const KIND = { update: E('Update', 'Cập nhật'), create: E('Create', 'Tạo mới'), delete: E('Delete', 'Xóa'), import: E('Import', 'Nhập'), config: E('Configuration', 'Cấu hình'), merge: E('Merge', 'Hợp nhất'), unmerge: E('Undo merge', 'Hoàn tác'), dqfix: E('Quality fix', 'Sửa lỗi CL') };
  const ST = { awaiting: ['validated', E('Awaiting approval', 'Chờ duyệt')], approved: ['published', E('Approved & published', 'Đã duyệt & xuất bản')], rejected: ['rejected', E('Rejected', 'Bị từ chối')], clarify: ['pending', E('Needs clarification', 'Cần làm rõ')] };
  const isDec = x => x.status === 'approved' || x.status === 'rejected';
  const listFor = () => {
    const f = S.inboxF || 'awaiting';
    return D.INBOX.filter(x => f === 'mine' ? x.by === S.user : f === 'decided' ? isDec(x) : !isDec(x));
  };
  A.gviews.inbox = () => {
    if (!A.can('review') && S.inboxF !== 'mine') S.inboxF = 'mine';
    const f = S.inboxF || 'awaiting', list = listFor();
    const it = list.find(x => x.id === S.inboxSel) || list[0];
    const cnt = k => D.INBOX.filter(x => k === 'mine' ? x.by === S.user : k === 'decided' ? isDec(x) : !isDec(x)).length;
    const tabs = (!A.can('review') ? [['mine', t('My requests')]] : [['awaiting', tx('To review', 'Cần duyệt')], ['mine', t('My requests')], ['decided', tx('Decided', 'Đã quyết định')]])
      .map(([k, l]) => `<button class="${f === k ? 'on' : ''}" data-a="inboxF" data-v="${k}">${esc(l)} <span class="faint">${cnt(k)}</span></button>`).join('');
    const items = list.map(x => { const own = x.by === S.user;
      return `<button class="inbox-item ${it && x.id === it.id ? 'on' : ''}" data-a="inboxSel" data-v="${x.id}"><div class="top"><span class="kindtag">${esc(L(KIND[x.kind]))}</span><span class="mono tiny muted">${x.id}</span><span class="grow"></span>${x.status === 'awaiting' ? (x.val.b ? A.sev('blocking') : x.val.w ? `<span class="sev warning">${x.val.w}</span>` : '') : `<span class="pill ${ST[x.status][0]} nodot" style="height:18px">${esc(L(ST[x.status][1]))}</span>`}</div>
        <div class="ttl">${esc(L(x.title))}</div><div class="meta">${esc(L(T(x.table).label))}${x.rec && rec(x.table, x.rec) ? ` · <span class="mono">${esc(rec(x.table, x.rec)[T(x.table).keyField])}</span>` : ''} · ${own && f !== 'mine' ? `<b>${tx('you', 'bạn')}</b>` : esc(A.userName(x.by))} · ${esc(x.at.slice(5))}</div></button>`; }).join('');
    return `<div class="col" style="height:100%;min-height:0"><div class="row" style="padding:14px 20px;border-bottom:1px solid var(--line);background:var(--surface)"><h2 style="margin:0;font-size:17px">${f === 'mine' ? t('My requests') : t('Approvals')}</h2><div class="seg" style="width:auto;margin-left:12px">${tabs}</div><span class="grow"></span><span class="small muted">${I('shield', 'xs')} ${tx('Four-eyes rule: nobody approves their own change', 'Nguyên tắc bốn mắt: không ai tự duyệt thay đổi của mình')}</span></div>
      <div class="inbox"><div class="inbox-list">${items || `<div class="empty-state">${I('inbox', 'lg')}<div class="mt-8">${f === 'awaiting' ? tx('Nothing waiting for you. Nice.', 'Không có gì cần duyệt.') : t('Nothing selected')}</div></div>`}</div>
      <div class="inbox-d">${it ? detail(it) : `<div class="empty-state">${t('Nothing selected')}</div>`}</div></div></div>`;
  };
  act.inboxF = v => { S.inboxF = v; S.inboxSel = null; };
  act.inboxSel = v => { S.inboxSel = v; S.rejNote = ''; S.rejOpen = false; S.ansNote = ''; };

  const detail = x => {
    const tb = T(x.table), r = x.rec ? rec(x.table, x.rec) : null, own = x.by === S.user, canDecide = x.status === 'awaiting' && A.can('review') && !own;
    const diffRows = (x.changes || []).map(c => { const f = F(tb, c[0]); return `<div class="fl">${esc(f ? L(f.l) : c[0])}</div><div class="old">${esc(c[1] || '—')}</div><div class="new">${esc(c[2] || '—')}</div>`; }).join('');
    let content = '';
    if (x.kind === 'create' && r) {
      content = `<div class="diff"><div class="hd">${t('Field')}</div><div class="hd">${tx('Before', 'Trước')}</div><div class="hd">${tx('After', 'Sau')}</div>${tb.fields.filter(f => r[f.k] !== '' && r[f.k] != null).map(f => `<div class="fl">${esc(L(f.l))}</div><div class="same">—</div><div class="new">${esc(A.plain(tb, f, r[f.k]))}</div>`).join('')}</div>`;
    } else if (x.kind === 'delete' && r) {
      content = `<div class="banner err">${I('trash')}<div class="grow"><b>${tx('This record will be removed from', 'Bản ghi sẽ bị xóa khỏi')} ${esc(A.ctxName())}</b>${esc(A.titleTxt(x.table, r))} · <span class="mono">${esc(r[tb.keyField])}</span>. ${tx('Its history is kept for audit.', 'Lịch sử được giữ lại để kiểm toán.')}</div></div>`;
    } else if (x.kind === 'import') {
      content = `<div class="banner info mb-12">${I('upload')}<div class="grow"><b>${esc(L(x.summary))}</b>${tx('Rejected rows were not included. Warnings are listed per row.', 'Các dòng bị loại không được đưa vào. Cảnh báo được liệt kê theo dòng.')}</div></div>${diffRows ? `<div class="diff"><div class="hd">${tx('Outlet', 'Điểm bán')}</div><div class="hd">${tx('Before', 'Trước')}</div><div class="hd">${tx('After', 'Sau')}</div>${diffRows}</div><div class="tiny muted mt-8">${tx('First rows shown', 'Hiển thị các dòng đầu')}</div>` : ''}`;
    } else if (x.kind === 'merge') {
      const lo = rec('outlet', x.loser);
      content = `<div class="grid-2 mb-12"><div class="tcard"><div class="k">${t('Survivor')}</div><b>${esc(r ? r.name : '')}</b><span class="mono small muted">${esc(r ? r.code : '')}</span></div><div class="tcard"><div class="k">${tx('Retired → alias', 'Ngừng dùng → bí danh')}</div><b>${esc(lo ? lo.name : '')}</b><span class="mono small muted">${esc(lo ? lo.code : '')}</span></div></div>
        <div class="small mb-8">${tx('Match score', 'Điểm so khớp')} <span class="score ${A.scoreCls(x.score)}">${A.pct(x.score)}</span></div>${diffRows ? `<div class="diff"><div class="hd">${tx('Survivor field', 'Trường bản giữ lại')}</div><div class="hd">${tx('Before', 'Trước')}</div><div class="hd">${tx('After merge', 'Sau hợp nhất')}</div>${diffRows}</div>` : `<div class="small muted">${tx('Survivor keeps all its own values.', 'Bản giữ lại giữ nguyên toàn bộ giá trị.')}</div>`}`;
    } else if (x.kind === 'unmerge') {
      const mg = D.MERGES.find(m => m.id === x.merge);
      content = `<div class="banner warn">${I('undo')}<div class="grow"><b>${t('Undo merge')} ${x.merge}</b>${tx('Restores', 'Khôi phục')} ${esc(mg.merged.code)} ${esc(mg.merged.name)} ${tx('and moves back', 'và chuyển lại')} ${mg.relinked} ${tx('linked record(s)', 'bản ghi liên kết')}.</div></div>`;
    } else if (diffRows) {
      content = `<div class="diff"><div class="hd">${t('Field')}</div><div class="hd">${tx('Before', 'Trước')}</div><div class="hd">${tx('After', 'Sau')}</div>${diffRows}</div>`;
    }
    const valBanner = x.val.b ? `<div class="banner err mt-12">${I('block')}<div class="grow"><b>${x.val.b} ${tx('blocking issue(s)', 'lỗi chặn')}</b></div></div>`
      : x.val.w ? `<div class="banner warn mt-12">${I('alert')}<div class="grow"><b>${x.val.w} ${tx('warning(s) — review before approving', 'cảnh báo — xem kỹ trước khi duyệt')}</b>${tx('Warnings do not block publication.', 'Cảnh báo không chặn việc xuất bản.')}</div></div>`
      : `<div class="banner ok mt-12">${I('check')}<div class="grow"><b>${tx('Rules on the changed fields pass', 'Các trường thay đổi đạt mọi quy tắc')}</b></div></div>`;
    const recLink = r ? `<button class="btn sm" data-a="goto" data-t="${x.table}" data-v="${r._id}">${I('eye', 'sm')}${tx('Open record', 'Mở bản ghi')}</button>` : '';
    const decided = isDec(x) ? `<div class="banner ${x.status === 'approved' ? 'ok' : 'err'} mt-16">${I(x.status === 'approved' ? 'check' : 'x')}<div class="grow"><b>${esc(L(ST[x.status][1]))} · ${esc(x.decidedBy || '')} · ${esc(x.decidedAt || '')}</b>${x.note ? esc(L(x.note)) : x.status === 'approved' ? `${t('Published to')} ${esc(A.ctxName())}` : ''}</div></div>
      ${x.status === 'rejected' && x.by === S.user && r && A.canWrite(tb) ? `<div class="row mt-12"><button class="btn primary" data-a="reopen" data-v="${x.id}">${I('edit', 'sm')}${tx('Edit and resubmit', 'Sửa và gửi lại')}</button></div>` : ''}` : '';
    const clar = x.status !== 'clarify' ? '' : `<div class="banner info mt-16">${I('note')}<div class="grow"><b>${tx('Approver asked for clarification', 'Người duyệt yêu cầu làm rõ')} · ${esc((A.lastAskEv(x) || {}).who || '')}</b>${esc(L(A.lastAsk(x)))}</div></div>`
      + (own ? `<div class="card mt-12"><div class="card-b"><div class="fld"><label for="ansNote">${tx('Your answer', 'Câu trả lời của bạn')}</label><textarea id="ansNote" class="inp" rows="3" style="width:100%;height:auto;padding:8px" data-i="ansNote">${esc(S.ansNote || '')}</textarea></div>
          <div class="row mt-12"><button class="btn" data-a="withdraw" data-v="${x.id}">${I('undo', 'sm')}${tx('Withdraw', 'Rút lại')}</button><span class="grow"></span><button class="btn primary" id="btnAnswer" data-a="answer" data-v="${x.id}" ${(S.ansNote || '').trim().length >= 5 ? '' : 'disabled'}>${I('send', 'sm')}${tx('Answer and resubmit', 'Trả lời và gửi lại')}</button></div></div></div>`
        : `<div class="small muted mt-12">${I('clock', 'xs')} ${tx('Waiting for the requester to answer. The change stays locked meanwhile.', 'Đang chờ người đề nghị trả lời. Thay đổi vẫn bị khóa.')}</div>`);
    const ask = S.rejOpen === 'clarify';
    const actions = x.status !== 'awaiting' ? '' : own ? `<div class="banner neutral mt-16">${I('shield')}<div class="grow"><b>${t('You cannot approve your own change (four-eyes rule).')}</b>${tx('Another approver or administrator will decide. You can withdraw it while it waits.', 'Người duyệt hoặc quản trị khác sẽ quyết định. Bạn có thể rút lại khi đang chờ.')}</div><button class="btn sm" data-a="withdraw" data-v="${x.id}">${I('undo', 'sm')}${tx('Withdraw', 'Rút lại')}</button></div>`
      : !canDecide ? '' : `<div class="card mt-16"><div class="card-b">${S.rejOpen ? `<div class="fld"><label for="rejNote">${ask ? tx('What do you need to know? The requester answers before you decide.', 'Bạn cần làm rõ điều gì? Người đề nghị sẽ trả lời trước khi bạn quyết định.') : tx('Why are you rejecting? The requester sees this.', 'Lý do từ chối? Người đề nghị sẽ thấy.')}</label><textarea id="rejNote" class="inp" rows="3" style="width:100%;height:auto;padding:8px" data-i="rejNote">${esc(S.rejNote || '')}</textarea></div>
          <div class="row mt-12"><button class="btn" data-a="rejCancel">${t('Cancel')}</button><span class="grow"></span>${ask ? `<button class="btn primary" id="btnRej" data-a="clarify" data-v="${x.id}" ${(S.rejNote || '').trim().length >= 5 ? '' : 'disabled'}>${I('send', 'sm')}${tx('Send question', 'Gửi câu hỏi')}</button>` : `<button class="btn danger" id="btnRej" data-a="reject" data-v="${x.id}" ${(S.rejNote || '').trim().length >= 5 ? '' : 'disabled'}>${I('x', 'sm')}${t('Reject')}</button>`}</div>`
          : `<div class="row"><span class="small muted grow">${tx('Approving publishes the change to', 'Phê duyệt sẽ xuất bản thay đổi vào')} <b>${esc(A.ctxName())}</b></span><button class="btn" data-a="rejOpen" data-v="clarify">${I('note', 'sm')}${tx('Ask for clarification', 'Yêu cầu làm rõ')}</button><button class="btn" data-a="rejOpen" data-v="reject">${I('x', 'sm')}${t('Reject')}</button><button class="btn ok" data-a="approve" data-v="${x.id}" ${x.val.b ? 'disabled' : ''}>${I('check', 'sm')}${t('Approve & publish')}</button></div>`}</div></div>`;
    return `<div class="row" style="align-items:flex-start"><div class="grow"><div class="row"><span class="kindtag">${esc(L(KIND[x.kind]))}</span><span class="mono small muted">${x.id}</span><span class="pill ${ST[x.status][0]}">${esc(L(ST[x.status][1]))}</span></div>
        <h2 style="margin:8px 0 2px;font-size:18px">${esc(L(x.title))}</h2><div class="small muted">${esc(L(tb.label))}${r ? ` · ${esc(A.titleTxt(x.table, r))}` : ''} · ${tx('requested by', 'đề nghị bởi')} <b>${esc(A.userName(x.by))}</b> · ${esc(x.at)}</div></div>${recLink}</div>
      <div class="mt-16" style="max-width:560px">${A.stepper(isDec(x) ? 4 : 3, x.status === 'awaiting' ? tx('Awaiting approver', 'Chờ người duyệt') : x.status === 'clarify' ? tx('Waiting for requester', 'Chờ người đề nghị') : '')}</div>
      ${x.reason ? `<div class="banner neutral mt-16">${I('note')}<div class="grow"><b>${t('Reason')}</b>${esc(L(x.reason))}</div></div>` : ''}
      ${x.dup ? `<div class="banner warn mt-12">${I('copy')}<div class="grow"><b>${t('Possible duplicates')}</b>${esc(L(x.dup))}</div></div>` : ''}
      <h3 class="small strong mt-16 mb-8" style="text-transform:uppercase;letter-spacing:.05em;color:var(--ink-3)">${t('Changes')}</h3>${content || `<div class="small muted">—</div>`}
      ${valBanner}${decided}${clar}${actions}${evHist(x)}`;
  };
  A.lastAskEv = x => (x.events || []).filter(e => e.kind === 'ask').slice(-1)[0];
  A.lastAsk = x => { const e = A.lastAskEv(x); return e ? e.note : E('', ''); };
  const evList = x => {
    /* earlier attempts on the same record that were sent back (rejection cycles) */
    const prior = x.rec ? D.INBOX.filter(p => p !== x && p.rec === x.rec && p.table === x.table && p.status === 'rejected' && (p.decidedAt || '') <= (x.at || ''))
      .sort((a, b) => (a.decidedAt || '').localeCompare(b.decidedAt || ''))
      .map(p => ({ at: p.decidedAt, who: p.decidedBy, ic: 'x', what: E(`Earlier attempt ${p.id} rejected`, `Lần gửi trước ${p.id} bị từ chối`), note: p.note })) : [];
    const ev = prior.concat([{ at: x.at, who: A.userName(x.by), ic: 'send', what: E('Submitted as a draft change', 'Gửi dạng bản nháp thay đổi'), note: x.reason },
      { at: x.at, who: E('System', 'Hệ thống'), ic: 'shield', what: x.val.b ? E(`Validation: ${x.val.b} blocking`, `Kiểm tra: ${x.val.b} lỗi chặn`) : x.val.w ? E(`Validated with ${x.val.w} warning(s)`, `Đã kiểm tra, ${x.val.w} cảnh báo`) : E('Validated, all rules pass', 'Đã kiểm tra, đạt mọi quy tắc') }])
      .concat((x.events || []).map(e => Object.assign({ ic: e.kind === 'ask' ? 'note' : 'send' }, e)));
    if (isDec(x)) ev.push({ at: x.decidedAt, who: x.decidedBy, ic: x.status === 'approved' ? 'check' : 'x', what: x.status === 'approved' ? E('Approved & published', 'Đã duyệt & xuất bản') : E('Rejected', 'Bị từ chối'), note: x.note });
    return ev;
  };
  const evHist = x => { const ev = evList(x), s2 = v => typeof v === 'string' ? v : L(v);
    return `<div class="evh mt-16"><button class="evh-h" data-a="evTog">${I('clock', 'xs')} ${tx('Event history', 'Lịch sử sự kiện')} <span class="faint">${ev.length}</span>${I('chev', 'xs ' + (S.evOpen ? 'open' : ''))}</button>${S.evOpen ? `<ol>${ev.map(e => `<li><span class="evi">${I(e.ic, 'xs')}</span><div><b>${esc(s2(e.what))}</b> <span class="muted">· ${esc(s2(e.who))} · ${esc(e.at || '')}</span>${e.note && L(e.note) ? `<div class="small muted">${esc(L(e.note))}</div>` : ''}</div></li>`).join('')}</ol>` : ''}</div>`; };
  act.evTog = () => { S.evOpen = !S.evOpen; };
  inp.rejNote = v => { S.rejNote = v; const b = document.getElementById('btnRej'); if (b) b.disabled = v.trim().length < 5; return false; };
  inp.ansNote = v => { S.ansNote = v; const b = document.getElementById('btnAnswer'); if (b) b.disabled = v.trim().length < 5; return false; };
  act.clarify = v => {
    const x = D.INBOX.find(i => i.id === v); if (x.by === S.user || !A.can('review')) return;
    (x.events = x.events || []).push({ at: A.stamp(), who: A.me().name, kind: 'ask', what: E('Asked for clarification', 'Yêu cầu làm rõ'), note: E(S.rejNote.trim(), S.rejNote.trim()) });
    x.status = 'clarify'; S.rejOpen = false; S.rejNote = '';
    A.toast(`${x.id} · ${tx('Question sent to', 'Đã gửi câu hỏi tới')} ${A.userName(x.by)}`);
  };
  act.answer = v => {
    const x = D.INBOX.find(i => i.id === v), n = (S.ansNote || '').trim();
    (x.events = x.events || []).push({ at: A.stamp(), who: A.me().name, kind: 'answer', what: E('Answered and resubmitted', 'Đã trả lời và gửi lại'), note: E(n, n) });
    x.status = 'awaiting'; S.ansNote = '';
    A.toast(`${x.id} · ${tx('Back with the approver', 'Đã chuyển lại người duyệt')}`);
  };
  act.rejOpen = v => { S.rejOpen = v || 'reject'; S.modal = null; setTimeout(() => { const e = document.getElementById('rejNote'); if (e) e.focus(); }, 0); };
  act.rejCancel = () => { S.rejOpen = false; S.rejNote = ''; };
  const finish = (x, status, note) => { x.status = status; x.decidedBy = A.me().name; x.decidedAt = A.stamp(); if (note) x.note = E(note, note); S.rejOpen = false; S.rejNote = ''; };
  const pendingRecs = x => Object.values(D.records).flatMap(rs => rs.filter(r => r._pending && r._pending.ch === x.id).map(r => [rs, r]));
  act.approve = v => {
    const x = D.INBOX.find(i => i.id === v); if (x.by === S.user || !A.can('review')) return;
    pendingRecs(x).forEach(([rs, r]) => {
      if (r._pending.del) { rs.splice(rs.indexOf(r), 1); return; }
      Object.assign(r, A.clone(r._pending.v)); delete r._pending; r._status = 'published'; r._by = A.userName(x.by); r._at = A.stamp(); A.pushHist && A.pushHist(x.table, r, x.id);
    });
    if (x.kind === 'create') { const r = rec(x.table, x.rec); if (r) { r._status = 'published'; delete r._new; A.pushHist && A.pushHist(x.table, r, x.id); } }
    if (x.kind === 'merge') {
      const sv = rec('outlet', x.rec), lo = rec('outlet', x.loser);
      if (sv && lo) { Object.assign(sv, A.clone(x.vals || {})); sv._oids = (sv._oids || []).concat((lo._oids || []).map(o => Object.assign({}, o, { writer: false }))); A.pushHist && A.pushHist('outlet', sv, x.id);
        const n = R('outlet_change_request').filter(c => c.outlet === lo._id); n.forEach(c => { c.outlet = sv._id; });
        R('outlet').splice(R('outlet').indexOf(lo), 1);
        D.MERGES.unshift({ id: 'M-' + String(8 + D.MERGES.length - 2).padStart(4, '0'), survivor: sv._id, merged: { code: lo.code, name: lo.name, uoid: lo._uoid }, by: A.userName(x.by), approvedBy: A.me().name, at: A.stamp(), relinked: n.length, undone: false }); }
      D.GROUPS.forEach(g => { if (g.ch === x.id) g.status = 'merged'; });
    }
    if (x.kind === 'unmerge') { const mg = D.MERGES.find(m => m.id === x.merge); mg.undone = true; mg.undoing = null; mg.undoneAt = A.stamp(); }
    if (x.kind === 'import' && x.newRows) A.applyImport(x);
    if (x.apply) x.apply();
    if (x.id === 'CH-1039') { D.MATCH.threshold = 0.82; if (!D.MATCH.fields.some(f => f.k === 'ward')) D.MATCH.fields.push({ k: 'ward', method: 'exact', w: 0.1 }); D.MATCH.version = 4; D.MATCH.updatedAt = '2026-12-03'; }
    finish(x, 'approved');
    A.toast(`${x.id} · ${t('Published to')} ${A.ctxName()}`);
    const next = listFor()[0]; S.inboxSel = next ? next.id : null;
  };
  act.reject = v => {
    const x = D.INBOX.find(i => i.id === v);
    pendingRecs(x).forEach(([, r]) => { r._status = r._pending.prev || 'published'; delete r._pending; });
    if (x.kind === 'create') { const r = rec(x.table, x.rec); if (r) r._status = 'rejected'; }
    if (x.kind === 'merge') { const gi = D.GROUPS.findIndex(g => g.ch === x.id); if (gi >= 0) D.GROUPS.splice(gi, 1); }
    if (x.kind === 'unmerge') { const mg = D.MERGES.find(m => m.id === x.merge); mg.undoing = null; }
    finish(x, 'rejected', S.rejNote.trim());
    A.toast(`${x.id} · ${t('Rejected')}`, 'err');
    const next = listFor()[0]; S.inboxSel = next ? next.id : null;
  };
  act.withdraw = v => {
    const i = D.INBOX.findIndex(x => x.id === v), x = D.INBOX[i];
    pendingRecs(x).forEach(([, r]) => { r._status = r._pending.prev || 'published'; delete r._pending; });
    if (x.kind === 'create') { const rs = R(x.table), r = rec(x.table, x.rec); if (r) rs.splice(rs.indexOf(r), 1); }
    if (x.kind === 'merge') { const gi = D.GROUPS.findIndex(g => g.ch === x.id); if (gi >= 0) D.GROUPS.splice(gi, 1); }
    if (x.kind === 'unmerge') { const mg = D.MERGES.find(m => m.id === x.merge); mg.undoing = null; }
    D.INBOX.splice(i, 1); S.inboxSel = null; A.toast(`${v} ${tx('withdrawn', 'đã rút lại')}`);
  };
  act.reopen = v => { const x = D.INBOX.find(i => i.id === v); A.goTable(x.table, 'records'); S.sel = x.rec; A.openEdit('edit', x.rec); };

  /* ============================== DG-03 DATA MOVEMENT ============================== */
  const HOW = { generate: E('Generate', 'Sinh mã'), clean: E('Clean text', 'Làm sạch'), lookup: E('Look up', 'Tra cứu'), phone: E('Normalise phone', 'Chuẩn hóa SĐT'), default: E('Fixed value', 'Giá trị cố định'), copy: E('Copy', 'Sao chép') };
  const CARD = [['1-1', E('one to one', 'một – một'), true], ['1-N', E('split', 'tách'), false], ['N-1', E('combine', 'gộp'), false], ['N-P', E('many to many', 'nhiều – nhiều'), false]];
  A.gviews.movement = () => {
    if (!A.can('move')) return A.denied();
    const m = D.MAPPINGS.find(x => x.id === S.mapSel) || D.MAPPINGS[0], src = T(m.src), tgt = T(m.tgt), runs = D.RUNS.filter(r => r.map === m.id);
    const preview = S.mapPrev && S.mapPrev.id === m.id ? S.mapPrev : null;
    const left = D.MAPPINGS.map(x => `<button class="inbox-item ${x.id === m.id ? 'on' : ''}" data-a="mapSel" data-v="${x.id}"><div class="top"><span class="mono tiny muted">${x.id}</span><span class="grow"></span><span class="pill ${x.status === 'active' ? 'published' : 'neutral'} nodot" style="height:18px">${x.status === 'active' ? t('Active') : t('Draft')}</span></div><div class="ttl">${esc(L(x.name))}</div><div class="meta"><span class="mono">${x.card}</span> · ${tx('last run', 'chạy gần nhất')} ${esc(x.last)}</div></button>`).join('');
    const rows = m.rows.map(rw => { const f = F(tgt, rw.tgt);
      return `<tr><td>${rw.src.length ? rw.src.map(k => `<span class="mono small">${k}</span><div class="tiny muted">${esc(L(F(src, k).l))}</div>`).join('') : '<span class="faint">—</span>'}</td><td><span class="tag">${esc(L(HOW[rw.how]))}</span>${rw.val ? ` <span class="small">“${esc(A.plain(tgt, f, rw.val))}”</span>` : ''}${rw.note ? `<div class="tiny muted mt-8">${esc(L(rw.note))}</div>` : ''}</td><td class="faint">${I('arrow', 'sm')}</td><td class="strong">${esc(L(f.l))}${f.req ? ' <span style="color:var(--blocking)">*</span>' : ''}</td></tr>`; }).join('');
    const right = `<div class="row mb-12" style="align-items:flex-start"><div class="grow"><div class="row"><span class="mono small muted">${m.id}</span><span class="pill ${m.status === 'active' ? 'published' : 'neutral'}">${m.status === 'active' ? t('Active') : t('Draft')}</span></div><h2 style="margin:6px 0 0;font-size:17px">${esc(L(m.name))}</h2></div>
        ${m.status === 'active' ? `<button class="btn" data-a="mapPreview" data-v="${m.id}">${I('eye', 'sm')}${t('Preview')}</button><button class="btn primary" data-a="mapRun" data-v="${m.id}">${I('play', 'sm')}${t('Run mapping')}</button>` : ''}</div>
      <div class="card mb-16"><div class="card-b"><div class="map-flow"><div class="tcard"><div class="k">${t('Source table')}</div><b>${esc(L(src.plural || src.label))}</b><span class="small muted">${A.catChip(src.category)} ${esc(src.owner || '')} · ${R(src.id).length} ${t('records')}</span></div>
        <div class="card-arrow">${tx('Cardinality', 'Bản số')}<div class="ln"></div><span class="mono">${m.card}</span></div>
        <div class="tcard"><div class="k">${t('Target table')}</div><b>${esc(L(tgt.plural || tgt.label))}</b><span class="small muted">${A.catChip(tgt.category)} ${tx('lands as draft changes', 'thành bản nháp thay đổi')}</span></div></div>
        <div class="row mt-16 wrap"><span class="small strong">${tx('How source rows become target rows', 'Dòng nguồn thành dòng đích thế nào')}</span><div class="cardsel">${CARD.map(([k, l, on]) => `<button class="${m.card === k ? 'on' : ''}" ${on ? '' : 'disabled'} title="${on ? '' : esc(tx('Planned for V2', 'Dự kiến ở V2'))}">${k}<small>${esc(L(l))}${on ? '' : ' · V2'}</small></button>`).join('')}</div>
          <span class="tiny muted">${tx('1-N, N-1 and N-P use the same screen and are switched on in V2.', '1-N, N-1 và N-P dùng cùng màn hình, sẽ bật ở V2.')}</span></div></div></div>
      ${preview ? `<div class="card mb-16"><div class="card-h"><h3>${t('Preview')} · ${R(src.id).length} ${tx('source rows', 'dòng nguồn')}</h3><span class="sp"></span><button class="btn sm ghost" data-a="mapPreview" data-v="">${I('x', 'sm')}</button></div><div class="card-b flush"><table class="t"><thead><tr><th>${tx('Source', 'Nguồn')}</th><th>${tx('Result in ODS', 'Kết quả trong ODS')}</th><th>${tx('Checks', 'Kiểm tra')}</th></tr></thead><tbody>
        ${preview.rows.map(p => `<tr><td><span class="mono small">${esc(p.l.dms_code)}</span><div class="small">${esc(p.l.shop_name)}</div></td><td>${p.ex ? `<span class="op U">U</span> ${A.fkChip({ type: 'fk', ref: 'outlet' }, p.ex._id)}` : `<span class="op C">C</span> <b>${esc(p.v.name)}</b>`}<div class="tiny muted">${esc(p.v.address)} · ${esc(p.v.phone)}</div></td><td class="small">${p.iss.map(i => `<div>${A.sev(i.sev)} <span class="mono tiny">${i.id}</span> ${esc(L(i.name))}</div>`).join('') || `<span style="color:var(--published)">${I('check', 'xs')} ${t('Passed')}</span>`}</td></tr>`).join('')}</tbody></table></div></div>` : ''}
      <div class="grid-2" style="grid-template-columns:1.4fr 1fr"><div class="card"><div class="card-h"><h3>${tx('Field mapping', 'Ánh xạ trường')}</h3></div><div class="card-b flush"><table class="t"><thead><tr><th>${tx('Source field', 'Trường nguồn')}</th><th>${tx('Transformation', 'Biến đổi')}</th><th></th><th>${tx('Target field', 'Trường đích')}</th></tr></thead><tbody>${rows || `<tr><td colspan="4"><div class="empty-state small">${tx('No field mapping yet.', 'Chưa có ánh xạ trường.')}</div></td></tr>`}</tbody></table></div></div>
        <div class="card"><div class="card-h"><h3>${t('Run history')}</h3></div><div class="card-b flush"><table class="t"><thead><tr><th>ID</th><th>${t('Rows')}</th><th><span class="op C">C</span></th><th><span class="op U">U</span></th><th>=</th><th>${tx('Rej.', 'Loại')}</th></tr></thead><tbody>${runs.map(r => `<tr><td class="mono small">${r.id}<div class="tiny muted">${esc(r.at)}</div></td><td>${r.rows}</td><td>${r.created}</td><td>${r.updated}</td><td class="muted">${r.same}</td><td>${r.rejected}</td></tr>`).join('') || `<tr><td colspan="6" class="muted small">—</td></tr>`}</tbody></table></div></div></div>`;
    return `<div class="content"><div class="sec-h"><h2>${t('Data movement')}</h2><span class="sp"></span><span class="small muted">${tx('Moves landing data into ODS tables. Results always land as draft changes and go through approval.', 'Đưa dữ liệu landing vào bảng ODS. Kết quả luôn thành bản nháp thay đổi và qua phê duyệt.')}</span></div>
      <div class="card" style="display:grid;grid-template-columns:300px 1fr;overflow:hidden;min-height:520px"><div class="inbox-list">${left}</div><div class="inbox-d">${right}</div></div></div>`;
  };
  act.mapSel = v => { S.mapSel = v; S.mapPrev = null; };
  const runMap = m => {
    const chMap = R('channel');
    return R(m.src).map(l => {
      const v = { name: l.shop_name.replace(/\s+/g, ' ').trim(), address: l.addr.split(',')[0].trim(), channel: l.chan_code, phone: l.phone.replace(/\D/g, '').replace(/^(\d{4})(\d{3})(\d+)$/, '$1 $2 $3'), type: 'grocery', state: 'draft' };
      const ex = R('outlet').find(r => (oidOf(r) || {}).oid === l.dms_code);
      const iss = [];
      if (!chMap.find(c => c.code === l.chan_code)) iss.push({ sev: 'blocking', id: 'R-OUT-005', name: D.RULES.find(r => r.id === 'R-OUT-005').name });
      if (!ex) A.findDups(Object.assign({}, v)).filter(d => d.score >= D.MATCH.threshold).forEach(d => iss.push({ sev: 'warning', id: 'DG-02', name: E(`Possible duplicate of ${d.r.code}`, `Có thể trùng với ${d.r.code}`) }));
      return { l, v, ex, iss };
    });
  };
  act.mapPreview = v => { S.mapPrev = v ? { id: v, rows: runMap(D.MAPPINGS.find(m => m.id === v)) } : null; };
  act.mapRun = v => {
    const m = D.MAPPINGS.find(x => x.id === v), rows = runMap(m), c = rows.filter(r => !r.ex && !r.iss.some(i => i.sev === 'blocking')).length, u = rows.filter(r => r.ex).length, rej = rows.filter(r => r.iss.some(i => i.sev === 'blocking')).length;
    const id = 'RUN-' + String(32 + D.RUNS.filter(r => r.id > 'RUN-0031').length).padStart(4, '0'), ch = A.nextCh();
    D.RUNS.unshift({ id, map: v, at: A.stamp(), rows: rows.length, created: c, updated: u, same: 0, rejected: rej }); m.last = A.stamp();
    D.INBOX.unshift({ id: ch, kind: 'import', table: m.tgt, by: S.user, at: A.stamp(), title: E(`Mapping ${m.id} · ${id}`, `Ánh xạ ${m.id} · ${id}`), summary: E(`${u} updates · ${c} new · ${rej} rejected`, `${u} cập nhật · ${c} mới · ${rej} bị loại`), val: { b: 0, w: rows.filter(r => r.iss.some(i => i.sev === 'warning')).length }, status: 'awaiting' });
    A.toast(`${id} → ${ch} · ${t('Sent for approval')}`);
  };

  /* ============================== DG-06 SNAPSHOTS ============================== */
  A.gviews.snapshots = () => {
    const ds = D.DATASETS[0], root = T(ds.root), cur = { outlet: R('outlet').length, channel: R('channel').length, outlet_change_request: R('outlet_change_request').length };
    const sel = D.SNAPS.find(s => s.id === S.snapSel) || D.SNAPS[0], admin = A.can('restore'), canSnap = A.can('snap');
    const node = (tid, role) => `<div class="tcard" style="text-align:center"><div class="k">${role}</div><b>${esc(L(T(tid).plural || T(tid).label))}</b><span class="small muted">${cur[tid]} ${t('records')}</span></div>`;
    return `<div class="content"><div class="sec-h"><h2>${t('Snapshots')}</h2><span class="sp"></span>${canSnap ? `<button class="btn primary" data-a="snapNew">${I('camera', 'sm')}${t('Create snapshot')}</button>` : ''}</div>
      <div class="card mb-16"><div class="card-h"><h3>${tx('Dataset', 'Tập dữ liệu')}: ${esc(L(ds.name))}</h3><span class="mono small muted">${ds.id}</span><span class="sp"></span><span class="small muted">${tx('A snapshot freezes the root table and everything linked to it, together.', 'Ảnh chụp đóng băng bảng gốc và mọi bảng liên kết cùng lúc.')}</span></div>
        <div class="card-b"><div style="display:grid;grid-template-columns:1fr 90px 1fr 90px 1fr;align-items:center;gap:8px">
          ${node('channel', tx('Parent', 'Bảng cha'))}<div class="card-arrow"><div class="ln" style="transform:scaleX(-1)"></div><span class="tiny">${esc(L(ds.related[0].via))}</span></div>
          <div class="tcard" style="text-align:center;border-color:var(--primary);box-shadow:0 0 0 3px var(--primary-50)"><div class="k">${tx('Root', 'Gốc')}</div><b>${esc(L(root.plural))}</b><span class="small muted">${cur.outlet} ${t('records')}</span></div>
          <div class="card-arrow"><div class="ln" style="transform:scaleX(-1)"></div><span class="tiny">${esc(L(ds.related[1].via))}</span></div>${node('outlet_change_request', tx('Child', 'Bảng con'))}</div></div></div>
      <div class="split" style="grid-template-columns:1fr 380px"><div class="card"><div class="card-b flush"><table class="t"><thead><tr><th>ID</th><th>${tx('Label', 'Nhãn')}</th><th>${tx('Taken', 'Thời điểm')}</th><th>${tx('By', 'Bởi')}</th><th>${tx('Outlets', 'Điểm bán')}</th><th>${tx('Channels', 'Kênh')}</th><th>${tx('Change req.', 'Yêu cầu')}</th></tr></thead><tbody>
        ${D.SNAPS.map(s => `<tr class="click ${s.id === sel.id ? 'sel' : ''}" data-a="snapSel" data-v="${s.id}"><td class="mono small">${s.id}</td><td class="strong">${esc(L(s.label))}${s.restoring ? ` <span class="tag">${I('clock', 'xs')} ${s.restoring}</span>` : ''}</td><td class="small">${esc(s.at)}</td><td class="small">${esc(s.by)}</td><td>${s.counts.outlet}</td><td>${s.counts.channel}</td><td>${s.counts.outlet_change_request}</td></tr>`).join('')}</tbody></table></div></div>
        <div class="card"><div class="card-h"><h3>${sel.id} ${tx('vs now', 'so với hiện tại')}</h3></div><div class="card-b">
          ${['outlet', 'channel', 'outlet_change_request'].map(k => { const d = cur[k] - sel.counts[k]; return `<div class="row" style="padding:8px 0;border-top:1px solid var(--line)"><span class="grow">${esc(L(T(k).plural || T(k).label))}</span><span class="mono">${sel.counts[k]}</span><span class="faint">→</span><span class="mono strong">${cur[k]}</span><span class="small" style="width:44px;text-align:right;color:${d > 0 ? 'var(--published)' : d < 0 ? 'var(--blocking)' : 'var(--ink-4)'}">${d > 0 ? '+' : ''}${d}</span></div>`; }).join('')}
          <div class="row mt-16"><button class="btn sm" data-a="snapExport">${I('download', 'sm')}${t('Export')}</button><span class="grow"></span>${admin ? `<button class="btn sm" data-a="snapRestore" data-v="${sel.id}" ${sel.restoring ? 'disabled' : ''}>${I('undo', 'sm')}${t('Restore')}…</button>` : ''}</div>
          <div class="help mt-12">${admin ? tx('Restoring creates one draft change that replaces the current data of all three tables and needs approval before it is published.', 'Khôi phục tạo một bản nháp thay đổi thay dữ liệu hiện tại của cả ba bảng và cần phê duyệt trước khi xuất bản.') : (A.hasCap('restore') ? tx('Production is read-only for your role. Restore snapshots in Preparation.', 'Vận hành chỉ xem đối với vai trò của bạn. Hãy khôi phục ảnh chụp ở Chuẩn bị.') : tx('Only the ODS owner can restore a snapshot.', 'Chỉ chủ sở hữu ODS được khôi phục ảnh chụp.'))}</div></div></div></div></div>`;
  };
  act.snapSel = v => { S.snapSel = v; };
  act.snapNew = () => { S.modal = { type: 'snap', label: '' }; };
  act.snapExport = () => { const s = D.SNAPS.find(x => x.id === S.snapSel) || D.SNAPS[0]; download(`${s.id}_summary.csv`, [['Table', 'Records'], ...Object.entries(s.counts)]); return false; };
  A.modals.snap = m => `<div class="modal sm" data-a="noop" role="dialog" aria-modal="true"><div class="modal-h"><div class="grow"><h2>${t('Create snapshot')}</h2><div class="sub">${esc(L(D.DATASETS[0].name))} · ${esc(A.ctxName())}</div></div><button class="btn icon ghost" data-a="closeModal">${I('x')}</button></div>
    <div class="modal-b"><div class="fld"><label for="f-label">${tx('Label', 'Nhãn')}</label><input id="f-label" class="inp" style="width:100%" placeholder="${esc(tx('e.g. Before January price update', 'VD: Trước đợt cập nhật giá tháng 1'))}" value="${esc(m.label)}" data-i="snapLabel"></div>
      <div class="help mt-8">${tx('Captures Outlets, Sales channels and Change requests at this moment. Snapshots are read-only.', 'Lưu Điểm bán, Kênh bán và Yêu cầu thay đổi tại thời điểm này. Ảnh chụp chỉ đọc.')}</div></div>
    <div class="modal-f"><span class="sp"></span><button class="btn" data-a="closeModal">${t('Cancel')}</button><button class="btn primary" data-a="snapSave" ${m.label.trim() ? '' : 'disabled'}>${I('camera', 'sm')}${t('Create snapshot')}</button></div></div>`;
  inp.snapLabel = v => { S.modal.label = v; };
  act.snapSave = () => { const id = 'S-' + String(13 + D.SNAPS.length - 3).padStart(4, '0');
    D.SNAPS.unshift({ id, label: E(S.modal.label, S.modal.label), at: A.stamp(), by: A.me().name, counts: { outlet: R('outlet').length, channel: R('channel').length, outlet_change_request: R('outlet_change_request').length } });
    S.modal = null; S.snapSel = id; A.toast(`${id} ${tx('created', 'đã tạo')}`); };
  act.snapRestore = v => { const s = D.SNAPS.find(x => x.id === v), ch = A.nextCh(); s.restoring = ch;
    D.INBOX.unshift({ id: ch, kind: 'config', table: 'outlet', by: S.user, at: A.stamp(), title: E(`Restore snapshot ${v}`, `Khôi phục ảnh chụp ${v}`), changes: Object.keys(s.counts).map(k => [L(T(k).plural || T(k).label), String(R(k).length), String(s.counts[k])]), val: { b: 0, w: 1 }, status: 'awaiting', apply: () => { s.restoring = null; } });
    A.toast(`${ch} · ${t('Sent for approval')}`); };

  /* ============================== ADMINISTRATION ============================== */
  /* permission rows of the Roles & access matrix – capability keys match D.ROLES[...].caps (data.js) */
  const PERMS = [['view', E('View data', 'Xem dữ liệu')], ['edit', E('Create & edit ODS data (to approval)', 'Tạo & sửa dữ liệu ODS (gửi duyệt)')], ['move', E('Import & data movement', 'Nhập & di chuyển dữ liệu')],
    ['retire', E('Delete / retire records (to approval)', 'Xóa / ngừng sử dụng bản ghi (gửi duyệt)')],
    ['corr', E('Correction requests to source systems', 'Yêu cầu chỉnh sửa gửi hệ thống nguồn')], ['push', E('Change Production (promote)', 'Thay đổi Vận hành (đẩy lên)')], ['review', E('Approve & publish (four-eyes)', 'Duyệt & xuất bản (bốn mắt)')], ['config', E('Rules, matrix & matching settings', 'Quy tắc, ma trận & cấu hình so khớp')],
    ['tech', E('Technical identifiers (OID, lineage)', 'Định danh kỹ thuật (OID, nguồn gốc)')], ['snap', E('Take snapshots', 'Tạo ảnh chụp dữ liệu')], ['restore', E('Restore snapshots', 'Khôi phục ảnh chụp')], ['admin', E('Administration', 'Quản trị')]];
  A.gviews.admin = () => {
    if (!A.can('admin')) return A.denied();
    const tab = S.admTab || 'tables';
    const nav = [['tables', 'Tables & ownership', 'table'], ['workflow', 'Workflow', 'flow'], ['roles', 'Roles & access', 'users']].map(([k, l, i]) => `<button class="nav ${tab === k ? 'on' : ''}" data-a="admTab" data-v="${k}">${I(i)}${t(l)}</button>`).join('');
    let body = '';
    if (tab === 'tables') {
      const all = D.PACKAGES[S.model] || [];
      body = `<div class="card"><div class="card-h"><h3>${t('Tables & ownership')}</h3><span class="sp"></span><span class="small muted">${esc(A.ctxName())}</span></div><div class="card-b flush"><table class="t"><thead><tr><th>${tx('Root package', 'Gói gốc')}</th><th>${tx('Table', 'Bảng')}</th><th>${tx('Category', 'Loại')}</th><th>${tx('Owned by', 'Sở hữu')}</th><th>${tx('Stewards can', 'Chuyên viên được')}</th><th>${t('Rules')}</th><th></th></tr></thead><tbody>
        ${all.flatMap(p => p.tables.map(tid => { const tb = T(tid); return `<tr><td class="small muted">${esc(L(p.name))}</td><td class="strong">${esc(L(tb.plural || tb.label))}</td><td>${A.catChip(tb.category)}</td><td class="small">${tb.noAccess ? `<span class="faint">—</span>` : A.ownTxt(tb)}</td>
          <td class="small">${tb.noAccess ? `<span class="tag">${I('lock', 'xs')} ${t('No access')}</span>` : tb.ownership === 'ods' ? tx('Create · Edit · Delete', 'Tạo · Sửa · Xóa') : tb.ownership === 'source' ? tx('Correction request', 'Yêu cầu chỉnh sửa') : tx('Read · Map', 'Xem · Ánh xạ')}</td><td>${tb.noAccess ? '' : A.rulesFor(tid).length}</td><td style="text-align:right">${tb.noAccess ? '' : `<button class="btn sm ghost" data-a="table" data-v="${tid}">${t('Open')} →</button>`}</td></tr>`; })).join('')}</tbody></table></div></div>
        <div class="help mt-12">${tx('Category and ownership are read from the Business Glossary and LDM. They decide which actions appear on every screen.', 'Loại và quyền sở hữu được đọc từ Business Glossary và LDM, quyết định thao tác hiển thị ở mọi màn hình.')}</div>`;
    } else if (tab === 'workflow') {
      const W = S.wf = S.wf || { fourEyes: true, warnNote: true, refFast: false };
      const sw = (k, l, d, lock) => `<div class="row" style="padding:12px 0;border-top:1px solid var(--line);align-items:flex-start"><div class="grow"><b>${l}</b><div class="small muted">${d}</div></div><label class="switch"><input type="checkbox" data-c="wfSet" data-k="${k}" ${W[k] ? 'checked' : ''} ${lock ? 'disabled' : ''}><span></span></label></div>`;
      body = `<div class="card mb-16"><div class="card-h"><h3>${t('Workflow')}</h3></div><div class="card-b"><div style="max-width:640px">${A.stepper(2)}</div>
          <div class="grid-3 mt-16">${[[t('Draft change'), tx('Steward saves. Data is visible only inside DSW. Validation runs on every save.', 'Chuyên viên lưu. Dữ liệu chỉ hiện trong DSW. Kiểm tra chạy mỗi lần lưu.')], ['Validate', tx('Blocking rules must pass. Duplicate check for master data. Warnings travel with the request.', 'Phải đạt quy tắc chặn. Kiểm tra trùng cho dữ liệu chủ. Cảnh báo đi kèm yêu cầu.')], ['Publish', tx('A second person approves. The change is published to the data space and consumers.', 'Người thứ hai phê duyệt. Thay đổi được xuất bản vào không gian dữ liệu và hệ thống dùng.')]].map(([h, d]) => `<div class="tcard"><b>${t(h)}</b><div class="small muted mt-8">${d}</div></div>`).join('')}</div></div></div>
        <div class="card"><div class="card-h"><h3>${tx('Approval policy', 'Chính sách phê duyệt')}</h3></div><div class="card-b" style="padding-top:0">
          ${sw('fourEyes', tx('Four-eyes approval', 'Phê duyệt bốn mắt'), tx('The requester can never approve their own change. Required by Hanoimilk data governance.', 'Người đề nghị không được tự duyệt. Bắt buộc theo quản trị dữ liệu Hanoimilk.'), true)}
          ${sw('warnNote', tx('Approver must comment when approving with warnings', 'Người duyệt phải ghi chú khi duyệt có cảnh báo'), tx('Keeps an audit trail of accepted warnings.', 'Lưu vết kiểm toán cho cảnh báo được chấp nhận.'))}
          ${sw('refFast', tx('Reference data: allow batch approval', 'Dữ liệu tham chiếu: cho phép duyệt theo lô'), tx('Approvers can approve several reference changes at once.', 'Người duyệt có thể duyệt nhiều thay đổi tham chiếu cùng lúc.'))}</div></div>`;
    } else {
      const roles = Object.entries(D.ROLES), holders = code => Object.entries(D.USERS).filter(([, u]) => u.code === code);
      body = `<div class="card"><div class="card-h"><h3>${t('Roles & access')}</h3><span class="sp"></span><span class="small muted">${tx('Managed in the company directory; shown here read-only', 'Quản lý trong danh bạ công ty; chỉ xem tại đây')}</span></div><div class="card-b flush" style="overflow:auto"><table class="mx"><thead><tr><th>${tx('Permission', 'Quyền')}</th>${roles.map(([code, r]) => `<th>${esc(L(r.label))}<div class="tiny muted" style="font-weight:500">${holders(code).map(([k]) => `<span class="${k === S.user ? 'strong' : ''}">${esc(k)}</span>`).join(', ')}</div></th>`).join('')}</tr></thead><tbody>
        ${PERMS.map(([cap, p]) => `<tr><td>${esc(L(p))}</td>${roles.map(([, r]) => `<td>${r.caps.includes(cap) ? `<span style="color:var(--published)">${I('check', 'sm')}</span>` : '<span class="faint">—</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
        <div class="help mt-12">${tx('An administrator who also approves is still bound by the four-eyes rule.', 'Quản trị viên khi duyệt vẫn phải tuân theo nguyên tắc bốn mắt.')}</div>`;
    }
    return `<div class="content"><div class="sec-h"><h2>${t('Administration')}</h2></div><div class="admin-wrap"><div class="subnav">${nav}</div><div style="min-width:0">${body}</div></div></div>`;
  };
  act.admTab = v => { S.admTab = v; };
  chg.wfSet = (v, el) => { S.wf[el.dataset.k] = el.checked; A.toast(tx('Policy updated', 'Đã cập nhật chính sách')); };

  /* a rejected create should not be re-approvable; keep inbox consistent with seeded records */
  const prevInit = A.init;
  A.init = () => { if (prevInit) prevInit(); const o5 = rec('outlet', 'o5'); if (o5) o5._new = true; };
})();
