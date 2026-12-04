import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowSquareOut,
  ArrowUp,
  Columns,
  DownloadSimple,
  Eye,
  EyeSlash,
  Funnel,
  LockKey,
  MagnifyingGlass,
  PaperPlaneTilt,
  PencilSimple,
  Plus,
  Trash,
  UploadSimple,
  WarningCircle,
} from '@phosphor-icons/react';
import {
  ChannelRecord,
  Lang,
  OutletChangeRequestRecord,
  OutletRecord,
  QualityViolation,
  SourceCorrectionTicket,
  TableId,
  TableMetadata,
  TableTabId,
  UserRole,
} from '../types';
import {
  BusinessStateBadge,
  CategoryOwnershipBanner,
  GovernanceBadge,
  TechnicalIdentifierInspector,
} from './SharedPrimitives';

interface DataGridWorkspaceProps {
  lang: Lang;
  role: UserRole;
  tableMeta: TableMetadata;
  outlets: OutletRecord[];
  channels: ChannelRecord[];
  ocrRecords: OutletChangeRequestRecord[];
  violations: QualityViolation[];
  selectedRowUoid: string;
  setSelectedRowUoid: (uoid: string) => void;
  onJumpToTableRecord: (tableId: TableId, uoid: string) => void;
  onOpenCreate: () => void;
  onOpenEdit: (outlet: OutletRecord) => void;
  onSwitchTab: (tab: TableTabId) => void;
  onSubmitSourceCorrection: (ticket: Omit<SourceCorrectionTicket, 'ticketId' | 'raisedAt' | 'status'>) => void;
}

