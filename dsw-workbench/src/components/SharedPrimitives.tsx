import React, { useState } from 'react';
import {
  CaretDown,
  CaretRight,
  CheckCircle,
  Clock,
  Database,
  IdentificationBadge,
  Info,
  LockKey,
  PencilSimpleLine,
  ShieldCheck,
  Warning,
  XCircle,
} from '@phosphor-icons/react';
import {
  BusinessRecordState,
  DataCategory,
  GovernanceLifecycleStatus,
  Lang,
  ScreenSpecNote,
} from '../types';

export const GovernanceBadge: React.FC<{
  status: GovernanceLifecycleStatus | 'BLOCKING' | 'WARNING';
  lang: Lang;
}> = ({ status, lang }) => {
  const map: Record<
    string,
    { bg: string; fg: string; dot: string; label: { vi: string; en: string } }
  > = {
    PENDING: {
      bg: 'bg-[#FEF3C7] border-[#FDE68A]',
      fg: 'text-[#B45309]',
      dot: 'bg-[#F59E0B]',
      label: { vi: 'Chờ xử lý (Pending)', en: 'Pending' },
    },
    VALIDATED: {
      bg: 'bg-[#E0F2FE] border-[#BAE6FD]',
      fg: 'text-[#0369A1]',
      dot: 'bg-[#0284C7]',
      label: { vi: 'Đã kiểm tra (Validated)', en: 'Validated' },
    },
    PUBLISHED: {
      bg: 'bg-[#D1FAE5] border-[#A7F3D0]',
      fg: 'text-[#047857]',
      dot: 'bg-[#10B981]',
      label: { vi: 'Đã xuất bản (Published)', en: 'Published' },
    },
    REJECTED: {
      bg: 'bg-[#FEE2E2] border-[#FECACA]',
      fg: 'text-[#B91C1C]',
      dot: 'bg-[#EF4444]',
      label: { vi: 'Từ chối (Rejected)', en: 'Rejected' },
    },
    BLOCKING: {
      bg: 'bg-[#FEE2E2] border-[#FECACA]',
      fg: 'text-[#B91C1C]',
      dot: 'bg-[#EF4444]',
      label: { vi: 'Chặn (Blocking)', en: 'Blocking' },
    },
    WARNING: {
      bg: 'bg-[#FFFBEB] border-[#FCD34D]',
      fg: 'text-[#92400E]',
      dot: 'bg-[#D97706]',
      label: { vi: 'Cảnh báo (Warning)', en: 'Warning' },
    },
  };

  const cfg = map[status] || map.PENDING;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] border text-[11px] font-semibold leading-tight whitespace-nowrap ${cfg.bg} ${cfg.fg}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label[lang]}
    </span>
  );
};

