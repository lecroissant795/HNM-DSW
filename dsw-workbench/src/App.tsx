import React, { useMemo, useState } from 'react';
import {
  ClockCounterClockwise,
  DownloadSimple,
  GitMerge,
  GridFour,
  ListChecks,
  ShieldCheck,
  Table,
  UploadSimple,
} from '@phosphor-icons/react';
import { AppShell } from './components/AppShell';
import { CreateEditDrawer } from './components/CreateEditDrawer';
import { DataGridWorkspace } from './components/DataGridWorkspace';
import { AdminRegistryView } from './components/dg/AdminRegistryView';
import { DG02MatchingView } from './components/dg/DG02MatchingView';
import { DG03MappingView } from './components/dg/DG03MappingView';
import { DG04ExportView, DG04ImportView } from './components/dg/DG04ExportImportViews';
import { DG05HistoryView, DG06VersioningView } from './components/dg/DG05AndDG06Views';
import { DG07WorkflowView } from './components/dg/DG07WorkflowView';
import { DG08RulesView, DG09StateMatrixView } from './components/dg/DG08AndDG09Views';
import { DG10QualityView } from './components/dg/DG10QualityView';
import { CategoryOwnershipBanner, Step3ArchitectureNoteCard } from './components/SharedPrimitives';
import {
  DATA_MODELS,
  INITIAL_APPROVALS,
  INITIAL_CHANNELS,
  INITIAL_HISTORISED_FIELDS,
  INITIAL_IS_UPDATE_MATRIX,
  INITIAL_MATCH_GROUPS,
  INITIAL_MATCH_RULES,
  INITIAL_MERGE_AUDIT,
  INITIAL_OCR,
  INITIAL_OUTLETS,
  INITIAL_QUALITY_VIOLATIONS,
  INITIAL_RULES,
  INITIAL_SOURCE_TICKETS,
  TABLE_METADATA,
} from './data/hanoimilkData';
import { SCREEN_SPECS } from './data/screenSpecs';
import {
  ApprovalRequestItem,
  CrossWorkspaceId,
  DataRule,
  Lang,
  MatchCandidateGroup,
  MatchFieldRule,
  MergeAuditEntry,
  OutletChangeRequestRecord,
  OutletRecord,
  QualityViolation,
  SourceCorrectionTicket,
  TableId,
  TableTabId,
  UserRole,
} from './types';

