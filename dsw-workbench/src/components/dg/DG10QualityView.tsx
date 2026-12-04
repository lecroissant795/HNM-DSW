import React, { useState } from 'react';
import {
  CheckCircle,
  PaperPlaneTilt,
  PencilSimple,
  ShieldWarning,
} from '@phosphor-icons/react';
import { TABLE_METADATA } from '../../data/hanoimilkData';
import {
  Lang,
  OutletChangeRequestRecord,
  OutletRecord,
  QualityViolation,
  TableId,
} from '../../types';
import { GovernanceBadge } from '../SharedPrimitives';

interface DG10QualityViewProps {
  lang: Lang;
  selectedTableId: TableId;
  violations: QualityViolation[];
  outlets: OutletRecord[];
  ocrRecords: OutletChangeRequestRecord[];
  onFixMasterOutlet: (outlet: OutletRecord) => void;
  onRequestSourceFixFromDq: (ocr: OutletChangeRequestRecord, violationId: string) => void;
}

export const DG10QualityView: React.FC<DG10QualityViewProps> = ({
  lang,
  selectedTableId,
  violations,
  outlets,
  ocrRecords,
  onFixMasterOutlet,
  onRequestSourceFixFromDq,
}) => {
  const [dimFilter, setDimFilter] = useState<
    'ALL' | 'COMPLETENESS' | 'UNIQUENESS' | 'CONSISTENCY' | 'VALIDITY'
  >('ALL');
  const [showAllTables, setShowAllTables] = useState(true);

  const fourDimensions = [
    {
      id: 'COMPLETENESS' as const,
      score: '94.2%',
      vi: '1. Tính Đầy đủ (Completeness)',
      en: '1. Completeness',
      descVi: 'Phát hiện thiếu giá trị trên các trường bắt buộc/quan trọng',
      descEn: 'Missing values in mandatory or routing attributes',
    },
    {
      id: 'UNIQUENESS' as const,
      score: '88.0%',
      vi: '2. Tính Duy nhất (Uniqueness)',
      en: '2. Uniqueness',
      descVi: 'Phát hiện bản ghi trùng mã hoặc tổ hợp thuộc tính nhận diện',
      descEn: 'Duplicate business keys or composite identity attributes',
    },
    {
      id: 'CONSISTENCY' as const,
      score: '96.5%',
      vi: '3. Tính Nhất quán (Consistency)',
      en: '3. Consistency',
      descVi: 'Mâu thuẫn giữa các thuộc tính hoặc bản ghi liên kết khóa ngoại',
      descEn: 'Cross-attribute or cross-table relational contradictions',
    },
    {
      id: 'VALIDITY' as const,
      score: '91.8%',
      vi: '4. Tính Hợp lệ (Validity)',
      en: '4. Validity',
      descVi: 'Giá trị sai định dạng, miền giá trị hoặc biên độ địa lý',
      descEn: 'Values violating format, domain, or geographic range rules',
    },
  ];

  const visibleViolations = violations.filter((v) => {
    if (!showAllTables && v.tableId !== selectedTableId) return false;
    if (dimFilter !== 'ALL' && v.dimension !== dimFilter) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-white border border-[#DDE3EA] rounded-[5px] p-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-mono font-semibold text-[#0F5A3C]">
            DG-10 (Strict V1 Scope: 4 Priority Controls + Direct Ownership-Aware Remediation)
          </div>
          <h2 className="text-[16px] font-bold text-[#0F172A]">
            {lang === 'vi'
              ? 'Bảng Chỉ số Chất lượng Dữ liệu & Điều hướng Xử lý Trực tiếp'
              : 'Data Quality Controls & Direct Remediation Hub'}
          </h2>
        </div>

        <label className="inline-flex items-center gap-2 text-[12px] font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            name="show_all_tables_dq"
            aria-label="Show cross-table violations"
            checked={showAllTables}
            onChange={(e) => setShowAllTables(e.target.checked)}
            className="accent-[#0F5A3C]"
          />
          <span>
            {lang === 'vi'
              ? 'Hiển thị cả vi phạm liên bảng (Master + Operational DMS)'
              : 'Show cross-table violations (Master + Operational DMS)'}
          </span>
        </label>
      </div>

      {/* STRICT 4 V1 QUALITY CARDS (Pierre 15/10 Slide 14) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {fourDimensions.map((d) => {
          const active = dimFilter === d.id;
          const count = violations.filter(
            (v) => v.dimension === d.id && v.status !== 'RESOLVED'
          ).length;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => setDimFilter(active ? 'ALL' : d.id)}
              className={`p-3.5 rounded-[5px] border text-left transition-all cursor-pointer ${
                active
                  ? 'bg-[#ECFDF5] border-[#0F5A3C] shadow-xs'
                  : 'bg-white border-[#DDE3EA] hover:border-[#CBD5E1]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-bold text-[#0F172A]">
                  {lang === 'vi' ? d.vi : d.en}
                </span>
                <span className="font-mono text-[16px] font-bold text-[#0F5A3C]">{d.score}</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">{lang === 'vi' ? d.descVi : d.descEn}</p>
              <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                <span className="font-mono text-[#B91C1C] font-semibold">
                  {count} {lang === 'vi' ? 'vi phạm đang mở' : 'open issue(s)'}
                </span>
                <span className="text-[#0F5A3C] font-semibold">
                  {active ? (lang === 'vi' ? 'Bỏ lọc' : 'Clear filter') : lang === 'vi' ? 'Lọc →' : 'Filter →'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* VIOLATIONS DRILL-DOWN WITH OWNERSHIP-AWARE 1-CLICK REMEDIATION */}
      <div className="bg-white border border-[#DDE3EA] rounded-[5px] overflow-hidden">
        <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#DDE3EA] flex items-center justify-between">
          <span className="text-[12.5px] font-bold text-[#0F172A] flex items-center gap-1.5">
            <ShieldWarning size={16} className="text-[#D97706]" />
            <span>
              {lang === 'vi'
                ? 'Danh sách Bản ghi Vi phạm — Tự động phân nhánh Sửa trực tiếp (Master) hoặc Yêu cầu sửa nguồn (Operational)'
                : 'Open Quality Violations — Ownership-Aware Remediation Actions'}
            </span>
          </span>
        </div>

        <table className="w-full text-left border-collapse text-[12.5px]">
          <thead>
            <tr className="bg-slate-50 border-b border-[#DDE3EA] text-[11px] uppercase text-slate-600">
              <th className="p-3">{lang === 'vi' ? 'Chiều Chất lượng & Rule' : 'Dimension & Rule ID'}</th>
              <th className="p-3">{lang === 'vi' ? 'Bảng & Quyền sở hữu' : 'Table & Ownership'}</th>
              <th className="p-3">{lang === 'vi' ? 'Bản ghi & Giá trị lỗi' : 'Record & Observed Value'}</th>
              <th className="p-3">{lang === 'vi' ? 'Mức độ' : 'Severity'}</th>
              <th className="p-3">{lang === 'vi' ? 'Hành động Khắc phục (1 chạm)' : 'Direct Remediation'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DDE3EA]">
            {visibleViolations.map((v) => {
              const meta = TABLE_METADATA[v.tableId];
              const isMasterOwned = meta.ownership === 'ODS_MASTERED';
              return (
                <tr key={v.id} className="hover:bg-slate-50/80">
                  <td className="p-3 whitespace-nowrap">
                    <div className="font-mono font-bold text-[11.5px] text-[#0F172A]">
                      {v.dimension}
                    </div>
                    <div className="font-mono text-[11px] text-[#0F5A3C]">{v.ruleId}</div>
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    <div className="font-semibold">{meta.label[lang]}</div>
                    <div className="text-[11px] text-slate-500">
                      {isMasterOwned ? 'ODS Mastered' : `Source: ${meta.owningSourceSystem}`}
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="font-semibold text-[#0F172A]">
                      <span className="font-mono text-[#0F5A3C]">{v.businessCode}</span> · {v.recordLabel}
                    </div>
                    <div className="text-[11.5px] text-slate-600">{v.message[lang]}</div>
                    <div className="font-mono text-[11px] text-[#B91C1C] mt-0.5">
                      {v.field} = {v.currentValue}
                    </div>
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    <GovernanceBadge status={v.severity} lang={lang} />
                  </td>
                  <td className="p-3 whitespace-nowrap">
                    {v.status === 'RESOLVED' ? (
                      <span className="inline-flex items-center gap-1 text-[#047857] font-semibold text-[12px]">
                        <CheckCircle size={15} weight="fill" />
                        {lang === 'vi' ? 'Đã khắc phục' : 'Resolved'}
                      </span>
                    ) : v.status === 'CORRECTION_REQUESTED' ? (
                      <GovernanceBadge status="PENDING" lang={lang} />
                    ) : isMasterOwned ? (
                      <button
                        type="button"
                        onClick={() => {
                          const targetOutlet = outlets.find((o) => o.uoid === v.recordUoid);
                          if (targetOutlet) onFixMasterOutlet(targetOutlet);
                        }}
                        className="px-3 py-1.5 rounded-[4px] bg-[#0F5A3C] hover:bg-[#0B462E] text-white text-[11.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <PencilSimple size={13} weight="bold" />
                        <span>
                          {lang === 'vi' ? 'Mở màn hình Sửa trực tiếp →' : 'Open Direct Fix Form →'}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          const targetOcr = ocrRecords.find((r) => r.uoid === v.recordUoid);
                          if (targetOcr) onRequestSourceFixFromDq(targetOcr, v.id);
                        }}
                        className="px-3 py-1.5 rounded-[4px] bg-[#D97706] hover:bg-[#B45309] text-white text-[11.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <PaperPlaneTilt size={13} weight="bold" />
                        <span>
                          {lang === 'vi' ? 'Yêu cầu sửa nguồn (DMS) →' : 'Request Source Fix (DMS) →'}
                        </span>
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