export const BusinessStateBadge: React.FC<{
  state: BusinessRecordState;
  lang: Lang;
}> = ({ state, lang }) => {
  const map: Record<BusinessRecordState, { cls: string; label: { vi: string; en: string } }> = {
    PENDING: {
      cls: 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]',
      label: { vi: 'Khởi tạo (PENDING)', en: 'PENDING' },
    },
    ACTIVE: {
      cls: 'bg-[#D1FAE5] text-[#047857] border-[#A7F3D0]',
      label: { vi: 'Đang hoạt động (ACTIVE)', en: 'ACTIVE' },
    },
    SUSPENDED: {
      cls: 'bg-[#FFFBEB] text-[#92400E] border-[#FCD34D]',
      label: { vi: 'Tạm ngưng (SUSPENDED)', en: 'SUSPENDED' },
    },
    CLOSED: {
      cls: 'bg-slate-100 text-slate-600 border-slate-300',
      label: { vi: 'Đã đóng (CLOSED)', en: 'CLOSED' },
    },
  };
  const cfg = map[state];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-[4px] border text-[11px] font-mono font-medium whitespace-nowrap ${cfg.cls}`}>
      {cfg.label[lang]}
    </span>
  );
};

export const CategoryOwnershipBanner: React.FC<{
  category: DataCategory;
  ownership: 'ODS_MASTERED' | 'SOURCE_OWNED';
  owningSystem?: string;
  lang: Lang;
}> = ({ category, ownership, owningSystem, lang }) => {
  const catLabels: Record<DataCategory, { vi: string; en: string }> = {
    MASTER: { vi: 'Dữ liệu Chủ (Master Data)', en: 'Master Data' },
    REFERENCE: { vi: 'Dữ liệu Tham chiếu (Reference Data)', en: 'Reference Data' },
    OPERATIONAL: { vi: 'Dữ liệu Tác nghiệp (Operational Data)', en: 'Operational Data' },
  };

  return (
    <div className="inline-flex items-center gap-2 flex-wrap">
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-slate-100 border border-slate-300 text-slate-700 text-[11px] font-semibold">
        <Database size={12} weight="bold" />
        {catLabels[category][lang]}
      </span>
      {ownership === 'ODS_MASTERED' ? (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-[11px] font-semibold">
          <PencilSimpleLine size={12} weight="bold" />
          {lang === 'vi' ? 'ODS Quản trị trực tiếp (Đọc / Ghi)' : 'ODS Authoritative (Read / Write)'}
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-[#FFFBEB] border border-[#FCD34D] text-[#92400E] text-[11px] font-semibold">
          <LockKey size={12} weight="bold" />
          {lang === 'vi'
            ? `Chỉ đọc · Hệ thống nguồn sở hữu: ${owningSystem}`
            : `Read-Only · Owned by Source: ${owningSystem}`}
        </span>
      )}
    </div>
  );
};

/**
 * Enforces Pierre's Identifier rule (14/10 Slide 11):
 * Hidden by default for Business Users; when inspected, explicitly separates
 * Source System OID vs. ODS UOID so they are never confused.
 */
export const TechnicalIdentifierInspector: React.FC<{
  odsUoid: string;
  sourceSystem: string;
  sourceOid: string;
  lang: Lang;
  defaultOpen?: boolean;
}> = ({ odsUoid, sourceSystem, sourceOid, lang, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-[#DDE3EA] rounded-[4px] bg-[#F8FAFC] overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-3 py-2 text-left text-[11px] font-semibold text-[#475569] hover:bg-slate-100 transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-1.5">
          <IdentificationBadge size={14} weight="bold" className="text-[#0F5A3C]" />
          {lang === 'vi'
            ? 'Định danh kỹ thuật (Ẩn khỏi giao diện nghiệp vụ · Tách biệt OID & UOID)'
            : 'Technical Lineage IDs (Hidden from Business View · OID vs UOID Separated)'}
        </span>
        {open ? <CaretDown size={13} /> : <CaretRight size={13} />}
      </button>
      {open && (
        <div className="p-3 border-t border-[#DDE3EA] grid grid-cols-1 gap-2 bg-white">
          <div className="p-2 rounded-[4px] bg-[#ECFDF5]/60 border border-[#A7F3D0]">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#047857]">
              {lang === 'vi' ? 'ODS UOID (Khóa trục định danh tại Enterprise ODS)' : 'ODS UOID (Enterprise ODS Master Pivot)'}
            </div>
            <div className="font-mono text-[11px] text-[#0F172A] mt-0.5 break-all select-all">{odsUoid}</div>
          </div>
          <div className="p-2 rounded-[4px] bg-slate-50 border border-slate-200">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
              {lang === 'vi'
                ? `Source System OID (Khóa gốc tại hệ thống nguồn: ${sourceSystem})`
                : `Source System OID (Native ID in ${sourceSystem})`}
            </div>
            <div className="font-mono text-[11px] text-[#0F172A] mt-0.5 select-all">{sourceOid}</div>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Step 3 Deliverable embedded contextually on every screen:
 * Shows which of Pierre's red UAT comments this screen resolves AND what CDM/LDM tables/metadata it requires.
 */
export const Step3ArchitectureNoteCard: React.FC<{
  spec: ScreenSpecNote;
  lang: Lang;
  visible: boolean;
}> = ({ spec, lang, visible }) => {
  if (!visible) return null;
  return (
    <div className="mt-4 border border-[#0F5A3C]/30 rounded-[6px] bg-[#F8FAFC] shadow-xs overflow-hidden">
      <div className="px-4 py-2 bg-[#0C1713] text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck size={16} weight="fill" className="text-[#34D399]" />
          <span className="text-[12px] font-semibold">
            {lang === 'vi'
              ? `Step 3 · Đối chiếu Phản hồi UAT của Pierre & Đặc tả CDM/LDM — ${spec.title.vi}`
              : `Step 3 · Pierre UAT Traceability & CDM/LDM Requirements — ${spec.title.en}`}
          </span>
        </div>
        <span className="px-2 py-0.5 rounded-[4px] bg-[#13231D] border border-[#21382F] font-mono text-[11px] text-[#6EE7B7]">
          {spec.dgBadge}
        </span>
      </div>
      <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4 text-[12px]">
        <div className="bg-white p-3 rounded-[4px] border border-[#DDE3EA]">
          <div className="font-semibold text-[#B91C1C] flex items-center gap-1.5 mb-2">
            <Info size={14} weight="bold" />
            {lang === 'vi'
              ? 'Phản hồi chữ đỏ của Pierre đã giải quyết (14–15/10/2026)'
              : "Pierre's Red UAT Comments Addressed (14–15/10/2026)"}
          </div>
          <ul className="space-y-1.5 text-[#334155] list-disc pl-4">
            {spec.pierreComments.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="bg-white p-3 rounded-[4px] border border-[#DDE3EA]">
          <div className="font-semibold text-[#0F5A3C] flex items-center gap-1.5 mb-2">
            <Database size={14} weight="bold" />
            {lang === 'vi'
              ? 'Mô hình dữ liệu CDM / LDM & Cấu hình Metadata cần có'
              : 'Required CDM / LDM Entities & Metadata Configuration'}
          </div>
          <ul className="space-y-1.5 text-[#334155] list-disc pl-4 font-mono text-[11px]">
            {spec.cdmLdmConfig.map((item, idx) => (
              <li key={idx} className="font-sans">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export const StatusSummaryIcon: React.FC<{ type: 'ok' | 'warn' | 'err' | 'wait' }> = ({ type }) => {
  if (type === 'ok') return <CheckCircle size={15} weight="fill" className="text-[#10B981]" />;
  if (type === 'warn') return <Warning size={15} weight="fill" className="text-[#D97706]" />;
  if (type === 'err') return <XCircle size={15} weight="fill" className="text-[#EF4444]" />;
  return <Clock size={15} weight="fill" className="text-[#F59E0B]" />;
};
