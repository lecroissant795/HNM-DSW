import { ScreenSpecNote } from '../types';

export const SCREEN_SPECS: Record<string, ScreenSpecNote> = {
  shell_and_grid: {
    id: 'shell_and_grid',
    title: {
      vi: 'App Shell, Điều hướng Semantic Tree & Lưới dữ liệu Master (DG-01)',
      en: 'App Shell, Semantic Tree Navigation & Master Data Grid (DG-01)',
    },
    dgBadge: 'Shell + DG-01',
    pierreComments: [
      '14/10 Slide 3 & 4: Replaces the DG-01..DG-10 feature-testing dropdown with Business Glossary Semantic Tree → Root Package (Bán hàng) → Table navigation and contextual workspace tabs.',
      '15/10 Slide 17: Provides dual Data Model + Data Space selectors (Enterprise / Test – Preparation – Production) with "Current context" permanently visible in the top bar.',
      '14/10 Slide 6, 7 & 11: Supports bilingual VI/EN labels, user-customizable column visibility & order, unmistakable active-row highlight, readable Foreign Key chips (e.g. Kênh truyền thống · CH-GT), and hides UOID/OID from business grids while separating ODS UOID vs Source OID in Technical Lineage.',
    ],
    cdmLdmConfig: [
      'Business Glossary (ESS/SEP): RootPackage (package_id, name_vi, name_en), BusinessConcept (concept_id, data_category IN [MASTER, REFERENCE, OPERATIONAL]).',
      'Metadata Registry: GovernedTableBinding (table_id, physical_schema_table, ownership_mode, writer_source_system), AttributeUiMetadata (column_name, label_vi, label_en, default_visible, default_order, fk_display_template).',
      'Identity Transcoding (ODS.Identity_Management & DTI.Metadata_Identity_Management): maps ODS Header UOID (UUID PK) ↔ Source_System + Source_OID + Is_Writer_System.',
    ],
  },
  operational_readonly: {
    id: 'operational_readonly',
    title: {
      vi: 'Dữ liệu Tác nghiệp Chỉ đọc & Yêu cầu sửa dữ liệu nguồn (DG-01 · Operational)',
      en: 'Read-Only Operational Grid & Source Correction Request (DG-01 · Operational)',
    },
    dgBadge: 'DG-01 · Ownership',
    pierreComments: [
      '14/10 Slide 12 & 15/10 Slides 12, 14: Enforces strict data ownership—Operational Data owned by an external source system (outlet_change_request → DMS) blocks direct ODS edits/imports and exposes "Request Source Correction" instead.',
      '14/10 Slide 11 & 12: Hides raw UUID Primary Keys from the business correction dialog (shows Business Code OCR-0002 + readable Outlet FK) while binding ODS UOID and DMS Source OID in the backend ticket payload.',
    ],
    cdmLdmConfig: [
      'LDM Table: dgp_governance.source_correction_request (ticket_id, target_table_id, header_uoid, source_system_code, source_oid, violated_rule_id, raised_by_module, steward_reason, ticket_status, created_by, created_at, resolved_at).',
      'Ownership Policy: MetadataRegistry.ownership_mode = SOURCE_OWNED disables CRUD/Import endpoints at both UI and API gateway layers.',
    ],
  },
  lifecycle_drawer: {
    id: 'lifecycle_drawer',
    title: {
      vi: 'Biểu mẫu Tạo/Sửa 3 bước: Preproduction → Validate → Publish (DG-01 / DG-02 / DG-09)',
      en: '3-Step Create/Edit Lifecycle Drawer: Preproduction → Validate → Publish',
    },
    dgBadge: 'DG-01 + DG-02 + DG-09',
    pierreComments: [
      '14/10 Slides 8–10: Clarifies Preproduction as a staged record draft buffer inside the active Data Space, hides system-generated UOID and creation_timestamp fields, and guides Stewards cleanly through Preproduction → Validate → Publish.',
      '14/10 Slide 22: Integrates live DG-02 Duplicate Matching directly into the Create flow before publication.',
      '15/10 Slides 12–13: Automatically locks/unlocks form inputs according to the record’s current state via the DG-09 isUpdate (Field × State) matrix.',
    ],
    cdmLdmConfig: [
      'LDM Staging Table: dgp_staging.record_change_set (changeset_id, data_space_id, target_table_id, target_uoid, operation_type, lifecycle_stage [PREPRODUCTION, VALIDATED, PENDING_APPROVAL, PUBLISHED, REJECTED], payload_jsonb, match_score_max, validation_report_jsonb).',
      'Runtime Hooks: Inline call to Matching Engine (DG-02), Rule Engine (DG-08 On-Create / On-Update), and State Matrix Resolver (DG-09 isUpdate).',
    ],
  },
  dg02_matching: {
    id: 'dg02_matching',
    title: {
      vi: 'Đối sánh Trùng lặp, Hợp nhất & Hoàn tác (DG-02)',
      en: 'Duplicate Matching, Golden Record Merge & Undo (DG-02)',
    },
    dgBadge: 'DG-02',
    pierreComments: [
      '14/10 Slide 21: Removes the arbitrary "Matching rules cannot be changed once saved" restriction—Admins can edit field weights, methods, and thresholds with versioned rule history.',
      '14/10 Slide 22: Preserves non-surviving UOID traceability in ODS.Identity_Management, automatically realigns child Foreign Keys (e.g. outlet_change_request.outlet_uoid) to the surviving Header UOID, and supports reviewing & Undoing a merge.',
    ],
    cdmLdmConfig: [
      'LDM Config: dgp_matching.match_rule_set (ruleset_id, table_id, threshold, version_no, is_active) + match_rule_field (field_name, comparator, weight).',
      'LDM Execution & Undo: dgp_matching.merge_ledger (merge_id, surviving_uoid, retired_uoid, pre_merge_header_snapshot, realigned_fk_manifest_jsonb, merged_by, undone_at) + ODS.Identity_Management redirect (retired_uoid → surviving_uoid).',
    ],
  },
  dg03_mapping: {
    id: 'dg03_mapping',
    title: {
      vi: 'Ánh xạ & Chuyển dữ liệu Đa chiều (DG-03)',
      en: 'Multi-Cardinality Data Mapping & Moving Studio (DG-03)',
    },
    dgBadge: 'DG-03',
    pierreComments: [
      '15/10 Slide 5 (Top/Right): Designed around Source Set → Transformation Graph → Target Set so V1 1-to-1 transfers (outlet_landing → outlet) extend seamlessly to 1-to-N, N-to-1, and N-to-P in V2 without redesigning the schema.',
      '15/10 Slide 5 (Bottom): Clearly displays Target Table(s), prevents duplicate target-field mapping rows, and explicitly defines UOID / Source_OID Upsert resolution via ODS.Identity_Management so repeated runs update existing Objects instead of creating duplicates.',
    ],
    cdmLdmConfig: [
      'LDM Graph Model: dgp_movement.mapping_spec (spec_id, cardinality_mode [1_1, 1_N, N_1, N_P]), mapping_source_node (node_id, table_id, filter_expr, join_role), mapping_target_node (node_id, table_id, identity_resolution_policy [IDENTITY_TABLE_UPSERT, NATURAL_KEY_MATCH]), mapping_field_edge (target_node_id, target_field, transform_type, source_bindings_jsonb — UNIQUE per target_node + target_field).',
    ],
  },
  dg04_export: {
    id: 'dg04_export',
    title: {
      vi: 'Xuất dữ liệu Bảng — Luồng Độc lập (DG-04A)',
      en: 'Dedicated Data Export Flow (DG-04A)',
    },
    dgBadge: 'DG-04 · Export',
    pierreComments: [
      '15/10 Slide 7 & 10: Separates Export completely from Import into its own dedicated, focused business workflow (inspired by EBX structured table export).',
      '14/10 Slide 11: Excludes technical UOID/OID columns by default for clean business reporting, with an explicit "Include ODS Round-Trip Key" option when exporting a spreadsheet intended for re-import.',
    ],
    cdmLdmConfig: [
      'LDM Audit: dgp_io.export_job_log (export_id, data_space_id, table_id, filter_criteria_jsonb, selected_columns, include_roundtrip_uoid, format [CSV, XLSX], row_count, exported_by, exported_at).',
    ],
  },
  dg04_import: {
    id: 'dg04_import',
    title: {
      vi: 'Nhập dữ liệu 5 bước — Phân tách Cảnh báo & Lỗi chặn (DG-04B)',
      en: 'Dedicated 5-Step Data Import Wizard (DG-04B)',
    },
    dgBadge: 'DG-04 · Import',
    pierreComments: [
      '15/10 Slide 7: Dedicated Import wizard separated from Export, available only on ODS-mastered tables.',
      '15/10 Slide 8: Updating existing ODS records by UOID works directly against the Header PK without requiring a natural_key_column workaround (and Business Users can alternatively match on Business Code).',
      '15/10 Slide 9: WARNING-severity rules DO NOT reject imported rows—only BLOCKING rules reject rows; rows with warnings are imported and logged as DG-10 Data Quality findings.',
    ],
    cdmLdmConfig: [
      'LDM Staging: dgp_io.import_batch (batch_id, data_space_id, target_table_id, match_key_mode [UOID, BUSINESS_CODE, SOURCE_OID], total_rows, blocking_rejected_rows, warning_accepted_rows, status) + import_batch_row_finding (row_num, rule_id, severity, action_taken [IMPORTED_WITH_WARNING, REJECTED]).',
    ],
  },
  dg05_history: {
    id: 'dg05_history',
    title: {
      vi: 'Lịch sử Bản ghi chuẩn Header + Living Data (DG-05)',
      en: 'Standardized Header + Living Data Record History (DG-05)',
    },
    dgBadge: 'DG-05',
    pierreComments: [
      '14/10 Slides 17–18: Locks ONE mandatory enterprise historisation architecture—Header + Living Data (autonomous full-record SCD2 snapshots)—removing the risky radio selector for None / Self-versioned / Custom table.',
      '14/10 Slide 17 & 19: Uses stable Living_ID + temporal timestamps (Valid_From / Valid_To) with chronologically derived sequence numbers (no redundant persisted version_no), and guarantees all Foreign Keys reference the Header UOID.',
      '14/10 Slide 18: Admin configuration only selects which business attributes are historised; logical UI labels never expose physical underscore column names.',
    ],
    cdmLdmConfig: [
      'ODS Pattern: <Entity> Header (uoid PK, business_code, created_at, created_by) + <Entity>_Living_Data (living_uoid PK, fk_header_uoid → Header.uoid, valid_from, valid_to, is_current, changed_by, change_reason, full snapshot of historised attributes).',
      'Metadata Config: dgp_history.historised_attribute_config (table_id, attribute_name, is_historised BOOLEAN) — mechanism fixed to HEADER_LIVING_SCD2.',
    ],
  },
  dg06_versioning: {
    id: 'dg06_versioning',
    title: {
      vi: 'Phiên bản Tập dữ liệu & Khôi phục Toàn vẹn Khóa ngoại (DG-06)',
      en: 'Multi-Table Dataset Snapshots & FK-Safe Restore (DG-06)',
    },
    dgBadge: 'DG-06',
    pierreComments: [
      '15/10 Slide 3: Explicitly defines a Dataset as a business domain unit anchored by Root Table(s) + closure of FK-referenced tables (e.g. outlet + channel), always scoped to the visible Data Model / Data Space.',
      '15/10 Slide 3: Adds a mandatory Pre-Restore Referential Integrity & Post-Snapshot Delta Check explaining how FKs and records modified after snapshot creation are reconciled before allowing restoration.',
    ],
    cdmLdmConfig: [
      'LDM Versioning: dgp_versioning.dataset_definition (dataset_id, data_model_id, name_vi, name_en) + dataset_table_member (dataset_id, table_id, member_role [ROOT, FK_REFERENCED]) + dataset_snapshot (snapshot_id, dataset_id, data_space_id, created_at, created_by, immutable_hash) + snapshot_restore_plan (plan_id, fk_orphan_count, post_snapshot_delta_policy).',
    ],
  },
  dg07_workflow: {
    id: 'dg07_workflow',
    title: {
      vi: 'Luồng Phê duyệt 4 mắt & Ma trận Chuyển trạng thái (DG-07)',
      en: 'Four-Eyes Approval Inbox & Workflow Transition Policy (DG-07)',
    },
    dgBadge: 'DG-07',
    pierreComments: [
      '15/10 Slide 11: Exposes the explicit conceptual/logical workflow model—Governance Statuses, Authorized Transitions, Role Separation (Steward ≠ Approver), and immutable Workflow Execution History—rather than hiding logic in opaque JSON.',
    ],
    cdmLdmConfig: [
      'LDM Workflow: dgp_workflow.workflow_definition (wf_id, table_id, operation_type), workflow_state (state_code), workflow_transition (transition_id, from_state, to_state, allowed_role, requires_comment), workflow_instance (instance_id, changeset_id, current_state) + workflow_event_log (event_id, instance_id, actor_id, actor_role, from_state, to_state, comment, occurred_at).',
    ],
  },
  dg08_rules: {
    id: 'dg08_rules',
    title: {
      vi: 'Quản lý Quy tắc Dữ liệu — Rule ID & Tách C/U/D (DG-08)',
      en: 'Data Rules Catalog & Builder — Rule ID & C/U/D Triggers (DG-08)',
    },
    dgBadge: 'DG-08',
    pierreComments: [
      '14/10 Slide 14: Assigns every rule an explicit, immutable Rule ID (e.g. RUL-OUT-001) and separates triggers into distinct Create, Update, and Delete operations.',
      '14/10 Slide 15: Provides both Field-level and Table-level entry points and distinguishes three architectural layers: UI Behavior Rules, Backend Data Validation Rules, and Set/Record Data Quality Controls.',
    ],
    cdmLdmConfig: [
      'LDM Rules: dgp_rules.governance_rule (rule_id PK, table_id, scope_type [FIELD, TABLE], target_attribute, rule_layer [UI_BEHAVIOR, BACKEND_VALIDATION, DQ_CONTROL], on_create BOOL, on_update BOOL, on_delete BOOL, at_ingestion BOOL, severity [BLOCKING, WARNING], expression_ast, owner_role).',
    ],
  },
  dg09_state_matrix: {
    id: 'dg09_state_matrix',
    title: {
      vi: 'Ma trận Khóa trường theo Trạng thái Bản ghi — isUpdate (DG-09)',
      en: 'Field × State Editability Matrix — isUpdate (DG-09 V1)',
    },
    dgBadge: 'DG-09 · V1 Matrix',
    pierreComments: [
      '15/10 Slides 12–13: Implements Pierre’s V1 design—an elementary, high-safety boolean matrix (Field × Record State → isUpdate) that automatically switches fields between editable and read-only in the UI and enforces the exact same constraint on backend API updates.',
    ],
    cdmLdmConfig: [
      'LDM State Matrix: dgp_state.table_state_model (table_id, state_attribute_name), table_state_value (table_id, state_code, label_vi, label_en), field_state_permission (table_id, attribute_name, state_code, is_update BOOLEAN, PRIMARY KEY (table_id, attribute_name, state_code)).',
    ],
  },
  dg10_quality: {
    id: 'dg10_quality',
    title: {
      vi: 'Bảng điều khiển 4 Chỉ số Chất lượng & Xử lý 1 chạm (DG-10)',
      en: '4-Check Data Quality Dashboard & Ownership-Aware Remediation (DG-10)',
    },
    dgBadge: 'DG-10 · 4 V1 Checks',
    pierreComments: [
      '15/10 Slide 14: Strictly scopes V1 to the 4 priority controls—Completeness, Uniqueness, Consistency, and Validity.',
      '15/10 Slide 14: Links violations directly to remediation while respecting data ownership: opens the 3-step Edit Drawer for ODS-managed Master/Reference data (outlet/channel), and opens the DMS Source Correction Request modal for source-owned Operational data (outlet_change_request).',
    ],
    cdmLdmConfig: [
      'LDM Quality: dgp_dq.dq_control_definition (control_id, dimension IN [COMPLETENESS, UNIQUENESS, CONSISTENCY, VALIDITY], linked_rule_id, table_id), dq_scan_run (scan_id, data_space_id, executed_at, overall_score), dq_violation_finding (finding_id, scan_id, control_id, header_uoid, violating_field, observed_value, remediation_status, linked_ticket_id).',
    ],
  },
  admin_registry: {
    id: 'admin_registry',
    title: {
      vi: 'Đồng bộ Từ điển Ngữ nghĩa (ESS) & Sổ đăng ký Siêu dữ liệu (Admin)',
      en: 'Business Glossary (ESS) & Metadata Registry Governance (Admin)',
    },
    dgBadge: 'Admin · Architecture',
    pierreComments: [
      '14/10 Slide 5 & 9: Reflects the Engage-Meta / VPP architecture split—Root Packages and Data Categories come from the Business Glossary, while physical PostgreSQL bindings, bilingual VI/EN UI labels, FK display templates, and Source System Writer/OID mappings live in the Metadata Registry & DTI.Metadata_Identity_Management.',
    ],
    cdmLdmConfig: [
      'Cross-Registry Contract: BusinessGlossary.Concept (concept_uri, root_package, data_category) ↔ MetadataRegistry.TableContract (table_id, concept_uri, pg_table, label_vi, label_en, fk_label_expr) ↔ DTI.Metadata_Identity_Management (metadata_id, ods_table, source_system, source_entity_table, source_oid_col, is_writer_system).',
    ],
  },
};
