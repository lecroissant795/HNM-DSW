/* Hanoimilk DSW prototype – sample metadata and data.
   Everything here stands in for what the CDM/LDM + Metadata Registry + Business Glossary would provide. */
window.DSW = (() => {
  const E = (en, vi) => ({ en, vi });

  /* ---------- Roles: what each role may do (capabilities checked by A.can) ----------
     view    see data · export          edit   create/edit/delete ODS records, resolve duplicates (to approval)
     move    import files, data movement corr   correction requests to source systems
     review  approve / reject / clarify  config rules, editable-field matrix, table settings, historised attributes
     tech    technical identifiers       snap   create snapshots      restore  restore a snapshot (to approval)
     admin   Administration area
     push    change Production (edit / move / config / restore are read-only in a Production space without it)
     retire  delete or retire a record (to approval)
     Admins configure and push but do not approve or restore (separation of duties). */
  const ROLES = {
    STEWARD: { label: E('Data Steward', 'Chuyên viên dữ liệu'), caps: ['view', 'edit', 'move', 'corr', 'snap', 'retire'] },
    APPROVER: { label: E('Approver', 'Người phê duyệt'), caps: ['view', 'review'] },
    ADMIN: { label: E('Administrator', 'Quản trị viên'), caps: ['view', 'edit', 'move', 'corr', 'config', 'tech', 'snap', 'admin', 'push', 'retire'] },
    DATA_ENGINEER: { label: E('Data Engineer', 'Kỹ sư dữ liệu'), caps: ['view', 'move', 'corr', 'tech', 'snap'] },
    DATA_ARCHITECT: { label: E('Data Architect', 'Kiến trúc sư dữ liệu'), caps: ['view', 'config', 'tech'] },
    ODS_OWNER: { label: E('ODS Owner', 'Chủ sở hữu ODS'), caps: ['view', 'review', 'tech', 'snap', 'restore', 'push'] },
    BUSINESS_USER: { label: E('Business User', 'Người dùng nghiệp vụ'), caps: ['view', 'corr'] },
  };
  /* ---------- Demo accounts. The key is the username and the identity used by the four-eyes rule.
     pw = SHA-256 of "dsw:<username>:<password>" – no plain-text password is stored. ---------- */
  const USERS = {
    steward: { name: 'Nguyễn Thu Trang', ini: 'TT', code: 'STEWARD', pw: 'e495f736fcc624adb5ffe95ee3f183ae8c4ef34132631ed1448db839110b2505' },
    approver: { name: 'Trần Minh Đức', ini: 'MĐ', code: 'APPROVER', pw: '5a43a8265e1f6b1f0a77fe3728ea9bdf3e907223a37a3e50c1047cc428719a68' },
    pierre: { name: 'Pierre', ini: 'PI', code: 'APPROVER', pw: '3083011093cbde2f982d4908a57e2c5a0107494f29a2895e927289661f8ac8c0' },
    admin: { name: 'Lê Hoàng Anh', ini: 'HA', code: 'ADMIN', pw: 'd99826a19a053d72c7c456e21aecf9a52c74df1ec98c2a10c3353dc50e61dace' },
    engineer: { name: 'Phạm Quốc Bảo', ini: 'QB', code: 'DATA_ENGINEER', pw: '227b63da7101ef9cdb9fa8d8129d1281f9afca85fb03e06118e645eeab27b2cc' },
    architect: { name: 'Đỗ Thanh Hương', ini: 'TH', code: 'DATA_ARCHITECT', pw: 'ffa9d61be62f21f88b6451d9c7e02b106e9f46d209ebc31958b0ac52ac930a68' },
    odsowner: { name: 'Vũ Đức Minh', ini: 'ĐM', code: 'ODS_OWNER', pw: '7f9fb36c58bebbc8e33ef7c2b2b3e3a2a778852f652bfde34419c6783a7fc0e7' },
    business: { name: 'Hoàng Mai Linh', ini: 'ML', code: 'BUSINESS_USER', pw: 'c0555713acdb9f067aea67d20727fdfd78c54e9a9f42a304960f614c475b334b' },
  };
  Object.values(USERS).forEach(u => { u.role = ROLES[u.code].label; });

  /* ---------- Data Model / Data Space (Pierre deck 2, slide 17) ---------- */
  const MODELS = [
    { id: 'enterprise', name: E('Enterprise', 'Enterprise'), spaces: ['test', 'prep', 'prod'] },
    { id: 'oem', name: E('OEM-Partner', 'OEM-Partner'), spaces: ['oem-test', 'oem-prod'] },
    { id: 'enterprise-v2', name: E('Enterprise V2 (draft)', 'Enterprise V2 (bản nháp)'), spaces: ['v2-test'] },
  ];
  const SPACES = {
    test: { name: E('Test', 'Thử nghiệm'), tone: 'test' },
    prep: { name: E('Preparation', 'Chuẩn bị'), tone: 'prep' },
    prod: { name: E('Production', 'Vận hành'), tone: 'prod' },
    'oem-test': { name: E('Test', 'Thử nghiệm'), tone: 'test' },
    'oem-prod': { name: E('Production', 'Vận hành'), tone: 'prod' },
    'v2-test': { name: E('Test', 'Thử nghiệm'), tone: 'test' },
  };

  /* ---------- Semantic Tree: Root Packages (from Business Glossary) ---------- */
  const PACKAGES = {
    enterprise: [
      { id: 'sales', name: E('Sales', 'Bán hàng'), tables: ['outlet', 'outlet_change_request'] },
      { id: 'ref', name: E('Shared reference data', 'Danh mục dùng chung'), tables: ['channel'] },
      { id: 'integ', name: E('Integration', 'Tích hợp'), tables: ['outlet_landing'] },
      { id: 'product', name: E('Product', 'Sản phẩm'), tables: ['product'] },
    ],
    oem: [{ id: 'partner', name: E('Partner outlets', 'Điểm bán đối tác'), tables: ['outlet'] }],
    'enterprise-v2': [{ id: 'sales', name: E('Sales', 'Bán hàng'), tables: ['outlet', 'channel'] }],
  };

  const ENUMS = {
    outletType: {
      grocery: E('Grocery', 'Tạp hóa'), minimart: E('Minimart', 'Cửa hàng tiện lợi'),
      milk: E('Milk & baby store', 'Cửa hàng sữa – mẹ & bé'), cafe: E('Café', 'Quán cà phê'),
      restaurant: E('Restaurant', 'Nhà hàng'), canteen: E('School canteen', 'Căng tin trường học'),
    },
    scale: { small: E('Small', 'Nhỏ'), medium: E('Medium', 'Vừa'), large: E('Large', 'Lớn') },
    outletState: { draft: E('Draft', 'Nháp'), active: E('Active', 'Đang hoạt động'), suspended: E('Suspended', 'Tạm ngưng'), closed: E('Closed', 'Đã đóng') },
    crType: {
      address: E('Address change', 'Đổi địa chỉ'), channel: E('Channel change', 'Đổi kênh bán'), owner: E('Owner change', 'Đổi chủ cửa hàng'),
      close: E('Close outlet', 'Đóng điểm bán'), reopen: E('Reopen outlet', 'Mở lại điểm bán'), phone: E('Phone change', 'Đổi số điện thoại'),
    },
    crStatus: { submitted: E('Submitted', 'Đã gửi'), approved: E('Approved in DMS', 'Đã duyệt tại DMS'), rejected: E('Rejected in DMS', 'Bị từ chối tại DMS') },
  };

  const STATUS = {
    pending: E('Pending', 'Chờ kiểm tra'), validated: E('Validated', 'Đã kiểm tra'),
    published: E('Published', 'Đã xuất bản'), rejected: E('Rejected', 'Bị từ chối'),
  };

  /* ---------- Table metadata (Metadata Registry) ---------- */
  const TABLES = {
    outlet: {
      id: 'outlet', label: E('Outlet', 'Điểm bán'), plural: E('Outlets', 'Điểm bán'), category: 'master', ownership: 'ods', pkg: 'sales',
      keyField: 'code', titleField: 'name', stateField: 'state', stateEnum: 'outletState', states: ['draft', 'active', 'suspended', 'closed'],
      fields: [
        { k: 'code', l: E('Outlet code', 'Mã điểm bán'), type: 'text', req: true, grp: 'id', mono: true },
        { k: 'name', l: E('Outlet name', 'Tên điểm bán'), type: 'text', req: true, grp: 'id' },
        { k: 'type', l: E('Outlet type', 'Loại điểm bán'), type: 'enum', en: 'outletType', req: true, grp: 'id' },
        { k: 'channel', l: E('Sales channel', 'Kênh bán'), type: 'fk', ref: 'channel', req: true, grp: 'id' },
        { k: 'owner', l: E('Owner', 'Chủ cửa hàng'), type: 'text', grp: 'contact' },
        { k: 'phone', l: E('Phone', 'Số điện thoại'), type: 'text', grp: 'contact', mono: true },
        { k: 'address', l: E('Address', 'Địa chỉ'), type: 'text', req: true, grp: 'loc' },
        { k: 'ward', l: E('Ward', 'Phường'), type: 'text', grp: 'loc' },
        { k: 'district', l: E('District', 'Quận'), type: 'text', grp: 'loc' },
        { k: 'lat', l: E('Latitude', 'Vĩ độ'), type: 'num', grp: 'loc', mono: true },
        { k: 'lng', l: E('Longitude', 'Kinh độ'), type: 'num', grp: 'loc', mono: true },
        { k: 'scale', l: E('Outlet size', 'Quy mô'), type: 'enum', en: 'scale', grp: 'state' },
        { k: 'state', l: E('Outlet state', 'Trạng thái điểm bán'), type: 'state', en: 'outletState', req: true, grp: 'state' },
      ],
      groups: { id: E('Identification', 'Định danh'), contact: E('Contact', 'Liên hệ'), loc: E('Location', 'Vị trí'), state: E('Status', 'Trạng thái') },
      defaultCols: ['code', 'name', 'channel', 'type', 'district', 'phone', 'state', '@requests'],
      links: [{ id: '@requests', l: E('Change requests', 'Yêu cầu thay đổi'), table: 'outlet_change_request', via: 'outlet', key: '_id',
        rel: E('Change requests raised in DMS for this outlet', 'Yêu cầu thay đổi được tạo trong DMS cho điểm bán này') }],
      /* DG-09 isUpdate matrix: field -> [draft, active, suspended, closed] */
      matrix: {
        code: [1, 0, 0, 0], name: [1, 1, 0, 0], type: [1, 1, 0, 0], channel: [1, 1, 0, 0], owner: [1, 1, 1, 0], phone: [1, 1, 1, 0],
        address: [1, 1, 0, 0], ward: [1, 1, 0, 0], district: [1, 1, 0, 0], lat: [1, 1, 0, 0], lng: [1, 1, 0, 0], scale: [1, 1, 1, 0], state: [1, 1, 1, 1],
      },
      deleteIn: [1, 0, 0, 0],
      historised: ['name', 'type', 'channel', 'owner', 'phone', 'address', 'ward', 'district', 'scale', 'state'],
    },
    outlet_change_request: {
      id: 'outlet_change_request', label: E('Outlet change request', 'Yêu cầu thay đổi điểm bán'), plural: E('Outlet change requests', 'Yêu cầu thay đổi điểm bán'),
      category: 'operational', ownership: 'source', owner: 'DMS', pkg: 'sales', keyField: 'code', titleField: 'code',
      fields: [
        { k: 'code', l: E('Request no.', 'Số yêu cầu'), type: 'text', req: true, grp: 'id', mono: true },
        { k: 'outlet', l: E('Outlet', 'Điểm bán'), type: 'fk', ref: 'outlet', req: true, grp: 'id' },
        { k: 'type', l: E('Request type', 'Loại yêu cầu'), type: 'enum', en: 'crType', req: true, grp: 'id' },
        { k: 'requested', l: E('Requested value', 'Giá trị đề xuất'), type: 'text', req: true, grp: 'id' },
        { k: 'requestedBy', l: E('Requested by', 'Người đề nghị'), type: 'text', grp: 'meta' },
        { k: 'status', l: E('Status in DMS', 'Trạng thái tại DMS'), type: 'enum', en: 'crStatus', grp: 'meta' },
        { k: 'submitted', l: E('Submitted on', 'Ngày gửi'), type: 'text', grp: 'meta', mono: true },
      ],
      groups: { id: E('Request', 'Yêu cầu'), meta: E('Source tracking', 'Theo dõi tại nguồn') },
      defaultCols: ['code', 'outlet', 'type', 'requested', 'requestedBy', 'status', 'submitted'],
      links: [],
      historised: ['requested', 'status'],
    },
    channel: {
      id: 'channel', label: E('Sales channel', 'Kênh bán'), plural: E('Sales channels', 'Kênh bán'), category: 'reference', ownership: 'ods', pkg: 'ref',
      keyField: 'code', titleField: 'name',
      fields: [
        { k: 'code', l: E('Channel code', 'Mã kênh'), type: 'text', req: true, grp: 'id', mono: true },
        { k: 'name', l: E('Channel name', 'Tên kênh'), type: 'i18n', req: true, grp: 'id' },
        { k: 'desc', l: E('Description', 'Mô tả'), type: 'i18n', grp: 'id' },
        { k: 'active', l: E('In use', 'Đang sử dụng'), type: 'bool', grp: 'state' },
        { k: 'sort', l: E('Display order', 'Thứ tự hiển thị'), type: 'num', grp: 'state' },
      ],
      groups: { id: E('Definition', 'Định nghĩa'), state: E('Usage', 'Sử dụng') },
      defaultCols: ['code', 'name', 'desc', 'active', '@outlets'],
      links: [{ id: '@outlets', l: E('Outlets', 'Điểm bán'), table: 'outlet', via: 'channel', key: 'code',
        rel: E('Outlets selling through this channel', 'Các điểm bán thuộc kênh này') }],
      historised: ['name', 'desc', 'active'],
    },
    outlet_landing: {
      id: 'outlet_landing', label: E('Outlet (landing)', 'Điểm bán (landing)'), plural: E('Outlets – landing area', 'Điểm bán – vùng landing'),
      category: 'landing', ownership: 'integration', owner: 'DMS', pkg: 'integ', keyField: 'dms_code', titleField: 'shop_name',
      fields: [
        { k: 'dms_code', l: E('DMS outlet ID (source OID)', 'Mã điểm bán DMS (OID nguồn)'), type: 'text', grp: 'id', mono: true },
        { k: 'shop_name', l: E('Shop name (raw)', 'Tên cửa hàng (thô)'), type: 'text', grp: 'id' },
        { k: 'addr', l: E('Address (raw)', 'Địa chỉ (thô)'), type: 'text', grp: 'id' },
        { k: 'chan_code', l: E('Channel code', 'Mã kênh'), type: 'text', grp: 'id', mono: true },
        { k: 'phone', l: E('Phone (raw)', 'Số điện thoại (thô)'), type: 'text', grp: 'id', mono: true },
        { k: 'batch', l: E('Load batch', 'Lô tải'), type: 'text', grp: 'meta', mono: true },
        { k: 'loaded', l: E('Loaded at', 'Thời điểm tải'), type: 'text', grp: 'meta', mono: true },
      ],
      groups: { id: E('Raw row', 'Dòng dữ liệu thô'), meta: E('Load', 'Lô tải') },
      defaultCols: ['dms_code', 'shop_name', 'addr', 'chan_code', 'phone', 'batch', 'loaded'],
      links: [],
    },
    product: { id: 'product', label: E('Product', 'Sản phẩm'), category: 'master', noAccess: true, fields: [] },
  };

  /* ---------- Records ---------- */
  const O = [
    ['OUT-0001', 'Tạp hóa Minh Anh', 'grocery', 'GT', 'Nguyễn Văn Minh', '0912 345 678', '12 Ngõ 34 Láng Hạ', 'Láng Hạ', 'Đống Đa', 'small', 21.0151, 105.8145, 'active', 'published'],
    ['OUT-0002', 'Siêu thị mini Hòa Bình', 'minimart', 'MT', 'Trần Thị Bình', '0983 112 456', '88 Kim Mã', 'Kim Mã', 'Ba Đình', 'medium', 21.0317, 105.8233, 'active', 'published'],
    ['OUT-0003', 'Cửa hàng sữa Bình Minh', 'milk', 'GT', 'Lê Thị Hạnh', '0904 778 120', '5 Trần Duy Hưng', 'Trung Hòa', 'Cầu Giấy', 'small', 21.0093, 105.8001, 'active', 'validated'],
    ['OUT-0004', 'Tạp hóa Hoa Mai', 'grocery', 'GT', 'Phạm Thị Mai', '0936 225 901', '41 Chùa Láng', 'Láng Thượng', 'Đống Đa', 'small', 21.0226, 105.8059, 'active', 'published'],
    ['OUT-0005', 'Tạp Hoá Hoa Mai', 'grocery', 'GT', 'Phạm T. Mai', '0936225901', '41 Chua Lang', 'Láng Thượng', 'Đống Đa', 'small', 21.0227, 105.806, 'draft', 'validated'],
    ['OUT-0006', 'Quán cà phê Mộc', 'cafe', 'HORECA', 'Đỗ Quang Huy', '0977 330 118', '19 Nguyễn Khang', 'Yên Hòa', 'Cầu Giấy', 'small', 21.0219, 105.7991, 'active', 'published'],
    ['OUT-0007', 'Căng tin THCS Nguyễn Trãi', 'canteen', 'SCH', 'Vũ Thị Lan', '', '1 Nguyễn Trãi', 'Thượng Đình', 'Thanh Xuân', 'medium', 20.9985, 105.815, 'active', 'published'],
    ['OUT-0008', 'WinMart+ Láng Hạ', 'minimart', 'MT', 'WinCommerce', '1900 6969', '102 Láng Hạ', 'Láng Hạ', 'Đống Đa', 'medium', 21.016, 105.813, 'active', 'published'],
    ['OUT-0009', 'Tạp hóa Thu Hà', 'grocery', 'GT', 'Ngô Thu Hà', '09123', '7 Phố Vọng', 'Đồng Tâm', 'Hai Bà Trưng', 'small', 95, 105.843, 'active', 'published'],
    ['OUT-0010', 'Cửa hàng Mẹ & Bé An Khang', 'milk', 'MT', 'Công ty An Khang', '024 3556 7788', '210 Bạch Mai', 'Bạch Mai', 'Hai Bà Trưng', 'large', 21.0005, 105.8506, 'active', 'published'],
    ['OUT-0011', 'Nhà hàng Sen Tây Hồ', 'restaurant', 'HORECA', 'Sen Group', '024 3719 9242', '614 Lạc Long Quân', 'Nhật Tân', 'Tây Hồ', 'large', 21.078, 105.818, 'suspended', 'published'],
    ['OUT-0012', '', 'grocery', 'GT', '', '', '23 Hoàng Cầu', 'Ô Chợ Dừa', 'Đống Đa', 'small', 21.0187, 105.824, 'draft', 'pending'],
    ['OUT-0001', 'Tạp hóa Bà Tư', 'grocery', 'GT', 'Bùi Thị Tư', '0915 662 004', '56 Đội Cấn', 'Đội Cấn', 'Ba Đình', 'small', 21.0355, 105.827, 'active', 'published'],
    ['OUT-0101', 'Mẹ và Bé An Khang – Bạch Mai', 'milk', 'MT', 'An Khang', '02435567788', '210 Bach Mai', 'Bạch Mai', 'Hai Bà Trưng', 'large', 21.0006, 105.8507, 'active', 'published'],
    ['OUT-0102', 'Trường MN Hoa Sen', 'canteen', 'SCH', 'Trường MN Hoa Sen', '024 3834 1122', '15 Ngọc Khánh', 'Ngọc Khánh', 'Ba Đình', 'medium', 21.029, 105.815, 'active', 'published'],
    ['OUT-0104', 'Quán cà phê Gác Nhỏ', 'cafe', 'SCH', 'Đinh Thị Ngọc', '0868 210 552', '9 Tạ Quang Bửu', 'Bách Khoa', 'Hai Bà Trưng', 'small', 21.003, 105.847, 'active', 'rejected'],
    ['OUT-0105', 'Minimart Gia Đình', 'minimart', 'MT', 'Hoàng Văn Nam', '0965 441 230', '33 Xuân Thủy', 'Dịch Vọng Hậu', 'Cầu Giấy', 'medium', 21.0368, 105.783, 'closed', 'published'],
    /* E7-04: a demo record left behind by UAT (seen in a Production space during review) – not yet flagged as test data */
    ['OUT-0200', 'Cửa hàng Demo UAT', 'grocery', 'GT', 'Demo', '0900 000 200', '1 Phố Demo', 'Dịch Vọng', 'Cầu Giấy', 'small', 21.03, 105.79, 'active', 'published'],
  ];
  const stewards = ['Nguyễn Thu Trang', 'Phạm Quốc Bảo', 'DMS sync'];
  const outlet = O.map((a, i) => ({
    _id: 'o' + (i + 1),
    _uoid: 'a0000000-0000-4000-8000-0000000000' + String(i + 1).padStart(2, '0'),
    _oids: [{ sys: 'DMS', oid: 'DMS-OL-' + (10230 + i), writer: true }].concat(i % 3 === 0 ? [{ sys: 'SAP ERP', oid: String(400100 + i), writer: false }] : []),
    _status: a[13], _by: stewards[i % 3], _at: '2026-11-' + String(10 + (i % 19)).padStart(2, '0') + ' ' + String(8 + (i % 9)).padStart(2, '0') + ':' + String((i * 7) % 60).padStart(2, '0'),
    code: a[0], name: a[1], type: a[2], channel: a[3], owner: a[4], phone: a[5], address: a[6], ward: a[7], district: a[8], scale: a[9], lat: a[10], lng: a[11], state: a[12],
  }));

  const CRs = [
    ['OCR-0001', 'o4', 'address', '43 Chùa Láng, Láng Thượng', 'Đinh Văn Khoa', 'approved', '2026-11-18'],
    ['OCR-0002', 'o3', 'address', '5A Trần Duy Hưng, Trung Hòa', 'Đinh Văn Khoa', 'submitted', '2026-11-25'],
    ['OCR-0003', 'o17', 'channel', 'GT – Kênh truyền thống', 'Phan Thị Yến', 'submitted', '2026-11-27'],
    ['OCR-0004', 'o6', 'owner', 'Đỗ Minh Châu', 'Phan Thị Yến', 'submitted', '2026-11-29'],
    ['OCR-0005', 'o9', 'phone', '', 'Lý Văn Tâm', 'submitted', '2026-12-01'],
    ['OCR-0006', 'o11', 'reopen', 'Mở lại từ 15/12/2026', 'Lý Văn Tâm', 'rejected', '2026-11-20'],
  ];
  const outlet_change_request = CRs.map((a, i) => ({
    _id: 'cr' + (i + 1), _uoid: 'd0000000-0000-4000-8000-0000000000' + String(i + 1).padStart(2, '0'),
    _oids: [{ sys: 'DMS', oid: 'DMS-CR-' + (55101 + i), writer: true }], _status: 'source', _by: 'DMS sync', _at: a[6] + ' 06:00',
    code: a[0], outlet: a[1], type: a[2], requested: a[3], requestedBy: a[4], status: a[5], submitted: a[6],
  }));

  const CH = [
    ['GT', E('General trade', 'Kênh truyền thống'), E('Traditional grocery and family-run stores', 'Tạp hóa, cửa hàng gia đình'), true, 1],
    ['MT', E('Modern trade', 'Kênh hiện đại'), E('Supermarkets, minimarts and convenience chains', 'Siêu thị, chuỗi cửa hàng tiện lợi'), true, 2],
    ['HORECA', E('Hotels, restaurants & cafés', 'Nhà hàng – Khách sạn – Cà phê'), E('On-premise consumption', 'Tiêu dùng tại chỗ'), true, 3],
    ['SCH', E('Schools', 'Trường học'), E('School canteens and kindergartens', 'Căng tin trường học, trường mầm non'), true, 4],
    ['ECOM', E('E-commerce', 'Thương mại điện tử'), E('Online marketplaces', 'Sàn thương mại điện tử'), false, 5],
  ];
  const channel = CH.map((a, i) => ({
    _id: 'c' + (i + 1), _uoid: 'b0000000-0000-4000-8000-0000000000' + String(i + 1).padStart(2, '0'), _oids: [{ sys: 'SAP ERP', oid: 'CH' + (i + 1), writer: false }],
    _status: 'published', _by: 'Lê Hoàng Anh', _at: '2026-09-0' + (i + 1) + ' 10:00',
    code: a[0], name: a[1], desc: a[2], active: a[3], sort: a[4],
  }));

  const LD = [
    ['DMS-OL-10233', 'Tap hoa Hoa Mai', '43 Chua Lang, Dong Da', 'GT', '0936225901'],
    ['DMS-OL-10232', 'Cua hang sua Binh Minh', '5A Tran Duy Hung', 'GT', '0904778120'],
    ['DMS-OL-10235', 'Quan ca phe Moc', '19 Nguyen Khang', 'HORECA', '0977330118'],
    ['DMS-OL-10238', 'Tap hoa Thu Ha', '7 Pho Vong', 'GT', '0912 377 410'],
    ['DMS-OL-10288', 'Tap hoa Phuong Lien', '18 Phuong Mai, Dong Da', 'GT', '0912 004 551'],
    ['DMS-OL-10289', 'Kiot sua Thanh Xuan', '201 Nguyen Trai', 'MT', '0983 777 102'],
  ];
  const outlet_landing = LD.map((a, i) => ({
    _id: 'l' + (i + 1), _uoid: '', _oids: [], _status: 'source', _by: 'DMS integration', _at: '2026-12-01 06:00',
    dms_code: a[0], shop_name: a[1], addr: a[2], chan_code: a[3], phone: a[4], batch: 'B-20261201-01', loaded: '2026-12-01 06:00',
  }));

  const records = { outlet, outlet_change_request, channel, outlet_landing };

  /* ---------- DG-08 rules (each has a Rule ID; ops = Create/Update/Delete) ---------- */
  const validPhone = p => { const d = String(p).replace(/\D/g, ''); return /^0\d{9,10}$/.test(d) || /^1[89]00\d{4,6}$/.test(d); };
  const RULES = [
    { id: 'R-OUT-001', table: 'outlet', name: E('Outlet name is required', 'Tên điểm bán là bắt buộc'), check: 'completeness', kind: 'validation', fields: ['name'], ops: ['C', 'U'], sev: 'blocking', when: ['save', 'import'], test: r => !r.name },
    { id: 'R-OUT-002', table: 'outlet', name: E('Outlet code must be unique', 'Mã điểm bán không được trùng'), check: 'uniqueness', kind: 'validation', fields: ['code'], ops: ['C', 'U'], sev: 'blocking', when: ['save', 'import'], test: (r, all) => all.filter(x => x.code === r.code).length > 1 },
    { id: 'R-OUT-003', table: 'outlet', name: E('Phone must be a valid Vietnamese number', 'Số điện thoại phải đúng định dạng Việt Nam'), check: 'validity', kind: 'validation', fields: ['phone'], ops: ['C', 'U'], sev: 'warning', when: ['save', 'import'], test: r => !!r.phone && !validPhone(r.phone) },
    { id: 'R-OUT-004', table: 'outlet', name: E('Coordinates must be inside Vietnam', 'Tọa độ phải nằm trong lãnh thổ Việt Nam'), check: 'validity', kind: 'validation', fields: ['lat', 'lng'], ops: ['C', 'U'], sev: 'blocking', when: ['save', 'import'], test: r => r.lat !== '' && r.lat != null && (+r.lat < 8 || +r.lat > 23.5 || +r.lng < 102 || +r.lng > 110) },
    { id: 'R-OUT-005', table: 'outlet', name: E('Sales channel must exist and be in use', 'Kênh bán phải tồn tại và đang sử dụng'), check: 'consistency', kind: 'validation', fields: ['channel'], ops: ['C', 'U'], sev: 'blocking', when: ['save', 'import'], test: r => { const c = channel.find(x => x.code === r.channel); return !c || !c.active; } },
    { id: 'R-OUT-006', table: 'outlet', name: E('Outlet type must match the sales channel', 'Loại điểm bán phải phù hợp với kênh bán'), check: 'consistency', kind: 'validation', fields: ['type', 'channel'], ops: ['C', 'U'], sev: 'warning', when: ['save', 'import'], test: r => (['cafe', 'restaurant'].includes(r.type) && r.channel !== 'HORECA') || (r.type === 'canteen' && r.channel !== 'SCH') },
    { id: 'R-OUT-007', table: 'outlet', name: E('Active outlets must have a phone number', 'Điểm bán đang hoạt động phải có số điện thoại'), check: 'completeness', kind: 'validation', fields: ['phone'], ops: ['C', 'U'], sev: 'warning', when: ['save', 'import'], test: r => r.state === 'active' && !r.phone },
    { id: 'R-OUT-008', table: 'outlet', name: E('Outlets with change requests cannot be deleted', 'Không được xóa điểm bán đang có yêu cầu thay đổi'), check: 'consistency', kind: 'validation', fields: [], ops: ['D'], sev: 'blocking', when: ['save'], test: null },
    { id: 'R-OUT-009', table: 'outlet', name: E('Only Draft outlets can be deleted', 'Chỉ được xóa điểm bán ở trạng thái Nháp'), check: 'validity', kind: 'validation', fields: ['state'], ops: ['D'], sev: 'blocking', when: ['save'], test: null },
    { id: 'R-OUT-010', table: 'outlet', name: E('Closed outlets must not have open change requests', 'Điểm bán đã đóng không được có yêu cầu đang mở'), check: 'consistency', kind: 'dq', fields: ['state'], ops: [], sev: 'warning', when: ['scheduled'], test: r => r.state === 'closed' && outlet_change_request.some(c => c.outlet === r._id && c.status === 'submitted') },
    { id: 'R-OCR-001', table: 'outlet_change_request', name: E('Requested value is required', 'Giá trị đề xuất là bắt buộc'), check: 'completeness', kind: 'dq', fields: ['requested'], ops: [], sev: 'warning', when: ['ingest', 'scheduled'], test: r => !r.requested },
    { id: 'R-OCR-002', table: 'outlet_change_request', name: E('Request must refer to an existing outlet', 'Yêu cầu phải gắn với một điểm bán có thật'), check: 'consistency', kind: 'dq', fields: ['outlet'], ops: [], sev: 'blocking', when: ['ingest', 'scheduled'], test: r => !outlet.find(o => o._id === r.outlet) },
    { id: 'R-OCR-003', table: 'outlet_change_request', name: E('Request number must be unique', 'Số yêu cầu không được trùng'), check: 'uniqueness', kind: 'dq', fields: ['code'], ops: [], sev: 'blocking', when: ['ingest'], test: (r, all) => all.filter(x => x.code === r.code).length > 1 },
    { id: 'R-CH-001', table: 'channel', name: E('Channel code must be unique', 'Mã kênh không được trùng'), check: 'uniqueness', kind: 'validation', fields: ['code'], ops: ['C', 'U'], sev: 'blocking', when: ['save', 'import'], test: (r, all) => all.filter(x => x.code === r.code).length > 1 },
    { id: 'R-CH-002', table: 'channel', name: E('Channel name required in Vietnamese and English', 'Tên kênh bắt buộc bằng tiếng Việt và tiếng Anh'), check: 'completeness', kind: 'validation', fields: ['name'], ops: ['C', 'U'], sev: 'blocking', when: ['save', 'import'], test: r => !r.name || !r.name.vi || !r.name.en },
    { id: 'R-CH-003', table: 'channel', name: E('Channels in use cannot be deleted', 'Không được xóa kênh đang được sử dụng'), check: 'consistency', kind: 'validation', fields: [], ops: ['D'], sev: 'blocking', when: ['save'], test: null },
    { id: 'R-LD-001', table: 'outlet_landing', name: E('Channel code must exist in Sales channels', 'Mã kênh phải có trong danh mục Kênh bán'), check: 'validity', kind: 'dq', fields: ['chan_code'], ops: [], sev: 'warning', when: ['ingest'], test: r => !channel.find(c => c.code === r.chan_code) },
  ];

  /* ---------- DG-02 matching ---------- */
  const MATCH = {
    version: 3, threshold: 0.85, runInCreate: true, updatedBy: 'Lê Hoàng Anh', updatedAt: '2026-11-12',
    fields: [{ k: 'name', method: 'fuzzy', w: 0.4 }, { k: 'address', method: 'fuzzy', w: 0.3 }, { k: 'phone', method: 'digits', w: 0.3 }],
  };
  const GROUPS = [
    { id: 'G-001', recs: ['o4', 'o5'], status: 'review', found: '2026-12-02 06:10' },
    { id: 'G-002', recs: ['o2', 'o14'], status: 'review', found: '2026-12-02 06:10' },
    { id: 'G-003', recs: ['o6', 'o16'], status: 'notdup', found: '2026-11-21 06:10', decidedBy: 'Nguyễn Thu Trang' },
  ];
  const MERGES = [
    { id: 'M-0007', survivor: 'o3', merged: { code: 'OUT-0013', name: 'Cửa hàng sữa Bình Minh 2', uoid: 'a0000000-0000-4000-8000-000000000099' }, by: 'Nguyễn Thu Trang', approvedBy: 'Trần Minh Đức', at: '2026-11-20 10:42', relinked: 1, undone: false },
    { id: 'M-0006', survivor: 'o10', merged: { code: 'OUT-0099', name: 'Mẹ & Bé An Khang (cũ)', uoid: 'a0000000-0000-4000-8000-000000000098' }, by: 'Phạm Quốc Bảo', approvedBy: 'Trần Minh Đức', at: '2026-11-02 15:10', relinked: 2, undone: true, undoneAt: '2026-11-03 09:00' },
  ];

  /* ---------- DG-06 datasets & snapshots ---------- */
  const DATASETS = [{
    id: 'DS-01', name: E('Outlet network', 'Mạng lưới điểm bán'), root: 'outlet',
    related: [{ t: 'channel', dir: 'parent', via: E('each outlet points to its sales channel', 'mỗi điểm bán trỏ tới kênh bán') },
      { t: 'outlet_change_request', dir: 'child', via: E('each change request points to an outlet', 'mỗi yêu cầu trỏ tới một điểm bán') }],
  }];
  const SNAPS = [
    { id: 'S-0012', label: E('Before December DMS import', 'Trước đợt nhập DMS tháng 12'), at: '2026-11-30 22:00', by: 'Nguyễn Thu Trang', counts: { outlet: 16, channel: 5, outlet_change_request: 5 } },
    { id: 'S-0011', label: E('Mid-month checkpoint', 'Mốc giữa tháng'), at: '2026-11-15 22:00', by: 'System (scheduled)', counts: { outlet: 15, channel: 5, outlet_change_request: 3 } },
    { id: 'S-0010', label: E('October month-end', 'Chốt cuối tháng 10'), at: '2026-10-31 22:00', by: 'System (scheduled)', counts: { outlet: 12, channel: 4, outlet_change_request: 2 } },
  ];

  /* ---------- E7 promotion to Production ----------
     PROMOTE: per data model, the space changes are promoted from and the Production space they go to.
     TARGETS: the database bound to each Production space (E7-02: no binding → Push is blocked).
     RELEASES: promotion history (who, when, what, override reason, rollback snapshot). */
  const PROMOTE = { enterprise: { from: 'prep', to: 'prod' }, oem: { from: 'oem-test', to: 'oem-prod' } };
  const TARGETS = {
    prod: { bound: true, db: 'hnm_ods_prod', host: 'pg-prod-01.hanoimilk.local', checked: '2026-12-03 06:00' },
    'oem-prod': { bound: false },
  };
  const RELEASES = [
    { id: 'PR-0007', at: '2026-11-20 18:00', by: 'Vũ Đức Minh', from: 'prep', to: 'prod', changes: ['CH-1021', 'CH-1024', 'CH-1027'], excluded: 0, override: null, snap: 'S-0011' },
    { id: 'PR-0006', at: '2026-11-06 18:00', by: 'Lê Hoàng Anh', from: 'prep', to: 'prod', changes: ['CH-1012', 'CH-1015'], excluded: 0, override: null, snap: 'S-0010' },
  ];

  /* ---------- DG-07 approvals ---------- */
  const INBOX = [
    { id: 'CH-1042', kind: 'update', table: 'outlet', rec: 'o3', by: 'steward', at: '2026-12-03 09:12', title: E('Correct outlet address', 'Sửa địa chỉ điểm bán'),
      changes: [['address', '5 Trần Duy Hưng', '5A Trần Duy Hưng']], val: { b: 0, w: 0 }, status: 'awaiting', reason: E('Matches DMS request OCR-0002, confirmed by phone.', 'Khớp yêu cầu DMS OCR-0002, đã xác nhận qua điện thoại.') },
    { id: 'CH-1041', kind: 'create', table: 'outlet', rec: 'o5', by: 'steward', at: '2026-12-02 16:40', title: E('New outlet', 'Điểm bán mới'),
      val: { b: 0, w: 0 }, status: 'awaiting', dup: E('Possible duplicate of OUT-0004 Tạp hóa Hoa Mai. Requester chose “Not a duplicate”: different owner signature at the same address.', 'Có thể trùng với OUT-0004 Tạp hóa Hoa Mai. Người đề nghị chọn “Không trùng”: chủ cửa hàng khác tại cùng địa chỉ.') },
    { id: 'CH-1040', kind: 'import', table: 'outlet', by: 'steward', at: '2026-12-01 08:05', title: E('Import outlet_import_2026-12-01.xlsx', 'Nhập tệp outlet_import_2026-12-01.xlsx'),
      summary: E('18 updates · 5 new outlets · 3 rows with warnings · 1 row rejected', '18 cập nhật · 5 điểm bán mới · 3 dòng có cảnh báo · 1 dòng bị loại'), val: { b: 0, w: 3 }, status: 'awaiting' },
    { id: 'CH-1039', kind: 'config', table: 'outlet', by: 'admin', at: '2026-11-30 14:20', title: E('Matching rules v3 → v4', 'Quy tắc so khớp v3 → v4'),
      changes: [['Score threshold', '0.85', '0.82'], ['Match fields', 'Name, Address, Phone', 'Name, Address, Phone, Ward']], val: { b: 0, w: 0 }, status: 'awaiting' },
    { id: 'CH-1038', kind: 'update', table: 'channel', rec: 'c5', by: 'approver', at: '2026-11-29 11:00', title: E('Update channel description', 'Cập nhật mô tả kênh'),
      changes: [['desc', 'Online marketplaces', 'Online marketplaces and social commerce']], val: { b: 0, w: 0 }, status: 'awaiting' },
    { id: 'CH-1035', kind: 'update', table: 'outlet', rec: 'o16', by: 'steward', at: '2026-11-28 10:30', title: E('Change outlet type', 'Đổi loại điểm bán'),
      changes: [['type', 'Café', 'School canteen']], val: { b: 0, w: 0 }, status: 'rejected', decidedBy: 'Trần Minh Đức', decidedAt: '2026-11-28 14:02',
      note: E('It is a café inside the campus. Keep type Café and move it to the HORECA channel instead.', 'Đây là quán cà phê trong khuôn viên trường. Giữ loại Quán cà phê và chuyển sang kênh HORECA.') },
    { id: 'CH-1030', kind: 'update', table: 'outlet', rec: 'o2', by: 'steward', at: '2026-11-25 09:00', title: E('Update owner name', 'Cập nhật tên chủ cửa hàng'),
      changes: [['owner', 'Trần T. Bình', 'Trần Thị Bình']], val: { b: 0, w: 0 }, status: 'approved', decidedBy: 'Trần Minh Đức', decidedAt: '2026-11-25 11:20' },
  ];

  const CORRECTIONS = [
    { id: 'CR-0011', table: 'outlet_change_request', rec: 'cr2', field: 'requested', from: '5A Trần Duy Hưng, Trung Hòa', to: '5A Trần Duy Hưng, P. Trung Hòa, Q. Cầu Giấy',
      reason: 'District missing from the requested address.', by: 'Nguyễn Thu Trang', origin: 'records', status: 'ack', at: '2026-11-26 10:15' },
    { id: 'CR-0010', table: 'outlet_change_request', rec: 'cr6', field: 'requested', from: 'Mở lại từ 15/12/2026', to: 'Mở lại từ 15/12/2026 – cần xác nhận chủ mới',
      reason: 'Reopening needs the new owner confirmed.', by: 'Phạm Quốc Bảo', origin: 'R-OCR-001', status: 'fixed', at: '2026-11-21 08:40' },
  ];

  /* ---------- DG-03 mapping ---------- */
  const MAPPINGS = [
    { id: 'MAP-01', name: E('DMS outlets → ODS outlets', 'Điểm bán DMS → Điểm bán ODS'), src: 'outlet_landing', tgt: 'outlet', card: '1-1', status: 'active', last: '2026-12-01 06:15',
      rows: [
        { tgt: 'code', how: 'generate', src: [], note: E('Next code OUT-#### for new outlets; existing outlets keep theirs', 'Mã OUT-#### tiếp theo cho điểm bán mới; điểm bán đã có giữ nguyên mã') },
        { tgt: 'name', how: 'clean', src: ['shop_name'] },
        { tgt: 'address', how: 'clean', src: ['addr'] },
        { tgt: 'channel', how: 'lookup', src: ['chan_code'], note: E('Look up Sales channel by code', 'Tra cứu Kênh bán theo mã') },
        { tgt: 'phone', how: 'phone', src: ['phone'] },
        { tgt: 'type', how: 'default', src: [], val: 'grocery' },
        { tgt: 'state', how: 'default', src: [], val: 'draft' },
      ] },
    { id: 'MAP-02', name: E('ERP channels → ODS channels', 'Kênh ERP → Kênh ODS'), src: 'outlet_landing', tgt: 'channel', card: '1-1', status: 'draft', last: '—', rows: [] },
  ];
  const RUNS = [
    { id: 'RUN-0031', map: 'MAP-01', at: '2026-12-01 06:15', rows: 6, created: 2, updated: 3, same: 1, rejected: 0 },
    { id: 'RUN-0030', map: 'MAP-01', at: '2026-11-28 06:15', rows: 9, created: 1, updated: 4, same: 4, rejected: 0 },
    { id: 'RUN-0029', map: 'MAP-01', at: '2026-11-25 06:15', rows: 9, created: 0, updated: 0, same: 9, rejected: 0 },
  ];

  /* ---------- Vietnamese UI strings (keyed by the English text) ---------- */
  const VI = {
    'Data model': 'Mô hình dữ liệu', 'Data space': 'Không gian dữ liệu', 'Current context': 'Ngữ cảnh hiện tại',
    'Approvals': 'Phê duyệt', 'My requests': 'Yêu cầu của tôi', 'Design notes': 'Ghi chú thiết kế',
    'Semantic tree': 'Cây ngữ nghĩa', 'All': 'Tất cả', 'Master': 'Dữ liệu chủ', 'Reference': 'Tham chiếu', 'Operational': 'Nghiệp vụ',
    'Search packages or tables…': 'Tìm gói hoặc bảng…', 'Workspace': 'Không gian làm việc', 'Data movement': 'Di chuyển dữ liệu',
    'Snapshots': 'Ảnh chụp dữ liệu', 'Administration': 'Quản trị', 'No access': 'Không có quyền',
    'Master data': 'Dữ liệu chủ', 'Reference data': 'Dữ liệu tham chiếu', 'Operational data': 'Dữ liệu nghiệp vụ', 'Landing': 'Landing',
    'Records': 'Bản ghi', 'Correction requests': 'Yêu cầu chỉnh sửa', 'Data quality': 'Chất lượng dữ liệu', 'History': 'Lịch sử',
    'Duplicates': 'Trùng lặp', 'Import': 'Nhập dữ liệu', 'Export': 'Xuất dữ liệu', 'Rules': 'Quy tắc', 'Editable fields by state': 'Trường được sửa theo trạng thái',
    'Table settings': 'Cấu hình bảng', 'records': 'bản ghi', 'Search by code, name, address…': 'Tìm theo mã, tên, địa chỉ…',
    'Any state': 'Mọi trạng thái', 'Any status': 'Mọi tình trạng', 'With issues only': 'Chỉ bản ghi có lỗi', 'Columns': 'Cột',
    'New': 'Thêm', 'Request a correction': 'Yêu cầu chỉnh sửa', 'Status': 'Tình trạng', 'Showing': 'Hiển thị', 'of': 'trên',
    'Tip: double-click a row to edit it.': 'Mẹo: nhấp đúp vào một dòng để sửa.', 'Reset': 'Đặt lại', 'Shown': 'Đang hiện', 'Hidden': 'Đang ẩn',
    'Drag or use the arrows to reorder.': 'Kéo thả hoặc dùng mũi tên để đổi thứ tự.', 'Your column layout is saved for this table.': 'Bố cục cột của bạn được lưu cho bảng này.',
    'Missing': 'Thiếu', 'Details': 'Chi tiết', 'Related': 'Liên quan', 'Quality': 'Chất lượng', 'Edit': 'Sửa',
    'Select a row to see its details, related records and history.': 'Chọn một dòng để xem chi tiết, bản ghi liên quan và lịch sử.',
    'Technical identifiers': 'Định danh kỹ thuật', 'Admin only': 'Chỉ quản trị', 'Show technical identifiers': 'Hiện định danh kỹ thuật',
    'Editable in ODS': 'Sửa trực tiếp trên ODS', 'Read-only · owned by': 'Chỉ đọc · thuộc sở hữu của', 'Loaded by integration': 'Nạp bởi tích hợp',
    'Your access': 'Quyền của bạn', 'Edit & submit': 'Sửa & gửi duyệt', 'Review & approve': 'Xem xét & phê duyệt', 'Configure': 'Cấu hình', 'View only': 'Chỉ xem',
    'Cancel': 'Hủy', 'Close': 'Đóng', 'Save draft': 'Lưu bản nháp', 'Validate': 'Kiểm tra', 'Submit for approval': 'Gửi phê duyệt',
    'Draft change': 'Bản nháp thay đổi', 'Publish': 'Xuất bản', 'Back to edit': 'Quay lại sửa', 'Possible duplicates': 'Có thể trùng lặp',
    'Not a duplicate — continue': 'Không trùng — tiếp tục', 'Open existing outlet instead': 'Mở điểm bán đã có', 'Validation results': 'Kết quả kiểm tra',
    'Blocking': 'Chặn', 'Warning': 'Cảnh báo', 'Passed': 'Đạt', 'Approve & publish': 'Duyệt & xuất bản', 'Reject': 'Từ chối',
    'Completeness': 'Đầy đủ', 'Uniqueness': 'Duy nhất', 'Consistency': 'Nhất quán', 'Validity': 'Hợp lệ', 'Fix': 'Sửa lỗi',
    'Records affected': 'Bản ghi bị ảnh hưởng', 'Rule': 'Quy tắc', 'Check': 'Kiểm tra', 'Severity': 'Mức độ', 'Field': 'Trường',
    'Run checks now': 'Chạy kiểm tra ngay', 'Overall score': 'Điểm tổng', 'No issues': 'Không có lỗi', 'Back to data quality': 'Quay lại chất lượng dữ liệu',
    'Active': 'Hoạt động', 'Inactive': 'Ngừng dùng', 'Open': 'Mở', 'Approved': 'Đã duyệt', 'Rejected': 'Bị từ chối', 'Awaiting': 'Chờ duyệt',
    'Requested by': 'Người đề nghị', 'Submitted': 'Đã gửi', 'Current value': 'Giá trị hiện tại', 'Proposed value': 'Giá trị đề xuất', 'Reason': 'Lý do',
    'Send to': 'Gửi tới', 'Send correction request': 'Gửi yêu cầu chỉnh sửa', 'Candidates': 'Ứng viên', 'Merge history': 'Lịch sử hợp nhất', 'Matching rules': 'Quy tắc so khớp',
    'Undo merge': 'Hoàn tác hợp nhất', 'Not duplicates': 'Không trùng', 'Merge — send for approval': 'Hợp nhất — gửi duyệt', 'Survivor': 'Bản ghi giữ lại',
    'Compare': 'So sánh', 'Version': 'Phiên bản', 'Changed by': 'Người thay đổi', 'Valid from': 'Hiệu lực từ', 'Valid to': 'Hiệu lực đến', 'current': 'hiện tại',
    'Next': 'Tiếp', 'Back': 'Quay lại', 'Download': 'Tải xuống', 'Rows': 'Dòng', 'Format': 'Định dạng', 'Language of headers': 'Ngôn ngữ tiêu đề',
    'Linked records shown as': 'Hiển thị bản ghi liên kết dạng', 'Label': 'Nhãn', 'Code': 'Mã', 'Both': 'Cả hai', 'Preview': 'Xem trước',
    'Operations': 'Thao tác', 'Create': 'Tạo', 'Update': 'Cập nhật', 'Delete': 'Xóa', 'Type': 'Loại', 'Runs': 'Thời điểm chạy', 'Open issues': 'Lỗi đang mở',
    'Validation rule': 'Quy tắc kiểm tra', 'Quality control': 'Kiểm soát chất lượng', 'New rule': 'Quy tắc mới', 'Save': 'Lưu',
    'Source table': 'Bảng nguồn', 'Target table': 'Bảng đích', 'Run mapping': 'Chạy ánh xạ', 'Run history': 'Lịch sử chạy',
    'Restore': 'Khôi phục', 'Create snapshot': 'Tạo ảnh chụp', 'Tables & ownership': 'Bảng & quyền sở hữu', 'Workflow': 'Quy trình', 'Roles & access': 'Vai trò & quyền',
    'Draft': 'Nháp', 'Suspended': 'Tạm ngưng', 'Closed': 'Đã đóng', 'Editable': 'Được sửa', 'Locked': 'Khóa',
    'Locked while the outlet is': 'Bị khóa khi điểm bán đang ở trạng thái', 'Fill sample values': 'Điền dữ liệu mẫu',
    'No likely duplicates so far.': 'Chưa thấy bản ghi trùng.', 'Checked on name, address and phone.': 'So khớp theo tên, địa chỉ và số điện thoại.',
    'Changes': 'Thay đổi', 'Comment': 'Nhận xét', 'You cannot approve your own change (four-eyes rule).': 'Bạn không thể tự duyệt thay đổi của mình (nguyên tắc bốn mắt).',
    'Nothing selected': 'Chưa chọn mục nào', 'Published to': 'Đã xuất bản vào', 'Sent for approval': 'Đã gửi phê duyệt',
  };

  return { E, ROLES, USERS, MODELS, SPACES, PACKAGES, ENUMS, STATUS, TABLES, records, RULES, MATCH, GROUPS, MERGES, DATASETS, SNAPS, PROMOTE, TARGETS, RELEASES, INBOX, CORRECTIONS, MAPPINGS, RUNS, VI, validPhone };
})();