export function App() {
  const [lang, setLang] = useState<Lang>('vi');
  const [role, setRole] = useState<UserRole>('steward');
  const [selectedModelId, setSelectedModelId] = useState<string>('enterprise');
  const [selectedSpaceId, setSelectedSpaceId] = useState<string>('preparation');

  const [activeWorkspace, setActiveWorkspace] = useState<CrossWorkspaceId>('table_context');
  const [selectedTableId, setSelectedTableId] = useState<TableId>('outlet');
  const [activeTab, setActiveTab] = useState<TableTabId>('records');
  const [showStep3Notes, setShowStep3Notes] = useState<boolean>(true);

  // Governed Data State
  const [outlets, setOutlets] = useState<OutletRecord[]>(INITIAL_OUTLETS);
  const [channels] = useState(INITIAL_CHANNELS);
  const [ocrRecords, setOcrRecords] = useState<OutletChangeRequestRecord[]>(INITIAL_OCR);
  const [selectedRowUoid, setSelectedRowUoid] = useState<string>(INITIAL_OUTLETS[0].uoid);

  // Governance Configurations & Queues
  const [isUpdateMatrix, setIsUpdateMatrix] = useState(INITIAL_IS_UPDATE_MATRIX);
  const [rules, setRules] = useState<DataRule[]>(INITIAL_RULES);
  const [violations, setViolations] = useState<QualityViolation[]>(INITIAL_QUALITY_VIOLATIONS);
  const [matchRules, setMatchRules] = useState<MatchFieldRule[]>(INITIAL_MATCH_RULES);
  const [matchThreshold, setMatchThreshold] = useState<number>(0.85);
  const [matchGroups, setMatchGroups] = useState<MatchCandidateGroup[]>(INITIAL_MATCH_GROUPS);
  const [mergeAudit, setMergeAudit] = useState<MergeAuditEntry[]>(INITIAL_MERGE_AUDIT);
  const [historisedFields, setHistorisedFields] = useState(INITIAL_HISTORISED_FIELDS);
  const [approvals, setApprovals] = useState<ApprovalRequestItem[]>(INITIAL_APPROVALS);
  const [sourceTickets, setSourceTickets] =
    useState<SourceCorrectionTicket[]>(INITIAL_SOURCE_TICKETS);

  // 3-Step Create / Edit Drawer State
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'create' | 'edit'>('create');
  const [editingOutlet, setEditingOutlet] = useState<OutletRecord | null>(null);

  // Toast feedback
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const activeModel = DATA_MODELS.find((m) => m.id === selectedModelId) || DATA_MODELS[0];
  const activeSpace =
    activeModel.spaces.find((s) => s.id === selectedSpaceId) || activeModel.spaces[0];
  const currentContextLabel = `${activeModel.name.split(' ')[0]} / ${activeSpace.label.en}`;

  const tableMeta = TABLE_METADATA[selectedTableId];

  // Contextual Tabs computed from Table Category/Ownership + User Role (Pierre Must-Have #1)
  const contextualTabs = useMemo(() => {
    const tabs: { id: TableTabId; vi: string; en: string; icon: React.ReactNode; badge?: number }[] =
      [
        {
          id: 'records',
          vi: 'Bản ghi dữ liệu',
          en: 'Records',
          icon: <Table size={14} weight="bold" />,
        },
      ];

    if (tableMeta.matchingEnabled) {
      const pendingMatches = matchGroups.filter((g) => g.status === 'PENDING').length;
      tabs.push({
        id: 'duplicates',
        vi: 'Trùng lặp & Hợp nhất',
        en: 'Duplicates & Merge',
        icon: <GitMerge size={14} weight="bold" />,
        badge: pendingMatches || undefined,
      });
    }

    const openDqCount = violations.filter(
      (v) => v.tableId === selectedTableId && v.status === 'OPEN'
    ).length;
    tabs.push({
      id: 'quality',
      vi: 'Chất lượng dữ liệu',
      en: 'Data Quality',
      icon: <ListChecks size={14} weight="bold" />,
      badge: openDqCount || undefined,
    });

    tabs.push({
      id: 'history',
      vi: 'Lịch sử Living Data',
      en: 'History',
      icon: <ClockCounterClockwise size={14} weight="bold" />,
    });

    tabs.push({
      id: 'export',
      vi: 'Xuất file',
      en: 'Export',
      icon: <DownloadSimple size={14} weight="bold" />,
    });

    if (tableMeta.ownership === 'ODS_MASTERED' && (role === 'steward' || role === 'admin')) {
      tabs.push({
        id: 'import',
        vi: 'Nhập file',
        en: 'Import',
        icon: <UploadSimple size={14} weight="bold" />,
      });
    }

    tabs.push({
      id: 'rules',
      vi: 'Quy tắc dữ liệu',
      en: 'Validation Rules',
      icon: <ShieldCheck size={14} weight="bold" />,
    });

    if (tableMeta.stateManaged) {
      tabs.push({
        id: 'state_matrix',
        vi: 'Ma trận Khóa trường (isUpdate)',
        en: 'State Lock Matrix (isUpdate)',
        icon: <GridFour size={14} weight="bold" />,
      });
    }

    return tabs;
  }, [tableMeta, matchGroups, violations, selectedTableId, role]);

  const handleSelectTable = (tId: TableId) => {
    setSelectedTableId(tId);
    setActiveTab('records');
    if (tId === 'outlet' && outlets[0]) setSelectedRowUoid(outlets[0].uoid);
    if (tId === 'channel' && channels[0]) setSelectedRowUoid(channels[0].uoid);
    if (tId === 'outlet_change_request' && ocrRecords[0]) setSelectedRowUoid(ocrRecords[0].uoid);
  };

  const handleJumpToTableRecord = (tId: TableId, uoid: string) => {
    setSelectedTableId(tId);
    setActiveWorkspace('table_context');
    setActiveTab('records');
    setSelectedRowUoid(uoid);
  };

  const handlePublishDirect = (rec: OutletRecord, isNew: boolean) => {
    setOutlets((prev) =>
      isNew ? [rec, ...prev] : prev.map((o) => (o.uoid === rec.uoid ? rec : o))
    );
    // Clear resolved DQ violations on OUT-0009 if fixed
    setViolations((prev) =>
      prev.map((v) => {
        if (v.recordUoid !== rec.uoid) return v;
        if (v.dimension === 'VALIDITY' && rec.latitude !== null && rec.latitude <= 23.5) {
          return { ...v, status: 'RESOLVED' };
        }
        if (v.dimension === 'COMPLETENESS' && rec.ward.trim().length > 0) {
          return { ...v, status: 'RESOLVED' };
        }
        return v;
      })
    );
    setSelectedRowUoid(rec.uoid);
    notify(
      lang === 'vi'
        ? `Đã xuất bản ${rec.outlet_code} vào không gian ${currentContextLabel}.`
        : `Published ${rec.outlet_code} directly into ${currentContextLabel}.`
    );
  };

  const handleSubmitForApproval = (
    rec: OutletRecord,
    isNew: boolean,
    dupScore: number | null
  ) => {
    const newReq: ApprovalRequestItem = {
      requestId: `WF-2026-0${42 + approvals.length}`,
      tableId: 'outlet',
      businessCode: rec.outlet_code,
      recordName: rec.outlet_name,
      operation: isNew ? 'CREATE' : 'UPDATE',
      requestedBy: 'lan.nguyen (Data Steward)',
      requestedAt: '2026-10-15 14:35',
      dataSpace: currentContextLabel,
      status: 'PENDING',
      duplicateCheckScore: dupScore,
      rulesPassed: 'All Blocking Rules Passed',
      stagedPayload: rec,
      diffs: [
        {
          field: { vi: 'Tên điểm bán', en: 'Outlet Name' },
          before: isNew ? '—' : editingOutlet?.outlet_name || '—',
          after: rec.outlet_name,
        },
        {
          field: { vi: 'Phường / Xã', en: 'Ward' },
          before: isNew ? '—' : editingOutlet?.ward || '(Empty)',
          after: rec.ward || '(Empty)',
        },
        {
          field: { vi: 'Vĩ độ GPS', en: 'Latitude' },
          before: isNew ? '—' : String(editingOutlet?.latitude ?? '—'),
          after: String(rec.latitude ?? '—'),
        },
      ],
    };
    setApprovals((prev) => [newReq, ...prev]);
    // Also resolve DQ if this was a fix submitted
    if (!isNew) {
      setOutlets((prev) =>
        prev.map((o) => (o.uoid === rec.uoid ? { ...rec, governance_status: 'VALIDATED' } : o))
      );
      setViolations((prev) =>
        prev.map((v) => {
          if (v.recordUoid !== rec.uoid) return v;
          if (v.dimension === 'VALIDITY' && rec.latitude !== null && rec.latitude <= 23.5) {
            return { ...v, status: 'RESOLVED' };
          }
          if (v.dimension === 'COMPLETENESS' && rec.ward.trim().length > 0) {
            return { ...v, status: 'RESOLVED' };
          }
          return v;
        })
      );
    }
    notify(
      lang === 'vi'
        ? `Đã gửi ${rec.outlet_code} sang Hộp thư Phê duyệt 4 mắt (${newReq.requestId}).`
        : `Submitted ${rec.outlet_code} to Four-Eyes Approvals Inbox (${newReq.requestId}).`
    );
  };

  const handleSubmitSourceCorrection = (
    ticketInput: Omit<SourceCorrectionTicket, 'ticketId' | 'raisedAt' | 'status'>
  ) => {
    const newTicket: SourceCorrectionTicket = {
      ...ticketInput,
      ticketId: `SCR-DMS-0${20 + sourceTickets.length}`,
      raisedAt: '2026-10-15 14:42',
      status: 'PENDING',
    };
    setSourceTickets((prev) => [newTicket, ...prev]);
    setOcrRecords((prev) =>
      prev.map((r) =>
        r.uoid === ticketInput.recordUoid ? { ...r, correction_ticket_status: 'PENDING_DMS' } : r
      )
    );
    setViolations((prev) =>
      prev.map((v) =>
        v.recordUoid === ticketInput.recordUoid ? { ...v, status: 'CORRECTION_REQUESTED' } : v
      )
    );
    notify(
      lang === 'vi'
        ? `Đã phát hành Phiếu yêu cầu sửa dữ liệu nguồn ${newTicket.ticketId} tới hệ thống DMS.`
        : `Dispatched Source Correction Ticket ${newTicket.ticketId} to DMS.`
    );
  };

  // Determine which Step 3 Spec card matches the active screen
  const currentSpec = useMemo(() => {
    if (drawerOpen) return SCREEN_SPECS.lifecycle_drawer;
    if (activeWorkspace === 'approvals_inbox') return SCREEN_SPECS.dg07_workflow;
    if (activeWorkspace === 'mapping_moving') return SCREEN_SPECS.dg03_mapping;
    if (activeWorkspace === 'dataset_snapshots') return SCREEN_SPECS.dg06_versioning;
    if (activeWorkspace === 'admin_registry') return SCREEN_SPECS.admin_registry;

    if (activeTab === 'duplicates') return SCREEN_SPECS.dg02_matching;
    if (activeTab === 'quality') return SCREEN_SPECS.dg10_quality;
    if (activeTab === 'history') return SCREEN_SPECS.dg05_history;
    if (activeTab === 'export') return SCREEN_SPECS.dg04_export;
    if (activeTab === 'import') return SCREEN_SPECS.dg04_import;
    if (activeTab === 'rules') return SCREEN_SPECS.dg08_rules;
    if (activeTab === 'state_matrix') return SCREEN_SPECS.dg09_state_matrix;

    if (selectedTableId === 'outlet_change_request') return SCREEN_SPECS.operational_readonly;
    return SCREEN_SPECS.shell_and_grid;
  }, [drawerOpen, activeWorkspace, activeTab, selectedTableId]);

  const pendingApprovalCount = approvals.filter(
    (a) => a.status === 'PENDING' || a.status === 'VALIDATED'
  ).length;

  return (
    <AppShell
      lang={lang}
      setLang={setLang}
      role={role}
      setRole={setRole}
      selectedModelId={selectedModelId}
      setSelectedModelId={setSelectedModelId}
      selectedSpaceId={selectedSpaceId}
      setSelectedSpaceId={setSelectedSpaceId}
      activeWorkspace={activeWorkspace}
      setActiveWorkspace={setActiveWorkspace}
      selectedTableId={selectedTableId}
      onSelectTable={handleSelectTable}
      pendingApprovalCount={pendingApprovalCount}
      showStep3Notes={showStep3Notes}
      setShowStep3Notes={setShowStep3Notes}
    >
      <div className="p-4 max-w-[1600px] w-full mx-auto space-y-3">
        {/* Toast feedback banner */}
        {toastMsg && (
          <div className="px-4 py-2.5 rounded-[4px] bg-[#0C1713] text-[#6EE7B7] border border-[#0F5A3C] text-[12.5px] font-semibold flex items-center justify-between shadow-md">
            <span>{toastMsg}</span>
            <button
              type="button"
              onClick={() => setToastMsg(null)}
              className="text-slate-400 hover:text-white text-[12px] cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* TABLE-CONTEXTUAL WORKSPACE */}
        {activeWorkspace === 'table_context' && (
          <>
            {/* Contextual Breadcrumb & Ownership Header */}
            <div className="bg-white border border-[#DDE3EA] rounded-[5px] px-4 pt-3.5 pb-0">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3">
                <div>
                  <div className="text-[11px] font-medium text-slate-500 flex items-center gap-1.5">
                    <span>{lang === 'vi' ? 'Cây ngữ nghĩa' : 'Semantic Tree'}</span>
                    <span>›</span>
                    <span className="text-[#0F5A3C] font-semibold">
                      {tableMeta.rootPackageLabel[lang]}
                    </span>
                    <span>›</span>
                    <span className="font-semibold text-[#0F172A]">{tableMeta.label[lang]}</span>
                  </div>
                  <h1 className="text-[19px] font-bold text-[#0F172A] tracking-tight mt-0.5">
                    {tableMeta.label[lang]}
                  </h1>
                </div>
                <CategoryOwnershipBanner
                  category={tableMeta.category}
                  ownership={tableMeta.ownership}
                  owningSystem={tableMeta.owningSourceSystem}
                  lang={lang}
                />
              </div>

              {/* Contextual Workspace Tabs (Replaced the DG-01..DG-10 Test Dropdown!) */}
              <div className="flex items-center gap-1 overflow-x-auto border-t border-[#DDE3EA] pt-1">
                {contextualTabs.map((t) => {
                  const isActive = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveTab(t.id)}
                      className={`px-3 py-2 text-[12px] font-semibold border-b-2 flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                        isActive
                          ? 'border-[#0F5A3C] text-[#0F5A3C] bg-[#ECFDF5]/40'
                          : 'border-transparent text-slate-600 hover:text-[#0F172A] hover:bg-slate-50'
                      }`}
                    >
                      {t.icon}
                      <span>{lang === 'vi' ? t.vi : t.en}</span>
                      {t.badge !== undefined && (
                        <span className="px-1.5 py-0.2 rounded-full bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A] font-mono text-[10px] font-bold">
                          {t.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Contextual Tab View */}
            {activeTab === 'records' && (
              <DataGridWorkspace
                lang={lang}
                role={role}
                tableMeta={tableMeta}
                outlets={outlets}
                channels={channels}
                ocrRecords={ocrRecords}
                violations={violations}
                selectedRowUoid={selectedRowUoid}
                setSelectedRowUoid={setSelectedRowUoid}
                onJumpToTableRecord={handleJumpToTableRecord}
                onOpenCreate={() => {
                  setDrawerMode('create');
                  setEditingOutlet(null);
                  setDrawerOpen(true);
                }}
                onOpenEdit={(rec) => {
                  setDrawerMode('edit');
                  setEditingOutlet(rec);
                  setDrawerOpen(true);
                }}
                onSwitchTab={setActiveTab}
                onSubmitSourceCorrection={handleSubmitSourceCorrection}
              />
            )}

            {activeTab === 'duplicates' && (
              <DG02MatchingView
                lang={lang}
                role={role}
                outlets={outlets}
                matchGroups={matchGroups}
                mergeAudit={mergeAudit}
                matchRules={matchRules}
                threshold={matchThreshold}
                setThreshold={setMatchThreshold}
                setMatchRules={setMatchRules}
                onExecuteMerge={(groupId, chosenName, chosenAddress) => {
                  const grp = matchGroups.find((g) => g.groupId === groupId);
                  if (!grp) return;
                  setMatchGroups((prev) =>
                    prev.map((g) => (g.groupId === groupId ? { ...g, status: 'MERGED' } : g))
                  );
                  setOutlets((prev) =>
                    prev
                      .filter((o) => o.uoid !== grp.rightUoid)
                      .map((o) =>
                        o.uoid === grp.leftUoid
                          ? {
                              ...o,
                              outlet_name: chosenName,
                              address: chosenAddress,
                              dq_flag: null,
                            }
                          : o
                      )
                  );
                  setViolations((prev) =>
                    prev.map((v) =>
                      v.dimension === 'UNIQUENESS' ? { ...v, status: 'RESOLVED' } : v
                    )
                  );
                  setMergeAudit((prev) => [
                    {
                      mergeId: 'MRG-2026-009',
                      mergedAt: '2026-10-15 14:45',
                      mergedBy: `${role} (DSW)`,
                      survivingCode: 'OUT-0001',
                      survivingUoid: grp.leftUoid,
                      retiredCode: 'OUT-0001-DUP',
                      retiredUoid: grp.rightUoid,
                      realignedFkCount: 1,
                      undone: false,
                    },
                    ...prev,
                  ]);
                  notify(
                    lang === 'vi'
                      ? 'Đã hợp nhất thành công vào bản ghi vàng OUT-0001 và cập nhật khóa ngoại liên kết.'
                      : 'Merged duplicate into surviving Golden Record OUT-0001 and realigned FKs.'
                  );
                }}
                onUndoMerge={(mergeId) => {
                  setMergeAudit((prev) =>
                    prev.map((m) => (m.mergeId === mergeId ? { ...m, undone: true } : m))
                  );
                  if (mergeId === 'MRG-2026-009') {
                    setOutlets(INITIAL_OUTLETS);
                    setMatchGroups(INITIAL_MATCH_GROUPS);
                  }
                  notify(
                    lang === 'vi'
                      ? `Đã hoàn tác (Undo) lệnh hợp nhất ${mergeId} và khôi phục UOID gốc.`
                      : `Undid merge ${mergeId} and restored retired Header UOID & FKs.`
                  );
                }}
              />
            )}

            {activeTab === 'quality' && (
              <DG10QualityView
                lang={lang}
                selectedTableId={selectedTableId}
                violations={violations}
                outlets={outlets}
                ocrRecords={ocrRecords}
                onFixMasterOutlet={(targetOutlet) => {
                  setSelectedTableId('outlet');
                  setDrawerMode('edit');
                  setEditingOutlet(targetOutlet);
                  setDrawerOpen(true);
                }}
                onRequestSourceFixFromDq={(ocr, violationId) => {
                  handleSubmitSourceCorrection({
                    tableId: 'outlet_change_request',
                    businessCode: ocr.ocr_code,
                    recordUoid: ocr.uoid,
                    sourceOid: ocr.sourceOid,
                    owningSystem: 'DMS',
                    raisedFrom: 'DG-10',
                    ruleId: 'RUL-OCR-001',
                    reason: `DQ Violation ${violationId}: Proposed DMS address conflicts with Master Outlet Ward.`,
                    raisedBy: 'lan.nguyen (Data Steward)',
                  });
                }}
              />
            )}

            {activeTab === 'history' && (
              <DG05HistoryView
                lang={lang}
                role={role}
                historisedFields={historisedFields}
                setHistorisedFields={setHistorisedFields}
              />
            )}

            {activeTab === 'export' && (
              <DG04ExportView
                lang={lang}
                tableMeta={tableMeta}
                recordCount={
                  selectedTableId === 'outlet'
                    ? outlets.length
                    : selectedTableId === 'channel'
                    ? channels.length
                    : ocrRecords.length
                }
              />
            )}

            {activeTab === 'import' && (
              <DG04ImportView
                lang={lang}
                tableMeta={tableMeta}
                onCommitImportSample={(importedOutlet) => {
                  setOutlets((prev) => [importedOutlet, ...prev]);
                  notify(
                    lang === 'vi'
                      ? 'Đã nhập 2 bản ghi (1 dòng WARNING được giữ lại và chuyển cờ sang DG-10).'
                      : 'Imported 2 rows (1 WARNING row accepted and logged in DG-10).'
                  );
                }}
              />
            )}

            {activeTab === 'rules' && (
              <DG08RulesView
                lang={lang}
                role={role}
                tableId={selectedTableId}
                rules={rules}
                onAddRule={(newRule) => {
                  setRules((prev) => [newRule, ...prev]);
                  notify(
                    lang === 'vi'
                      ? `Đã thêm quy tắc ${newRule.ruleId}.`
                      : `Created rule ${newRule.ruleId}.`
                  );
                }}
              />
            )}

            {activeTab === 'state_matrix' && (
              <DG09StateMatrixView
                lang={lang}
                role={role}
                matrix={isUpdateMatrix}
                setMatrix={setIsUpdateMatrix}
              />
            )}
          </>
        )}

        {/* CROSS-TABLE WORKSPACES */}
        {activeWorkspace === 'approvals_inbox' && (
          <DG07WorkflowView
            lang={lang}
            role={role}
            approvals={approvals}
            sourceTickets={sourceTickets}
            onApprove={(requestId) => {
              const target = approvals.find((a) => a.requestId === requestId);
              setApprovals((prev) =>
                prev.map((a) => (a.requestId === requestId ? { ...a, status: 'PUBLISHED' } : a))
              );
              if (target?.stagedPayload && target.stagedPayload.uoid) {
                const fullRec = {
                  ...(target.stagedPayload as OutletRecord),
                  governance_status: 'PUBLISHED' as const,
                };
                setOutlets((prev) => {
                  const exists = prev.some((o) => o.uoid === fullRec.uoid);
                  return exists
                    ? prev.map((o) => (o.uoid === fullRec.uoid ? fullRec : o))
                    : [fullRec, ...prev];
                });
              } else if (target?.businessCode === 'OUT-0200') {
                setOutlets((prev) =>
                  prev.map((o) =>
                    o.outlet_code === 'OUT-0200' ? { ...o, governance_status: 'PUBLISHED' } : o
                  )
                );
              }
              notify(
                lang === 'vi'
                  ? `Đã phê duyệt ${requestId} và xuất bản bản chụp Living Data mới.`
                  : `Approved ${requestId} and published new Living Data snapshot.`
              );
            }}
            onReject={(requestId, reason) => {
              setApprovals((prev) =>
                prev.map((a) =>
                  a.requestId === requestId
                    ? { ...a, status: 'REJECTED', rejectionReason: reason }
                    : a
                )
              );
              notify(
                lang === 'vi'
                  ? `Đã từ chối yêu cầu ${requestId} kèm lý do phản hồi cho Data Steward.`
                  : `Rejected ${requestId} and returned to Data Steward with feedback.`
              );
            }}
          />
        )}

        {activeWorkspace === 'mapping_moving' && (
          <DG03MappingView lang={lang} currentContextLabel={currentContextLabel} />
        )}

        {activeWorkspace === 'dataset_snapshots' && (
          <DG06VersioningView lang={lang} role={role} currentContextLabel={currentContextLabel} />
        )}

        {activeWorkspace === 'admin_registry' && <AdminRegistryView lang={lang} />}

        {/* STEP 3 TRACEABILITY PANEL ON EVERY SCREEN */}
        <Step3ArchitectureNoteCard
          spec={currentSpec}
          lang={lang}
          visible={showStep3Notes}
        />
      </div>

      {/* 3-STEP CREATE / EDIT LIFECYCLE DRAWER */}
      <CreateEditDrawer
        open={drawerOpen}
        mode={drawerMode}
        editingOutlet={editingOutlet}
        outlets={outlets}
        channels={channels}
        isUpdateMatrix={isUpdateMatrix}
        rules={rules}
        lang={lang}
        role={role}
        currentContextLabel={currentContextLabel}
        onClose={() => setDrawerOpen(false)}
        onPublishDirect={handlePublishDirect}
        onSubmitForApproval={handleSubmitForApproval}
      />
    </AppShell>
  );
}

export default App;