export const DataGridWorkspace: React.FC<DataGridWorkspaceProps> = ({
  lang,
  role,
  tableMeta,
  outlets,
  channels,
  ocrRecords,
  violations,
  selectedRowUoid,
  setSelectedRowUoid,
  onJumpToTableRecord,
  onOpenCreate,
  onOpenEdit,
  onSwitchTab,
  onSubmitSourceCorrection,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [stateFilter, setStateFilter] = useState<string>('ALL');
  const [colCustomizerOpen, setColCustomizerOpen] = useState(false);
  const [detailTab, setDetailTab] = useState<'details' | 'relations' | 'quality'>('details');

  // Column order + visibility per table (user customizable per Pierre's Slide 6 comment)
  const [colPrefs, setColPrefs] = useState<Record<string, { order: string[]; hidden: string[] }>>({
    outlet: {
      order: TABLE_INIT_ORDER(tableMeta),
      hidden: ['contact'],
    },
    channel: {
      order: ['channel_code', 'channel_name', 'segment', 'current_state', 'governance_status'],
      hidden: [],
    },
    outlet_change_request: {
      order: [
        'ocr_code',
        'outlet_uoid',
        'request_type',
        'proposed_address',
        'sales_rep',
        'submitted_at',
        'source_status',
      ],
      hidden: [],
    },
  });

  // Source Correction Modal state (for Operational Data owned by DMS)
  const [correctionModalRec, setCorrectionModalRec] = useState<OutletChangeRequestRecord | null>(null);
  const [correctionReason, setCorrectionReason] = useState('');

  const activePref = colPrefs[tableMeta.id] || {
    order: tableMeta.columns.map((c) => c.key),
    hidden: [],
  };

  const visibleColumns = useMemo(() => {
    const colMap = new Map(tableMeta.columns.map((c) => [c.key, c]));
    return activePref.order
      .filter((k) => !activePref.hidden.includes(k))
      .map((k) => colMap.get(k))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
  }, [tableMeta, activePref]);

  const toggleColumnVisibility = (key: string) => {
    setColPrefs((prev) => {
      const cur = prev[tableMeta.id] || { order: tableMeta.columns.map((c) => c.key), hidden: [] };
      const isHidden = cur.hidden.includes(key);
      if (!isHidden && cur.order.length - cur.hidden.length <= 2) return prev; // keep at least 2 cols
      return {
        ...prev,
        [tableMeta.id]: {
          ...cur,
          hidden: isHidden ? cur.hidden.filter((k) => k !== key) : [...cur.hidden, key],
        },
      };
    });
  };

  const moveColumn = (key: string, dir: -1 | 1) => {
    setColPrefs((prev) => {
      const cur = prev[tableMeta.id] || { order: tableMeta.columns.map((c) => c.key), hidden: [] };
      const idx = cur.order.indexOf(key);
      const nextIdx = idx + dir;
      if (idx < 0 || nextIdx < 0 || nextIdx >= cur.order.length) return prev;
      const nextOrder = [...cur.order];
      [nextOrder[idx], nextOrder[nextIdx]] = [nextOrder[nextIdx], nextOrder[idx]];
      return {
        ...prev,
        [tableMeta.id]: { ...cur, order: nextOrder },
      };
    });
  };

  const resolveChannelLabel = (channelUoid: string) => {
    const ch = channels.find((c) => c.uoid === channelUoid);
    if (!ch) return '—';
    return `${lang === 'vi' ? ch.channel_name_vi : ch.channel_name_en} · ${ch.channel_code}`;
  };

  const resolveOutletLabel = (outletUoid: string) => {
    const o = outlets.find((item) => item.uoid === outletUoid);
    if (!o) return '—';
    return `${o.outlet_name} (${o.outlet_code})`;
  };

  const rows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (tableMeta.id === 'outlet') {
      return outlets.filter((r) => {
        if (stateFilter !== 'ALL' && r.current_state !== stateFilter) return false;
        if (!q) return true;
        return (
          r.outlet_code.toLowerCase().includes(q) ||
          r.outlet_name.toLowerCase().includes(q) ||
          r.address.toLowerCase().includes(q) ||
          r.ward.toLowerCase().includes(q)
        );
      });
    }
    if (tableMeta.id === 'channel') {
      return channels.filter((r) => {
        if (stateFilter !== 'ALL' && r.current_state !== stateFilter) return false;
        if (!q) return true;
        return (
          r.channel_code.toLowerCase().includes(q) ||
          r.channel_name_vi.toLowerCase().includes(q) ||
          r.channel_name_en.toLowerCase().includes(q)
        );
      });
    }
    return ocrRecords.filter((r) => {
      if (!q) return true;
      return (
        r.ocr_code.toLowerCase().includes(q) ||
        r.proposed_address.toLowerCase().includes(q) ||
        r.sales_rep.toLowerCase().includes(q)
      );
    });
  }, [tableMeta.id, outlets, channels, ocrRecords, searchQuery, stateFilter]);

  const activeRecord = useMemo(() => {
    if (tableMeta.id === 'outlet') {
      return outlets.find((o) => o.uoid === selectedRowUoid) || outlets[0];
    }
    if (tableMeta.id === 'channel') {
      return channels.find((c) => c.uoid === selectedRowUoid) || channels[0];
    }
    return ocrRecords.find((r) => r.uoid === selectedRowUoid) || ocrRecords[0];
  }, [tableMeta.id, outlets, channels, ocrRecords, selectedRowUoid]);

  const canWriteOds = tableMeta.ownership === 'ODS_MASTERED' && (role === 'steward' || role === 'admin');

  const openCorrectionModalFor = (rec: OutletChangeRequestRecord) => {
    setCorrectionModalRec(rec);
    setCorrectionReason(
      lang === 'vi'
        ? `Địa chỉ trong ${rec.ocr_code} không khớp với Phường/Xã của Điểm bán gốc. Đề nghị đội vận hành DMS kiểm tra và cập nhật tại nguồn.`
        : `Proposed address in ${rec.ocr_code} conflicts with linked Master Outlet Ward. Requesting DMS source team correction.`
    );
  };

  const recordViolations = violations.filter(
    (v) => activeRecord && v.recordUoid === activeRecord.uoid && v.status !== 'RESOLVED'
  );

  return (
    <div className="flex flex-col gap-3">
      {/* OPERATIONAL DATA OWNERSHIP CALLOUT BANNER (Mandatory per Pierre Slide 12) */}
      {tableMeta.ownership === 'SOURCE_OWNED' && (
        <div className="px-4 py-2.5 rounded-[5px] bg-[#FFFBEB] border border-[#FCD34D] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-[12px] text-[#92400E]">
            <LockKey size={18} weight="fill" className="text-[#D97706] shrink-0" />
            <div>
              <span className="font-semibold">
                {lang === 'vi'
                  ? 'Bảng dữ liệu tác nghiệp do hệ thống nguồn DMS làm chủ — Chặn sửa trực tiếp trên ODS: '
                  : 'Source-Owned Operational Data (Authoritative System: DMS) — Direct ODS Edits Blocked: '}
              </span>
              <span>
                {lang === 'vi'
                  ? 'Để đảm bảo tính toàn vẹn nghiệp vụ, Data Steward không sửa trực tiếp bản ghi mà gửi Yêu cầu hiệu chỉnh về hệ thống DMS.'
                  : 'To preserve operational integrity, Data Stewards cannot overwrite records directly; raise a Source Data Correction Request to DMS.'}
              </span>
            </div>
          </div>
          {activeRecord && 'ocr_code' in activeRecord && (
            <button
              type="button"
              onClick={() => openCorrectionModalFor(activeRecord)}
              className="px-3 py-1.5 rounded-[4px] bg-[#D97706] hover:bg-[#B45309] text-white text-[12px] font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
            >
              <PaperPlaneTilt size={14} weight="bold" />
              <span>
                {lang === 'vi' ? 'Tạo Yêu cầu sửa nguồn (DMS)' : 'Request Source Correction'}
              </span>
            </button>
          )}
        </div>
      )}

      {/* CONTEXTUAL TOOLBAR: Search, State Filter, Column Customizer, & Ownership-Appropriate Actions */}
      <div className="bg-white border border-[#DDE3EA] rounded-[5px] p-3 flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: Search & Filter */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative w-[260px]">
            <MagnifyingGlass size={14} className="absolute left-2.5 top-2 text-slate-400" />
            <input
              type="text"
              aria-label="Search governed records"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                lang === 'vi'
                  ? 'Tìm theo mã nghiệp vụ, tên, địa chỉ...'
                  : 'Search by business code, name, address...'
              }
              className="w-full pl-8 pr-3 py-1.5 text-[12px] bg-[#F8FAFC] border border-[#DDE3EA] rounded-[4px] focus:outline-none focus:border-[#0F5A3C]"
            />
          </div>

          {tableMeta.stateManaged && (
            <div className="flex items-center gap-1.5 bg-[#F8FAFC] border border-[#DDE3EA] rounded-[4px] px-2.5 py-1">
              <Funnel size={13} className="text-slate-500" />
              <span className="text-[11px] text-slate-500 font-medium">
                {lang === 'vi' ? 'Trạng thái:' : 'State:'}
              </span>
              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="text-[12px] font-semibold text-[#0F172A] bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="ALL">{lang === 'vi' ? 'Tất cả' : 'All States'}</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="PENDING">PENDING</option>
                <option value="SUSPENDED">SUSPENDED</option>
                <option value="CLOSED">CLOSED</option>
              </select>
            </div>
          )}

          {/* Column Customizer (Show/Hide & Reorder — Pierre 14/10 Slide 6) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setColCustomizerOpen(!colCustomizerOpen)}
              className="px-2.5 py-1.5 rounded-[4px] bg-white hover:bg-slate-50 border border-[#DDE3EA] text-[12px] font-medium text-[#334155] flex items-center gap-1.5 cursor-pointer"
            >
              <Columns size={14} className="text-[#0F5A3C]" />
              <span>
                {lang === 'vi' ? 'Tùy chỉnh cột' : 'Columns'} ({visibleColumns.length}/
                {tableMeta.columns.length})
              </span>
            </button>

            {colCustomizerOpen && (
              <div className="absolute left-0 top-10 w-[290px] bg-white border border-[#CBD5E1] rounded-[6px] shadow-xl p-3 z-20">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#DDE3EA]">
                  <span className="text-[12px] font-semibold text-[#0F172A]">
                    {lang === 'vi' ? 'Ẩn/Hiện & Sắp xếp thứ tự cột' : 'Show/Hide & Reorder Columns'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setColCustomizerOpen(false)}
                    className="text-[11px] text-[#0F5A3C] font-semibold cursor-pointer"
                  >
                    {lang === 'vi' ? 'Đóng' : 'Done'}
                  </button>
                </div>
                <div className="space-y-1 max-h-[260px] overflow-y-auto">
                  {activePref.order.map((colKey, idx) => {
                    const colDef = tableMeta.columns.find((c) => c.key === colKey);
                    if (!colDef) return null;
                    const visible = !activePref.hidden.includes(colKey);
                    return (
                      <div
                        key={colKey}
                        className="flex items-center justify-between px-2 py-1 rounded-[4px] hover:bg-slate-50 text-[12px]"
                      >
                        <button
                          type="button"
                          onClick={() => toggleColumnVisibility(colKey)}
                          className="flex items-center gap-2 text-left flex-1 cursor-pointer"
                        >
                          {visible ? (
                            <Eye size={14} className="text-[#0F5A3C]" />
                          ) : (
                            <EyeSlash size={14} className="text-slate-400" />
                          )}
                          <span className={visible ? 'text-[#0F172A] font-medium' : 'text-slate-400'}>
                            {colDef.label[lang]}
                          </span>
                        </button>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveColumn(colKey, -1)}
                            className="p-0.5 text-slate-500 hover:text-[#0F172A] disabled:opacity-25 cursor-pointer"
                            title="Move left"
                          >
                            <ArrowUp size={12} />
                          </button>
                          <button
                            type="button"
                            disabled={idx === activePref.order.length - 1}
                            onClick={() => moveColumn(colKey, 1)}
                            className="p-0.5 text-slate-500 hover:text-[#0F172A] disabled:opacity-25 cursor-pointer"
                            title="Move right"
                          >
                            <ArrowDown size={12} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-2 pt-2 border-t border-[#DDE3EA] text-[10px] text-slate-500">
                  {lang === 'vi'
                    ? 'Cột kỹ thuật UOID/OID mặc định được ẩn khỏi lưới của người dùng nghiệp vụ.'
                    : 'Technical UOID/OID keys are omitted from business grids by design.'}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Contextual Actions (Separate Export & Import; CRUD only if ODS_MASTERED) */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Separate Export Button (DG-04A) */}
          <button
            type="button"
            onClick={() => onSwitchTab('export')}
            className="px-2.5 py-1.5 rounded-[4px] bg-white hover:bg-slate-50 border border-[#DDE3EA] text-[12px] font-medium text-[#334155] flex items-center gap-1.5 cursor-pointer"
          >
            <DownloadSimple size={14} />
            <span>{lang === 'vi' ? 'Xuất file' : 'Export'}</span>
          </button>

          {/* Separate Import Button (DG-04B — Only on ODS Mastered tables & Steward/Admin) */}
          {canWriteOds && (
            <button
              type="button"
              onClick={() => onSwitchTab('import')}
              className="px-2.5 py-1.5 rounded-[4px] bg-white hover:bg-slate-50 border border-[#DDE3EA] text-[12px] font-medium text-[#334155] flex items-center gap-1.5 cursor-pointer"
            >
              <UploadSimple size={14} />
              <span>{lang === 'vi' ? 'Nhập file' : 'Import'}</span>
            </button>
          )}

          {canWriteOds && tableMeta.id === 'outlet' && activeRecord && 'outlet_code' in activeRecord && (
            <button
              type="button"
              onClick={() => onOpenEdit(activeRecord)}
              className="px-3 py-1.5 rounded-[4px] bg-white hover:bg-slate-50 border border-[#CBD5E1] text-[12px] font-semibold text-[#0F172A] flex items-center gap-1.5 cursor-pointer"
            >
              <PencilSimple size={14} weight="bold" />
              <span>
                {lang === 'vi' ? `Sửa ${activeRecord.outlet_code}` : `Edit ${activeRecord.outlet_code}`}
              </span>
            </button>
          )}

          {canWriteOds && tableMeta.id === 'outlet' && (
            <button
              type="button"
              onClick={onOpenCreate}
              className="px-3 py-1.5 rounded-[4px] bg-[#0F5A3C] hover:bg-[#0B462E] text-white text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plus size={14} weight="bold" />
              <span>{lang === 'vi' ? 'Tạo Điểm bán mới' : 'Create Outlet'}</span>
            </button>
          )}
        </div>
      </div>

      {/* SPLIT VIEW: DATA GRID (LEFT) + RECORD DETAIL INSPECTOR (RIGHT) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3 items-start">
        {/* DATA GRID */}
        <div className="xl:col-span-8 bg-white border border-[#DDE3EA] rounded-[5px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#DDE3EA] text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                  {visibleColumns.map((col) => (
                    <th key={col.key} className="px-3 py-2.5 whitespace-nowrap">
                      {col.label[lang]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DDE3EA] text-[12.5px]">
                {rows.map((row) => {
                  const isSelected = activeRecord?.uoid === row.uoid;
                  return (
                    <tr
                      key={row.uoid}
                      onClick={() => setSelectedRowUoid(row.uoid)}
                      className={`transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#ECFDF5] shadow-[inset_3px_0_0_#0F5A3C] font-medium'
                          : 'hover:bg-slate-50/90'
                      }`}
                    >
                      {visibleColumns.map((col) => {
                        // Render cells per table type + readable Foreign Key chips
                        if (tableMeta.id === 'outlet' && 'outlet_code' in row) {
                          if (col.key === 'channel_uoid') {
                            return (
                              <td key={col.key} className="px-3 py-2.5 whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onJumpToTableRecord('channel', row.channel_uoid);
                                  }}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-slate-100 hover:bg-[#ECFDF5] hover:text-[#0F5A3C] border border-slate-200 text-[11.5px] font-medium text-[#334155] transition-colors cursor-pointer"
                                  title={lang === 'vi' ? 'Mở bản ghi Kênh bán liên kết' : 'Navigate to linked Channel'}
                                >
                                  <span>{resolveChannelLabel(row.channel_uoid)}</span>
                                  <ArrowSquareOut size={12} className="opacity-70" />
                                </button>
                              </td>
                            );
                          }
                          if (col.key === 'current_state') {
                            return (
                              <td key={col.key} className="px-3 py-2.5 whitespace-nowrap">
                                <BusinessStateBadge state={row.current_state} lang={lang} />
                              </td>
                            );
                          }
                          if (col.key === 'governance_status') {
                            return (
                              <td key={col.key} className="px-3 py-2.5 whitespace-nowrap">
                                <div className="flex items-center gap-1.5">
                                  <GovernanceBadge status={row.governance_status} lang={lang} />
                                  {row.dq_flag && (
                                    <span title={`DQ: ${row.dq_flag}`} className="inline-flex">
                                      <WarningCircle
                                        size={15}
                                        weight="fill"
                                        className={
                                          row.dq_flag === 'BLOCKING' ? 'text-[#EF4444]' : 'text-[#D97706]'
                                        }
                                      />
                                    </span>
                                  )}
                                </div>
                              </td>
                            );
                          }
                          const rawVal = row[col.key as keyof OutletRecord];
                          const isInvalidLat = col.key === 'latitude' && Number(rawVal) > 23.5;
                          return (
                            <td
                              key={col.key}
                              className={`px-3 py-2.5 whitespace-nowrap ${
                                col.mono ? 'font-mono text-[12px] tabular-nums' : ''
                              } ${isInvalidLat ? 'text-[#B91C1C] font-bold bg-[#FEE2E2]/50' : ''}`}
                            >
                              {rawVal === null || rawVal === '' ? (
                                <span className="text-slate-400 italic">—</span>
                              ) : (
                                String(rawVal)
                              )}
                            </td>
                          );
                        }

                        if (tableMeta.id === 'channel' && 'channel_code' in row) {
                          if (col.key === 'channel_name') {
                            return (
                              <td key={col.key} className="px-3 py-2.5">
                                {lang === 'vi' ? row.channel_name_vi : row.channel_name_en}
                              </td>
                            );
                          }
                          if (col.key === 'current_state') {
                            return (
                              <td key={col.key} className="px-3 py-2.5 whitespace-nowrap">
                                <BusinessStateBadge state={row.current_state} lang={lang} />
                              </td>
                            );
                          }
                          if (col.key === 'governance_status') {
                            return (
                              <td key={col.key} className="px-3 py-2.5 whitespace-nowrap">
                                <GovernanceBadge status={row.governance_status} lang={lang} />
                              </td>
                            );
                          }
                          return (
                            <td
                              key={col.key}
                              className={`px-3 py-2.5 whitespace-nowrap ${col.mono ? 'font-mono text-[12px]' : ''}`}
                            >
                              {String(row[col.key as keyof ChannelRecord] ?? '—')}
                            </td>
                          );
                        }

                        if ('ocr_code' in row) {
                          if (col.key === 'outlet_uoid') {
                            return (
                              <td key={col.key} className="px-3 py-2.5 whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onJumpToTableRecord('outlet', row.outlet_uoid);
                                  }}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-slate-100 hover:bg-[#ECFDF5] hover:text-[#0F5A3C] border border-slate-200 text-[11.5px] font-medium text-[#334155] cursor-pointer"
                                >
                                  <span>{resolveOutletLabel(row.outlet_uoid)}</span>
                                  <ArrowSquareOut size={12} className="opacity-70" />
                                </button>
                              </td>
                            );
                          }
                          if (col.key === 'request_type') {
                            return <td key={col.key} className="px-3 py-2.5">{row.request_type[lang]}</td>;
                          }
                          if (col.key === 'source_status') {
                            return (
                              <td key={col.key} className="px-3 py-2.5 whitespace-nowrap">
                                <GovernanceBadge status={row.source_status} lang={lang} />
                              </td>
                            );
                          }
                          return (
                            <td
                              key={col.key}
                              className={`px-3 py-2.5 ${col.mono ? 'font-mono text-[12px] whitespace-nowrap' : 'max-w-[240px] truncate'}`}
                            >
                              {String(row[col.key as keyof OutletChangeRequestRecord] ?? '—')}
                            </td>
                          );
                        }
                        return null;
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-3 py-2 bg-[#F8FAFC] border-t border-[#DDE3EA] flex items-center justify-between text-[11px] text-slate-500">
            <span>
              {lang === 'vi'
                ? `Hiển thị ${rows.length} bản ghi · Dòng đang chọn được đánh dấu viền xanh bên trái`
                : `Showing ${rows.length} records · Selected row highlighted in emerald`}
            </span>
            <span className="font-mono">{tableMeta.physicalName}</span>
          </div>
        </div>

        {/* RECORD DETAIL INSPECTOR PANEL */}
        <div className="xl:col-span-4 bg-white border border-[#DDE3EA] rounded-[5px] overflow-hidden">
          {activeRecord ? (
            <>
              <div className="p-3.5 border-b border-[#DDE3EA] bg-[#F8FAFC]">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-mono font-semibold text-[#0F5A3C]">
                      {'outlet_code' in activeRecord
                        ? activeRecord.outlet_code
                        : 'channel_code' in activeRecord
                        ? activeRecord.channel_code
                        : activeRecord.ocr_code}
                    </div>
                    <h3 className="text-[15px] font-bold text-[#0F172A] leading-snug">
                      {'outlet_name' in activeRecord
                        ? activeRecord.outlet_name
                        : 'channel_name_vi' in activeRecord
                        ? lang === 'vi'
                          ? activeRecord.channel_name_vi
                          : activeRecord.channel_name_en
                        : activeRecord.request_type[lang]}
                    </h3>
                  </div>
                  {'governance_status' in activeRecord ? (
                    <GovernanceBadge status={activeRecord.governance_status} lang={lang} />
                  ) : (
                    <GovernanceBadge status={activeRecord.source_status} lang={lang} />
                  )}
                </div>
                <div className="mt-2">
                  <CategoryOwnershipBanner
                    category={tableMeta.category}
                    ownership={tableMeta.ownership}
                    owningSystem={tableMeta.owningSourceSystem}
                    lang={lang}
                  />
                </div>
              </div>

              {/* Detail Sub-tabs */}
              <div className="flex border-b border-[#DDE3EA] px-3 bg-white text-[12px] font-semibold">
                <button
                  type="button"
                  onClick={() => setDetailTab('details')}
                  className={`px-3 py-2 border-b-2 transition-colors cursor-pointer ${
                    detailTab === 'details'
                      ? 'border-[#0F5A3C] text-[#0F5A3C]'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {lang === 'vi' ? 'Thuộc tính' : 'Attributes'}
                </button>
                <button
                  type="button"
                  onClick={() => setDetailTab('relations')}
                  className={`px-3 py-2 border-b-2 transition-colors cursor-pointer ${
                    detailTab === 'relations'
                      ? 'border-[#0F5A3C] text-[#0F5A3C]'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {lang === 'vi' ? 'Quan hệ FK' : 'Relationships'}
                </button>
                <button
                  type="button"
                  onClick={() => setDetailTab('quality')}
                  className={`px-3 py-2 border-b-2 transition-colors flex items-center gap-1 cursor-pointer ${
                    detailTab === 'quality'
                      ? 'border-[#0F5A3C] text-[#0F5A3C]'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <span>{lang === 'vi' ? 'Chất lượng' : 'Quality'}</span>
                  {recordViolations.length > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-[#FEE2E2] text-[#B91C1C] font-mono text-[10px]">
                      {recordViolations.length}
                    </span>
                  )}
                </button>
              </div>

              {/* Sub-tab Body */}
              <div className="p-3.5 space-y-3 text-[12px]">
                {detailTab === 'details' && (
                  <>
                    {'outlet_code' in activeRecord && (
                      <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5">
                        <div>
                          <dt className="text-[11px] text-slate-500">{lang === 'vi' ? 'Kênh bán' : 'Sales Channel'}</dt>
                          <dd className="font-medium text-[#0F172A] mt-0.5">
                            {resolveChannelLabel(activeRecord.channel_uoid)}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[11px] text-slate-500">{lang === 'vi' ? 'Loại cửa hàng' : 'Outlet Type'}</dt>
                          <dd className="font-medium text-[#0F172A] mt-0.5">{activeRecord.outlet_type}</dd>
                        </div>
                        <div>
                          <dt className="text-[11px] text-slate-500">{lang === 'vi' ? 'Chủ điểm bán' : 'Owner'}</dt>
                          <dd className="font-medium text-[#0F172A] mt-0.5">{activeRecord.owner_name}</dd>
                        </div>
                        <div>
                          <dt className="text-[11px] text-slate-500">{lang === 'vi' ? 'Điện thoại' : 'Phone'}</dt>
                          <dd className="font-mono text-[#0F172A] mt-0.5">{activeRecord.contact}</dd>
                        </div>
                        <div className="col-span-2">
                          <dt className="text-[11px] text-slate-500">{lang === 'vi' ? 'Địa chỉ & Phường/Xã' : 'Address & Ward'}</dt>
                          <dd className="font-medium text-[#0F172A] mt-0.5">
                            {activeRecord.address} ·{' '}
                            <span className="text-slate-600">{activeRecord.ward || '(Chưa có Phường/Xã)'}</span>
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[11px] text-slate-500">GPS (Lat / Lng)</dt>
                          <dd className="font-mono text-[#0F172A] mt-0.5">
                            {activeRecord.latitude ?? '—'}, {activeRecord.longitude ?? '—'}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[11px] text-slate-500">{lang === 'vi' ? 'Cập nhật lúc' : 'Last Updated'}</dt>
                          <dd className="font-mono text-[#0F172A] mt-0.5">{activeRecord.updated_at}</dd>
                        </div>
                      </dl>
                    )}

                    {'channel_code' in activeRecord && (
                      <dl className="space-y-2">
                        <div>
                          <dt className="text-[11px] text-slate-500">{lang === 'vi' ? 'Tên Tiếng Việt' : 'Vietnamese Label'}</dt>
                          <dd className="font-medium">{activeRecord.channel_name_vi}</dd>
                        </div>
                        <div>
                          <dt className="text-[11px] text-slate-500">{lang === 'vi' ? 'Tên Tiếng Anh' : 'English Label'}</dt>
                          <dd className="font-medium">{activeRecord.channel_name_en}</dd>
                        </div>
                        <div>
                          <dt className="text-[11px] text-slate-500">{lang === 'vi' ? 'Phân khúc' : 'Segment'}</dt>
                          <dd className="font-medium">{activeRecord.segment}</dd>
                        </div>
                      </dl>
                    )}

                    {'ocr_code' in activeRecord && (
                      <dl className="space-y-2.5">
                        <div>
                          <dt className="text-[11px] text-slate-500">{lang === 'vi' ? 'Điểm bán áp dụng' : 'Target Outlet'}</dt>
                          <dd className="font-semibold text-[#0F5A3C]">
                            {resolveOutletLabel(activeRecord.outlet_uoid)}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[11px] text-slate-500">{lang === 'vi' ? 'Địa chỉ đề xuất từ DMS' : 'Proposed Address (DMS)'}</dt>
                          <dd className="font-medium">{activeRecord.proposed_address}</dd>
                        </div>
                        <div>
                          <dt className="text-[11px] text-slate-500">{lang === 'vi' ? 'Nhân viên bán hàng' : 'Submitted by Sales Rep'}</dt>
                          <dd className="font-medium">{activeRecord.sales_rep}</dd>
                        </div>
                        {activeRecord.correction_ticket_status === 'PENDING_DMS' && (
                          <div className="p-2.5 rounded-[4px] bg-[#FEF3C7] border border-[#FDE68A] text-[#B45309] font-medium">
                            {lang === 'vi'
                              ? 'Đã gửi Phiếu yêu cầu sửa dữ liệu nguồn tới DMS — Đang chờ nguồn đồng bộ lại.'
                              : 'Source Correction Ticket submitted to DMS — Awaiting next sync.'}
                          </div>
                        )}
                      </dl>
                    )}

                    {/* Collapsed Technical Identifier Inspector: Separates ODS UOID vs Source OID */}
                    <TechnicalIdentifierInspector
                      odsUoid={activeRecord.uoid}
                      sourceSystem={activeRecord.sourceSystem || 'ODS Master'}
                      sourceOid={activeRecord.sourceOid || 'ODS-NATIVE'}
                      lang={lang}
                    />

                    {/* Quick Contextual Links */}
                    <div className="pt-2 border-t border-[#DDE3EA] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSwitchTab('history')}
                        className="text-[11.5px] font-semibold text-[#0F5A3C] hover:underline cursor-pointer"
                      >
                        {lang === 'vi' ? 'Xem dòng thời gian Living Data (DG-05) →' : 'Open Living Data History (DG-05) →'}
                      </button>
                      {canWriteOds && 'outlet_code' in activeRecord && (
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              ocrRecords.some((r) => r.outlet_uoid === activeRecord.uoid)
                            ) {
                              alert(
                                lang === 'vi'
                                  ? 'Chặn bởi quy tắc RUL-OUT-004 (On Delete): Không thể xóa Điểm bán đang có Yêu cầu đổi điểm bán liên kết.'
                                  : 'Blocked by Rule RUL-OUT-004 (On Delete): Cannot delete Outlet with linked Change Requests.'
                              );
                            }
                          }}
                          className="inline-flex items-center gap-1 text-[11px] text-[#B91C1C] hover:underline cursor-pointer"
                        >
                          <Trash size={12} />
                          <span>{lang === 'vi' ? 'Kiểm tra xóa' : 'Delete check'}</span>
                        </button>
                      )}
                    </div>
                  </>
                )}

                {detailTab === 'relations' && (
                  <div className="space-y-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      {lang === 'vi'
                        ? 'Quan hệ Khóa ngoại Nghiệp vụ (Tách khỏi luồng phê duyệt)'
                        : 'Business Foreign Key Relationships (Separated from Workflow)'}
                    </div>
                    {'outlet_code' in activeRecord && (
                      <>
                        <div className="p-2.5 rounded-[4px] border border-[#DDE3EA] bg-[#F8FAFC]">
                          <div className="text-[11px] text-slate-500">
                            {lang === 'vi' ? 'Tham chiếu tới Kênh bán (N → 1 Header UOID)' : 'Parent Channel Reference (N → 1 Header UOID)'}
                          </div>
                          <button
                            type="button"
                            onClick={() => onJumpToTableRecord('channel', activeRecord.channel_uoid)}
                            className="mt-1 inline-flex items-center gap-1.5 font-semibold text-[#0F5A3C] hover:underline cursor-pointer"
                          >
                            <span>{resolveChannelLabel(activeRecord.channel_uoid)}</span>
                            <ArrowSquareOut size={13} />
                          </button>
                        </div>

                        <div className="p-2.5 rounded-[4px] border border-[#DDE3EA] bg-[#F8FAFC]">
                          <div className="text-[11px] text-slate-500 mb-1.5">
                            {lang === 'vi'
                              ? 'Yêu cầu đổi điểm bán liên kết (1 → N từ DMS)'
                              : 'Linked Outlet Change Requests (1 → N from DMS)'}
                          </div>
                          {ocrRecords.filter((r) => r.outlet_uoid === activeRecord.uoid).length === 0 ? (
                            <div className="text-slate-400 italic">
                              {lang === 'vi' ? 'Không có bản ghi liên kết' : 'No linked requests'}
                            </div>
                          ) : (
                            ocrRecords
                              .filter((r) => r.outlet_uoid === activeRecord.uoid)
                              .map((r) => (
                                <button
                                  key={r.uoid}
                                  type="button"
                                  onClick={() => onJumpToTableRecord('outlet_change_request', r.uoid)}
                                  className="w-full flex items-center justify-between p-2 rounded-[4px] bg-white border border-[#DDE3EA] hover:border-[#0F5A3C] text-left cursor-pointer"
                                >
                                  <div>
                                    <div className="font-mono font-semibold text-[11px] text-[#0F5A3C]">
                                      {r.ocr_code}
                                    </div>
                                    <div className="text-[11.5px] text-[#0F172A]">{r.request_type[lang]}</div>
                                  </div>
                                  <GovernanceBadge status={r.source_status} lang={lang} />
                                </button>
                              ))
                          )}
                        </div>
                      </>
                    )}
                    {'ocr_code' in activeRecord && (
                      <div className="p-2.5 rounded-[4px] border border-[#DDE3EA] bg-[#F8FAFC]">
                        <div className="text-[11px] text-slate-500">
                          {lang === 'vi' ? 'Điểm bán chủ (Header UOID)' : 'Master Outlet (Header UOID)'}
                        </div>
                        <button
                          type="button"
                          onClick={() => onJumpToTableRecord('outlet', activeRecord.outlet_uoid)}
                          className="mt-1 inline-flex items-center gap-1.5 font-semibold text-[#0F5A3C] hover:underline cursor-pointer"
                        >
                          <span>{resolveOutletLabel(activeRecord.outlet_uoid)}</span>
                          <ArrowSquareOut size={13} />
                        </button>
                      </div>
                    )}
                    {'channel_code' in activeRecord && (
                      <div className="p-2.5 rounded-[4px] border border-[#DDE3EA] bg-[#F8FAFC]">
                        <div className="text-[11px] text-slate-500 mb-1">
                          {lang === 'vi' ? 'Điểm bán thuộc kênh này' : 'Outlets in this Channel'}
                        </div>
                        <div className="space-y-1">
                          {outlets
                            .filter((o) => o.channel_uoid === activeRecord.uoid)
                            .map((o) => (
                              <button
                                key={o.uoid}
                                type="button"
                                onClick={() => onJumpToTableRecord('outlet', o.uoid)}
                                className="w-full flex items-center justify-between px-2 py-1 rounded bg-white border border-slate-200 hover:border-[#0F5A3C] text-left cursor-pointer"
                              >
                                <span className="truncate">{o.outlet_name}</span>
                                <span className="font-mono text-[11px] text-[#0F5A3C]">{o.outlet_code}</span>
                              </button>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {detailTab === 'quality' && (
                  <div className="space-y-2">
                    {recordViolations.length === 0 ? (
                      <div className="p-3 rounded-[4px] bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] font-medium">
                        {lang === 'vi'
                          ? 'Bản ghi đạt đầy đủ 4 tiêu chí Chất lượng dữ liệu (Completeness, Uniqueness, Consistency, Validity).'
                          : 'Record passes all 4 V1 Data Quality dimensions.'}
                      </div>
                    ) : (
                      recordViolations.map((v) => (
                        <div key={v.id} className="p-2.5 rounded-[4px] border border-[#FECACA] bg-[#FEE2E2]/30 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[11px] font-bold text-[#B91C1C]">
                              {v.dimension} · {v.ruleId}
                            </span>
                            <GovernanceBadge status={v.severity} lang={lang} />
                          </div>
                          <p className="text-[#0F172A]">{v.message[lang]}</p>
                          {tableMeta.ownership === 'ODS_MASTERED' && 'outlet_code' in activeRecord ? (
                            <button
                              type="button"
                              onClick={() => onOpenEdit(activeRecord)}
                              className="px-2.5 py-1 rounded-[4px] bg-[#0F5A3C] text-white text-[11px] font-semibold cursor-pointer"
                            >
                              {lang === 'vi' ? 'Sửa bản ghi ngay →' : 'Fix Record Now →'}
                            </button>
                          ) : 'ocr_code' in activeRecord ? (
                            <button
                              type="button"
                              onClick={() => openCorrectionModalFor(activeRecord)}
                              className="px-2.5 py-1 rounded-[4px] bg-[#D97706] text-white text-[11px] font-semibold cursor-pointer"
                            >
                              {lang === 'vi' ? 'Gửi yêu cầu sửa nguồn DMS →' : 'Request Source Correction →'}
                            </button>
                          ) : null}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </>
          ) : null}
        </div>
      </div>

      {/* SOURCE DATA CORRECTION REQUEST MODAL (Operational Data — Pierre Slide 12) */}
      {correctionModalRec && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[6px] border border-[#CBD5E1] shadow-2xl max-w-[520px] w-full overflow-hidden">
            <div className="px-5 py-3.5 bg-[#0C1713] text-white flex items-center justify-between">
              <div>
                <div className="text-[11px] text-[#FCD34D] font-mono uppercase">
                  DG-01 / DG-10 · Operational Data Remediation
                </div>
                <h3 className="text-[15px] font-bold">
                  {lang === 'vi'
                    ? 'Tạo Yêu cầu Hiệu chỉnh Dữ liệu Nguồn'
                    : 'Create Source Data Correction Request'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCorrectionModalRec(null)}
                className="text-slate-400 hover:text-white text-[13px] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-[12.5px]">
              <div className="grid grid-cols-2 gap-3 bg-[#F8FAFC] p-3 rounded-[4px] border border-[#DDE3EA]">
                <div>
                  <div className="text-[11px] text-slate-500">
                    {lang === 'vi' ? 'Bảng dữ liệu tác nghiệp' : 'Target Operational Table'}
                  </div>
                  <div className="font-semibold text-[#0F172A]">{tableMeta.label[lang]}</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">
                    {lang === 'vi' ? 'Hệ thống nguồn sở hữu (Writer)' : 'Authoritative Source System'}
                  </div>
                  <div className="font-mono font-bold text-[#B45309]">DMS (Distribution Mgmt)</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">
                    {lang === 'vi' ? 'Mã bản ghi nghiệp vụ' : 'Business Record Code'}
                  </div>
                  <div className="font-mono font-semibold text-[#0F5A3C]">{correctionModalRec.ocr_code}</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">
                    {lang === 'vi' ? 'Điểm bán liên kết' : 'Linked Outlet'}
                  </div>
                  <div className="font-medium">{resolveOutletLabel(correctionModalRec.outlet_uoid)}</div>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0F172A] mb-1">
                  {lang === 'vi'
                    ? 'Nội dung sai lệch & hướng dẫn đội nguồn xử lý *'
                    : 'Discrepancy & Remediation Instruction for Source Team *'}
                </label>
                <textarea
                  rows={3}
                  value={correctionReason}
                  onChange={(e) => setCorrectionReason(e.target.value)}
                  className="w-full p-2.5 rounded-[4px] border border-[#CBD5E1] text-[12.5px] focus:outline-none focus:border-[#0F5A3C]"
                />
              </div>

              <TechnicalIdentifierInspector
                odsUoid={correctionModalRec.uoid}
                sourceSystem={correctionModalRec.sourceSystem}
                sourceOid={correctionModalRec.sourceOid}
                lang={lang}
              />
            </div>

            <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#DDE3EA] flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setCorrectionModalRec(null)}
                className="px-3 py-1.5 rounded-[4px] border border-[#CBD5E1] bg-white text-[12px] font-medium cursor-pointer"
              >
                {lang === 'vi' ? 'Hủy bỏ' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onSubmitSourceCorrection({
                    tableId: 'outlet_change_request',
                    businessCode: correctionModalRec.ocr_code,
                    recordUoid: correctionModalRec.uoid,
                    sourceOid: correctionModalRec.sourceOid,
                    owningSystem: 'DMS',
                    raisedFrom: 'DG-01',
                    ruleId: 'RUL-OCR-001',
                    reason: correctionReason,
                    raisedBy: 'lan.nguyen (Data Steward)',
                  });
                  setCorrectionModalRec(null);
                }}
                className="px-3.5 py-1.5 rounded-[4px] bg-[#0F5A3C] hover:bg-[#0B462E] text-white text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <PaperPlaneTilt size={14} weight="bold" />
                <span>{lang === 'vi' ? 'Gửi phiếu sang DMS' : 'Submit Ticket to DMS'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function TABLE_INIT_ORDER(meta: TableMetadata): string[] {
  return meta.columns.map((c) => c.key);
}
