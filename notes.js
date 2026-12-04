/* Design notes drawer: per screen, which of Pierre's red comments it answers and what the CDM/LDM must provide.
   d1 = UAT-ODS-DG01-08_05_02-2026-10-14, d2 = UAT-ODS-DG06_03_04_07_09_10 & General-2026-10-15 */
'use strict';
(() => {
  const E = (en, vi) => ({ en, vi });
  const P = (src, q, en, vi) => ({ src, q, how: E(en, vi) });
  const d1 = s => 'Deck DG01-08-05-02 · slide ' + s, d2 = s => 'Deck DG06-03-04-07-09-10 · slide ' + s;

  window.DSW_NOTES = {
    shell: {
      title: E('Workbench shell', 'Khung Workbench'), dg: E('All functions · navigation and context', 'Mọi chức năng · điều hướng và ngữ cảnh'),
      pierre: [
        P(d1(3), 'Must follow the Semantic Tree → Root Package structure.', 'The left tree is Data Model → Root Package → Table, read from the Business Glossary. Category chips filter it; tables without access show a lock.', 'Cây bên trái là Mô hình dữ liệu → Gói gốc → Bảng, đọc từ Business Glossary. Có thể lọc theo loại; bảng không có quyền hiển thị khóa.'),
        P(d1(4), 'The menu structure gives me the impression that this UI is intended to facilitate feature testing…', 'There is no DG-01…DG-10 dropdown. Functions appear as tabs on the table (Records, Quality, History, Duplicates, Import, Export, Rules, State matrix, Settings) and only when the table category, ownership and role allow them.', 'Không còn menu DG-01…DG-10. Chức năng hiện thành tab của bảng và chỉ hiện khi loại bảng, quyền sở hữu và vai trò cho phép.'),
        P(d2(17), 'The UI should therefore provide two selectors: Data Model + Data Space…', 'Two selectors in the header; the Data Space list depends on the Data Model. The current context is always shown and colour-coded (Test blue, Preparation amber, Production green).', 'Hai bộ chọn trên đầu trang; danh sách Không gian dữ liệu phụ thuộc Mô hình. Ngữ cảnh hiện tại luôn hiển thị và có màu riêng.'),
        P(d1(7), 'Support a second language.', 'Every label, enum and message exists in Vietnamese and English; the VI/EN switch changes the whole UI, including exports.', 'Mọi nhãn, giá trị liệt kê và thông báo có tiếng Việt và tiếng Anh; nút VI/EN đổi toàn bộ giao diện, kể cả tệp xuất.'),
        P(d1(11), 'In the Business User version, UOIDs and OIDs should not be displayed.', 'Business users never see identifiers. Administrators can switch on “Technical IDs”, which shows the ODS UOID and each source OID in separate, labelled boxes.', 'Người dùng nghiệp vụ không thấy định danh. Quản trị viên có thể bật “Định danh kỹ thuật” để xem UOID (ODS) và OID (nguồn) ở hai ô riêng.'),
      ],
      ldm: 'DataModel(id, name, version) 1-N DataSpace(id, name, tone, deploymentTarget). RootPackage and Table category come from the Business Glossary; Table, Field, FK and labels from the Metadata Registry. UserRole(user, role, dataModel, dataSpace) decides the visible tree and tabs.',
    },
    records: {
      title: E('Records grid and detail panel', 'Lưới bản ghi và bảng chi tiết'), dg: E('DG-01 Data CRUD', 'DG-01 Thao tác dữ liệu'),
      pierre: [
        P(d1(6), 'Ability to customize the view: column order and column visibility (hide/show).', '“Columns” lets each user show, hide and drag columns into order. The layout is saved per user and per table, and Export reuses it.', '“Cột” cho phép ẩn/hiện và kéo thả thứ tự cột, lưu theo người dùng và bảng; chức năng Xuất dùng lại bố cục này.'),
        P(d1(11), 'In this UI, the selected row (Outlet 0003) is not highlighted.', 'The selected row has a tinted background and a green left bar, and stays in sync with the detail panel. Arrow keys move the selection.', 'Dòng đang chọn có nền nhạt và vạch xanh bên trái, đồng bộ với bảng chi tiết. Dùng phím mũi tên để di chuyển.'),
        P(d1(11), 'An alternative could be to have a dedicated link column for each relationship.', 'Each relationship is a column (e.g. “Change requests”) with a count; clicking it filters the related table. The detail panel lists the same links with a business label.', 'Mỗi quan hệ là một cột có số lượng; nhấp để lọc bảng liên quan. Bảng chi tiết hiển thị cùng các liên kết với nhãn nghiệp vụ.'),
        P(d1(6), 'How are foreign key (FK) relationships handled?', 'FK values are shown as readable chips (name + code) using a display template set per target table, never as a UOID.', 'Giá trị khóa ngoại hiển thị dạng nhãn đọc được (tên + mã) theo mẫu cấu hình cho bảng đích, không bao giờ là UOID.'),
        P(d1(11), 'Do these related records represent business foreign key (FK) relationships, or links to metadata…?', 'Only business relationships appear under “Related”. Workflow items (approvals, history) have their own tabs.', 'Chỉ quan hệ nghiệp vụ hiện ở mục “Liên quan”. Phê duyệt và lịch sử có tab riêng.'),
      ],
      ldm: 'Relationship(id, fromTable, fromField, toTable, label{vi,en}, inverseLabel{vi,en}, showAsColumn). FkDisplayTemplate(table, template: name|code|name_code). UserGridLayout(user, table, order[], hidden[]).',
      open: E('Confirm whether the column layout should also be shareable as a team default.', 'Cần chốt: bố cục cột có thể chia sẻ làm mặc định cho nhóm hay không.'),
    },
    edit: {
      title: E('Create / edit (3-step lifecycle)', 'Tạo / sửa (vòng đời 3 bước)'), dg: E('DG-01 · DG-02 · DG-08 · DG-09', 'DG-01 · DG-02 · DG-08 · DG-09'),
      pierre: [
        P(d1(8), 'What do the different environments, such as pre-production, correspond to?', 'Environments are the three Data Spaces (Test, Preparation, Production) in the header. Inside any space, a change first exists as a Draft change, then is validated and published in that same space. The old “Preproduction” step is now called Draft change so it cannot be confused with the Preparation space.', 'Môi trường là ba Không gian dữ liệu (Kiểm thử, Chuẩn bị, Sản xuất) ở thanh trên cùng. Trong mỗi không gian, thay đổi trước hết là Bản nháp thay đổi, sau đó được kiểm tra và xuất bản ngay trong không gian đó. Bước “Tiền sản xuất” cũ nay gọi là Bản nháp thay đổi để không nhầm với không gian Chuẩn bị.'),
        P(d1(9), 'Creation Timestamp / Created User Uoid fields in the form', 'System fields (timestamps, users, UOID, OIDs) are filled automatically and never appear in the form.', 'Các trường hệ thống (thời gian, người dùng, UOID, OID) được tự điền và không hiển thị trên biểu mẫu.'),
        P(d1(22), 'Matching and merging during CRUD operations should probably be a priority.', 'Duplicate matching runs while the steward types a new outlet. Likely matches are shown with a score; the steward opens the existing record or confirms it is different.', 'So khớp trùng lặp chạy ngay khi nhập điểm bán mới. Bản ghi có thể trùng hiển thị kèm điểm số; chuyên viên mở bản ghi cũ hoặc xác nhận là khác.'),
        P(d2(13), 'In the UI, each field should automatically become editable or read-only according to the current state…', 'Locked fields show a lock and the reason (“Locked while Suspended”). The same matrix is checked again on import and on approval.', 'Trường bị khóa có biểu tượng khóa và lý do. Ma trận này được kiểm tra lại khi nhập và khi phê duyệt.'),
      ],
      ldm: 'ChangeRequest(id, table, record UOID, op C/U/D, payload, status pending→validated→published/rejected, requestedBy, requestedAt). ValidationResult(change, rule, passed). MatchCandidate(change, record, score, decision).',
    },
    corr: {
      title: E('Correction request to the source', 'Yêu cầu chỉnh sửa gửi nguồn'), dg: E('DG-10 · ownership', 'DG-10 · quyền sở hữu'),
      pierre: [P(d2(14), 'Data correction must respect data ownership rules…', 'Source-owned operational data is read-only. The steward proposes a value and DSW sends a correction request to the owning system (DMS); the record changes only when DMS sends it back.', 'Dữ liệu vận hành do nguồn sở hữu chỉ đọc. Chuyên viên đề xuất giá trị, DSW gửi yêu cầu chỉnh sửa tới hệ thống sở hữu (DMS); bản ghi chỉ đổi khi DMS gửi lại.')],
      ldm: 'CorrectionRequest(id, table, record UOID, source system, field, current, proposed, reason, status sent/acknowledged/fixed, externalTicket).',
    },
    del: {
      title: E('Delete request', 'Yêu cầu xóa'), dg: E('DG-01 · DG-08 delete rules', 'DG-01 · DG-08 quy tắc xóa'),
      pierre: [P(d1(14), 'It would be better to distinguish between Create, Update and Delete operations.', 'Delete has its own rules (R-OUT-008, R-OUT-009) checked before the request is sent, and goes through approval like any change.', 'Xóa có quy tắc riêng (R-OUT-008, R-OUT-009), được kiểm tra trước khi gửi và cũng phải phê duyệt.')],
      ldm: 'Same ChangeRequest with op = D. History rows are kept; the Header is end-dated rather than physically removed.',
    },
    rule: {
      title: E('Rule detail', 'Chi tiết quy tắc'), dg: E('DG-08 Data Rules', 'DG-08 Quy tắc dữ liệu'),
      pierre: [P(d1(14), 'Do we have a rule ID?', 'Every rule has a stable ID (R-OUT-005), shown everywhere a rule fires: forms, import report, quality screen, approvals.', 'Mỗi quy tắc có mã cố định (R-OUT-005), hiển thị ở mọi nơi quy tắc được áp dụng.')],
      ldm: 'Rule(id, table, kind ui|validation|dq, check, fields[], ops[C,U,D], severity, when[], expression, version, status).',
    },
    undo: {
      title: E('Undo a merge', 'Hoàn tác hợp nhất'), dg: E('DG-02 Matching & merging', 'DG-02 So khớp & hợp nhất'),
      pierre: [P(d1(22), 'How are UOIDs managed after a merge, particularly for the merged (non-surviving) Object?', 'The retired UOID becomes an alias of the survivor, so old references still resolve. Undo restores the retired object and moves its relationships back; it also needs approval.', 'UOID bị ngừng trở thành bí danh của bản giữ lại nên tham chiếu cũ vẫn hợp lệ. Hoàn tác khôi phục đối tượng và chuyển lại quan hệ; cũng cần phê duyệt.')],
      ldm: 'Merge(id, survivor UOID, merged UOID, fieldPicks, relinked[], approvedBy, undoneBy). UoidAlias(alias UOID → survivor UOID, validFrom, validTo).',
    },
    requests: {
      title: E('Correction requests', 'Yêu cầu chỉnh sửa'), dg: E('DG-10 · source-owned data', 'DG-10 · dữ liệu do nguồn sở hữu'),
      pierre: [P(d2(12), 'As for operational data updates, these should remain under the control of the source systems…', 'Requests are tracked here (sent → acknowledged → fixed in DMS). DSW never edits the source-owned record itself.', 'Yêu cầu được theo dõi tại đây (đã gửi → đã nhận → đã sửa tại DMS). DSW không tự sửa bản ghi của nguồn.')],
      ldm: 'CorrectionRequest status history and the inbound feed that closes a request when the source change lands.',
    },
    quality: {
      title: E('Data quality', 'Chất lượng dữ liệu'), dg: E('DG-10 Data Quality', 'DG-10 Chất lượng dữ liệu'),
      pierre: [
        P(d2(14), 'For V1, we should limit the scope to four priority data quality controls…', 'The screen has exactly four checks: Completeness, Uniqueness, Consistency and Validity, each with a pass rate and the rules behind it.', 'Màn hình có đúng bốn kiểm tra: Đầy đủ, Duy nhất, Nhất quán và Hợp lệ, mỗi loại có tỷ lệ đạt và các quy tắc liên quan.'),
        P(d2(14), 'At least one of these controls should provide direct access to a data correction screen…', 'Every failing rule has “Fix”, which opens the correction screen filtered to the failing records.', 'Mỗi quy tắc không đạt có nút “Sửa”, mở màn hình sửa lọc sẵn các bản ghi lỗi.'),
      ],
      ldm: 'DqRun(id, table, at, scope). DqResult(run, rule, record UOID, passed). Aggregates per check type for the dashboard.',
    },
    'quality-fix': {
      title: E('Correction screen', 'Màn hình sửa lỗi'), dg: E('DG-10 · direct fix or correction request', 'DG-10 · sửa trực tiếp hoặc yêu cầu chỉnh sửa'),
      pierre: [P(d2(14), 'direct correction for authorized ODS-managed data, and correction requests for source-owned Operational Data.', 'For ODS-owned tables, values are edited inline, re-checked live and sent as one approval. For source-owned tables, the same screen creates correction requests instead.', 'Với bảng do ODS sở hữu, sửa trực tiếp, kiểm tra lại ngay và gửi một yêu cầu duyệt. Với bảng do nguồn sở hữu, màn hình tạo yêu cầu chỉnh sửa.')],
      ldm: 'ChangeRequest with origin = dq-fix and the DqResult rows it resolves.',
    },
    history: {
      title: E('Record history', 'Lịch sử bản ghi'), dg: E('DG-05 Data History', 'DG-05 Lịch sử dữ liệu'),
      pierre: [
        P(d1(17), 'Could you clarify the distinction between the History record identifier, the version number, and the temporal validity attributes…', 'Each version shows Valid from / Valid to. The version number is only a display order; each Living Data row keeps its own technical ID (hidden).', 'Mỗi phiên bản hiển thị Hiệu lực từ / đến. Số phiên bản chỉ để hiển thị; mỗi dòng Living Data có định danh kỹ thuật riêng (ẩn).'),
        P(d1(18), 'Could you confirm that each Living Data record contains a complete and autonomous snapshot…', 'Yes. Any two versions can be compared side by side because each holds all historised attributes.', 'Có. Có thể so sánh hai phiên bản bất kỳ vì mỗi phiên bản chứa đủ mọi thuộc tính lưu lịch sử.'),
        P(d1(19), 'Foreign keys between Objects should reference the stable UOID of the Header table…', 'Links always point to the Header. The history view resolves the linked label as it was at that date.', 'Liên kết luôn trỏ tới Header. Màn hình lịch sử hiển thị nhãn liên kết theo thời điểm đó.'),
      ],
      ldm: 'Header(UOID, created) 1-N LivingData(id, header UOID, validFrom, validTo, changedBy, changeRequest, all historised attributes). Historised attribute list is per table (configurable); the mechanism is fixed.',
    },
    duplicates: {
      title: E('Duplicates and merging', 'Trùng lặp và hợp nhất'), dg: E('DG-02 Matching & merging', 'DG-02 So khớp & hợp nhất'),
      pierre: [
        P(d1(22), 'The key points to investigate include: the environment…, the impact on historical data, the ability to undo a merge…', 'Merges run in the current Data Space and go through approval. The survivor gets a new history version; the retired record keeps its history. Every merge can be undone.', 'Hợp nhất chạy trong Không gian dữ liệu hiện tại và phải phê duyệt. Bản giữ lại có phiên bản lịch sử mới; bản bị ngừng giữ lịch sử. Mọi lần hợp nhất đều hoàn tác được.'),
        P(d1(22), '…relationship management, and the integration of matching and merging into the Create process.', 'Related records (change requests) are moved to the survivor and counted. The same matching rules run during Create.', 'Bản ghi liên quan được chuyển sang bản giữ lại và được đếm. Cùng quy tắc so khớp chạy khi Tạo mới.'),
      ],
      ldm: 'MatchRuleSet(version, threshold, fields[{field, method, weight}], status). DuplicateGroup(id, records[], score, status review|notdup|merging|merged). Merge and UoidAlias as in “Undo a merge”.',
      open: E('Use of AI for matching is left for V2; the rules here are deterministic and explainable.', 'Dùng AI để so khớp để dành cho V2; quy tắc ở đây xác định và giải thích được.'),
    },
    import: {
      title: E('Import', 'Nhập dữ liệu'), dg: E('DG-04 Import', 'DG-04 Nhập dữ liệu'),
      pierre: [
        P(d2(7), 'Why is the Import function located on the same screen as the Export function?', 'Import and Export are separate tabs. Import is a 4-step wizard and only appears for ODS-owned tables and roles that can write.', 'Nhập và Xuất là hai tab riêng. Nhập là trình hướng dẫn 4 bước và chỉ hiện với bảng do ODS sở hữu và vai trò được ghi.'),
        P(d2(8), 'I do not understand why updating an existing ODS record by UOID requires a natural_key_column…', 'Rows find existing records by business key or by source OID, chosen in step 1. The UOID is never in the file and never typed.', 'Dòng tìm bản ghi đã có theo khóa nghiệp vụ hoặc OID nguồn, chọn ở bước 1. UOID không có trong tệp và không phải nhập.'),
        P(d2(9), 'Could you clarify why WARNING-level rules are blocking the import process…', 'Only blocking rules reject a row. Warnings are imported, listed per row and shown to the approver.', 'Chỉ lỗi chặn mới loại dòng. Cảnh báo vẫn được nhập, liệt kê theo dòng và hiển thị cho người duyệt.'),
      ],
      ldm: 'ImportJob(id, table, file, matchKey code|sourceOid, columnMap, status). ImportRow(job, rowNo, result new|update|same|rejected, record UOID, messages[{rule, severity}]). One ChangeRequest per job.',
    },
    export: {
      title: E('Export', 'Xuất dữ liệu'), dg: E('DG-04 Export', 'DG-04 Xuất dữ liệu'),
      pierre: [
        P(d2(7), 'Why is the Import function located on the same screen as the Export function?', 'Export is its own tab, available to every role. It follows the user’s column layout and language; linked records can be exported as label, code or both.', 'Xuất là tab riêng cho mọi vai trò, theo bố cục cột và ngôn ngữ của người dùng; liên kết xuất theo nhãn, mã hoặc cả hai.'),
        P(d1(11), 'In the Business User version, UOIDs and OIDs should not be displayed.', 'UOIDs are never exported. Source OIDs are an option for administrators only.', 'Không bao giờ xuất UOID. OID nguồn chỉ là tùy chọn cho quản trị viên.'),
      ],
      ldm: 'ExportJob(id, user, table, dataSpace, scope, columns[], headerLang, fkFormat, at) for audit.',
    },
    rules: {
      title: E('Rules', 'Quy tắc'), dg: E('DG-08 Data Rules', 'DG-08 Quy tắc dữ liệu'),
      pierre: [
        P(d1(14), 'It would be better to distinguish between Create, Update and Delete operations.', 'Each rule lists the operations it applies to (C, U, D) and can be filtered by them.', 'Mỗi quy tắc ghi rõ thao tác áp dụng (C, U, D) và có thể lọc theo đó.'),
        P(d1(15), 'We should distinguish between UI behavior rules, data validation rules, and data quality controls.', 'Rules are grouped by kind: validation (also enforced by the backend), data quality (run on sets) and UI behaviour (profile-dependent, V2).', 'Quy tắc được nhóm theo loại: kiểm tra (backend cũng áp dụng), chất lượng dữ liệu (chạy theo tập) và hành vi giao diện (theo hồ sơ, V2).'),
        P(d1(15), 'My initial view is that we need both entry points…', 'Table level is this tab. Field level is reachable from each field in Settings; profile-dependent mandatory fields are marked V2.', 'Cấp bảng là tab này. Cấp trường truy cập từ mỗi trường trong Cài đặt; trường bắt buộc theo hồ sơ đánh dấu V2.'),
      ],
      ldm: 'Rule as in “Rule detail”, plus RuleVersion(rule, version, approvedBy) and RuleResult for audit.',
    },
    states: {
      title: E('State matrix', 'Ma trận trạng thái'), dg: E('DG-09 Data State Value', 'DG-09 Giá trị trạng thái'),
      pierre: [
        P(d2(12), 'each table subject to state management… has a matrix that defines, for each field and each state value, a Boolean isUpdate…', 'The matrix is edited here: one row per field, one column per state. Changes go through approval.', 'Ma trận được chỉnh tại đây: mỗi dòng là một trường, mỗi cột là một trạng thái. Thay đổi phải phê duyệt.'),
        P(d2(13), 'The isUpdate configuration should drive both UI behavior and backend validation.', '“Preview as steward” shows exactly which fields lock in each state. Import and approval apply the same matrix.', '“Xem như chuyên viên” cho thấy trường nào bị khóa ở mỗi trạng thái. Nhập và phê duyệt áp dụng cùng ma trận.'),
      ],
      ldm: 'StateMatrix(table, stateField, version). StateMatrixCell(matrix, field, state, isUpdate, canDelete).',
    },
    settings: {
      title: E('Table settings', 'Cài đặt bảng'), dg: E('Labels · history · FK display', 'Nhãn · lịch sử · hiển thị khóa ngoại'),
      pierre: [
        P(d1(7), 'How are labels for foreign keys managed?', 'Each target table has a display template (name, code or both) used by every FK chip, export and import.', 'Mỗi bảng đích có mẫu hiển thị (tên, mã hoặc cả hai) dùng cho mọi nhãn khóa ngoại, xuất và nhập.'),
        P(d1(18), 'We should distinguish between configuring which attributes are historized and configuring the underlying historization mechanism itself.', 'Admins choose which attributes are historised. The mechanism (Header + Living Data) is fixed and shown as read-only.', 'Quản trị viên chọn thuộc tính lưu lịch sử. Cơ chế (Header + Living Data) cố định và chỉ hiển thị.'),
        P(d1(17), 'We have explicitly prohibited underscores in logical naming conventions.', 'The UI only shows business labels in both languages; physical names stay in the registry.', 'Giao diện chỉ hiển thị nhãn nghiệp vụ hai ngôn ngữ; tên vật lý nằm trong registry.'),
      ],
      ldm: 'FieldLabel(table, field, vi, en). HistorisedAttribute(table, field). Ownership(table, owner system, category) from the Business Glossary.',
    },
    inbox: {
      title: E('Approvals', 'Phê duyệt'), dg: E('DG-07 Data Workflow', 'DG-07 Quy trình dữ liệu'),
      pierre: [
        P(d2(11), 'I would like to understand the underlying conceptual and logical data models, particularly for governance statuses, authorized transitions, user roles, and workflow execution history.', 'One inbox for all change types (edits, creates, deletes, imports, merges, configuration). Each item shows the diff, validation results and duplicates. Nobody can approve their own change; a rejection needs a reason.', 'Một hộp duyệt cho mọi loại thay đổi. Mỗi mục hiển thị khác biệt, kết quả kiểm tra và trùng lặp. Không ai tự duyệt thay đổi của mình; từ chối phải có lý do.'),
      ],
      ldm: 'WorkflowStatus(pending, validated, clarify, published, rejected). Transition(from, to, role, fourEyes). WorkflowEvent(change, from, to, by, at, note).',
    },
    movement: {
      title: E('Data movement', 'Di chuyển dữ liệu'), dg: E('DG-03 Data Mapping & Moving', 'DG-03 Ánh xạ & di chuyển dữ liệu'),
      pierre: [
        P(d2(5), 'How can we identify the target table?', 'Source and target are shown as two cards with their category and owner. Each target field appears once, with the source fields and transformation that feed it.', 'Nguồn và đích hiển thị thành hai thẻ có loại và chủ sở hữu. Mỗi trường đích chỉ xuất hiện một lần cùng trường nguồn và phép biến đổi.'),
        P(d2(5), 'In V2, we should support data transfers between tables beyond simple 1-to-1 mappings…', 'The cardinality selector already shows 1-N, N-1 and N-P, disabled and marked V2, so the screen does not change later.', 'Bộ chọn bản số đã có 1-N, N-1 và N-P (tắt, đánh dấu V2) để màn hình không phải đổi sau này.'),
        P(d2(5), '…to distinguish between creating new Objects and updating existing ones, and to avoid duplicates during repeated executions?', 'Rows match by source OID (DMS id): known OIDs update, unknown ones create and are checked for duplicates. Re-running gives “no change”. Every run goes through approval.', 'Dòng so khớp theo OID nguồn (mã DMS): OID đã biết thì cập nhật, chưa biết thì tạo mới và kiểm tra trùng. Chạy lại cho kết quả “không đổi”. Mỗi lần chạy đều phải duyệt.'),
      ],
      ldm: 'Mapping(id, source table, target table, cardinality, status). MappingRow(mapping, target field, source fields[], transformation, value). MappingRun(id, mapping, at, counts) with SourceOid → UOID resolution.',
    },
    snapshots: {
      title: E('Snapshots', 'Ảnh chụp dữ liệu'), dg: E('DG-06 Data Versioning', 'DG-06 Phiên bản dữ liệu'),
      pierre: [
        P(d2(3), 'What is the concept of a Root Table?', 'A dataset has one root table and the tables linked to it (parent and child), shown as a diagram. A snapshot always freezes them together.', 'Tập dữ liệu có một bảng gốc và các bảng liên kết (cha, con), hiển thị dạng sơ đồ. Ảnh chụp luôn đóng băng chúng cùng lúc.'),
        P(d2(3), 'How does the snapshot restoration process ensure data consistency across related tables…', 'Restore covers all tables of the dataset at once, lands as one draft change and needs approval. The comparison panel shows what changed since the snapshot.', 'Khôi phục áp dụng cho mọi bảng của tập dữ liệu cùng lúc, thành một bản nháp thay đổi và cần phê duyệt. Bảng so sánh cho thấy thay đổi kể từ ảnh chụp.'),
        P(d2(3), 'How can we determine which execution environment we are currently working in…', 'The Data Model / Data Space context is shown in the header and inside every create, restore and approve dialog.', 'Ngữ cảnh Mô hình / Không gian dữ liệu hiển thị trên đầu trang và trong mọi hộp thoại tạo, khôi phục và phê duyệt.'),
      ],
      ldm: 'Dataset(id, root table, related[{table, relationship}]). Snapshot(id, dataset, dataSpace, label, at, by). SnapshotRow(snapshot, table, UOID, LivingData id) — pointing to history rows avoids copying data.',
      open: E('Changes made after the snapshot: restore is proposed as a new set of changes, so post-snapshot edits are visible in the diff before approval.', 'Thay đổi sau ảnh chụp: khôi phục được đề xuất như một tập thay đổi mới, nên các chỉnh sửa sau ảnh chụp hiện rõ trước khi duyệt.'),
    },
    snap: {
      title: E('Create snapshot', 'Tạo ảnh chụp'), dg: E('DG-06 Data Versioning', 'DG-06 Phiên bản dữ liệu'),
      pierre: [P(d2(3), 'Could you provide the CDM and LDM for the management of datasets and snapshots?', 'A snapshot only needs a label; dataset, Data Space and time are taken from the context.', 'Ảnh chụp chỉ cần nhãn; tập dữ liệu, không gian dữ liệu và thời điểm lấy từ ngữ cảnh.')],
      ldm: 'See Snapshots.',
    },
    admin: {
      title: E('Administration', 'Quản trị'), dg: E('Ownership · workflow · roles', 'Quyền sở hữu · quy trình · vai trò'),
      pierre: [
        P(d1(5), 'the data category (reference, master, operational) and Root Packages are defined in the Business Glossary.', 'Category and ownership are shown read-only here with their source; they drive which actions every screen offers.', 'Loại và quyền sở hữu hiển thị chỉ đọc kèm nguồn; chúng quyết định thao tác ở mọi màn hình.'),
        P(d2(16), 'The robustness of the implementation depends largely on the CDM and LDM supporting the governance functionalities.', 'Every admin screen maps to a configuration entity listed in these notes.', 'Mỗi màn hình quản trị tương ứng một thực thể cấu hình nêu trong các ghi chú này.'),
      ],
      ldm: 'Role(id), Permission(role, action, scope), WorkflowPolicy(fourEyes, warnNote, batchApproveReference).',
    },
  };
})();
