import React, { useState } from 'react';
import {
  CheckCircle,
  DownloadSimple,
  FileCsv,
  FileXls,
  UploadSimple,
  Warning,
  XCircle,
} from '@phosphor-icons/react';
import { Lang, OutletRecord, TableMetadata } from '../../types';
import { GovernanceBadge } from '../SharedPrimitives';

/**
 * DG-04A: Dedicated Export Screen (Separated from Import per Pierre 15/10 Slide 7)
 */
export const DG04ExportView: React.FC<{
  lang: Lang;
  tableMeta: TableMetadata;
  recordCount: number;
}> = ({ lang, tableMeta, recordCount }) => {
  const [format, setFormat] = useState<'XLSX' | 'CSV'>('XLSX');
  const [scope, setScope] = useState<'ALL' | 'FILTERED'>('ALL');
  const [includeRoundTripKey, setIncludeRoundTripKey] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  return (
    <div className="bg-white border border-[#DDE3EA] rounded-[5px] p-5 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-[#DDE3EA]">
        <div>
          <div className="text-[11px] font-mono font-semibold text-[#0F5A3C]">
            DG-04A · Dedicated Export Flow (Separated from Import)
          </div>
          <h2 className="text-[16px] font-bold text-[#0F172A]">
            {lang === 'vi'
              ? `Xuất dữ liệu bảng: ${tableMeta.label.vi}`
              : `Export Governed Table: ${tableMeta.label.en}`}
          </h2>
        </div>
        <GovernanceBadge status="PUBLISHED" lang={lang} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[12.5px]">
        {/* Step 1: Scope */}
        <div className="p-3.5 rounded-[4px] bg-[#F8FAFC] border border-[#DDE3EA] space-y-2">
          <div className="font-bold text-[#0F172A]">
            {lang === 'vi' ? '1. Phạm vi bản ghi' : '1. Record Scope'}
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="export_scope"
              aria-label="Export all published records"
              checked={scope === 'ALL'}
              onChange={() => setScope('ALL')}
              className="accent-[#0F5A3C]"
            />
            <span>
              {lang === 'vi'
                ? `Toàn bộ bản ghi hiện hành (${recordCount})`
                : `All published records (${recordCount})`}
            </span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="export_scope"
              aria-label="Export filtered records"
              checked={scope === 'FILTERED'}
              onChange={() => setScope('FILTERED')}
              className="accent-[#0F5A3C]"
            />
            <span>
              {lang === 'vi' ? 'Theo bộ lọc hiện tại trên lưới' : 'Current grid filter selection'}
            </span>
          </label>
        </div>

        {/* Step 2: Identifier & Foreign Key Policy */}
        <div className="p-3.5 rounded-[4px] bg-[#F8FAFC] border border-[#DDE3EA] space-y-2">
          <div className="font-bold text-[#0F172A]">
            {lang === 'vi' ? '2. Tùy chọn Khóa & Nhãn FK' : '2. Identifiers & FK Labels'}
          </div>
          <p className="text-[11.5px] text-slate-600">
            {lang === 'vi'
              ? 'Mặc định xuất nhãn nghiệp vụ dễ đọc (VD: CH-GT · Kênh truyền thống) và ẩn khóa kỹ thuật UOID.'
              : 'Exports human-readable FK labels & codes by default, omitting internal UOIDs.'}
          </p>
          <label className="flex items-center gap-2 pt-1 font-medium text-[#0F5A3C] cursor-pointer">
            <input
              type="checkbox"
              name="include_roundtrip_uoid"
              aria-label="Include system ODS_UOID column"
              checked={includeRoundTripKey}
              onChange={(e) => setIncludeRoundTripKey(e.target.checked)}
              className="accent-[#0F5A3C]"
            />
            <span>
              {lang === 'vi'
                ? 'Kèm cột ẩn ODS_UOID để cập nhật ngược khi Nhập lại'
                : 'Include system ODS_UOID column for round-trip re-import'}
            </span>
          </label>
        </div>

        {/* Step 3: Format */}
        <div className="p-3.5 rounded-[4px] bg-[#F8FAFC] border border-[#DDE3EA] space-y-2">
          <div className="font-bold text-[#0F172A]">
            {lang === 'vi' ? '3. Định dạng tệp' : '3. Target File Format'}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setFormat('XLSX')}
              className={`p-2.5 rounded-[4px] border flex items-center gap-2 font-semibold cursor-pointer ${
                format === 'XLSX'
                  ? 'bg-[#ECFDF5] border-[#0F5A3C] text-[#0F5A3C]'
                  : 'bg-white border-[#CBD5E1]'
              }`}
            >
              <FileXls size={18} weight="bold" />
              <span>Excel (.xlsx)</span>
            </button>
            <button
              type="button"
              onClick={() => setFormat('CSV')}
              className={`p-2.5 rounded-[4px] border flex items-center gap-2 font-semibold cursor-pointer ${
                format === 'CSV'
                  ? 'bg-[#ECFDF5] border-[#0F5A3C] text-[#0F5A3C]'
                  : 'bg-white border-[#CBD5E1]'
              }`}
            >
              <FileCsv size={18} weight="bold" />
              <span>UTF-8 (.csv)</span>
            </button>
          </div>
        </div>
      </div>

      <div className="pt-2 flex items-center justify-between">
        {downloaded ? (
          <span className="text-[12.5px] font-semibold text-[#047857] flex items-center gap-1.5">
            <CheckCircle size={16} weight="fill" />
            {lang === 'vi'
              ? `Đã tạo tệp hnm_${tableMeta.id}_export_20261015.${format.toLowerCase()} (${recordCount} dòng) và ghi Audit Log.`
              : `Generated hnm_${tableMeta.id}_export_20261015.${format.toLowerCase()} (${recordCount} rows) and logged audit event.`}
          </span>
        ) : (
          <span className="text-[11.5px] text-slate-500">
            {lang === 'vi'
              ? `Tổng số cột xuất: ${tableMeta.columns.length + (includeRoundTripKey ? 1 : 0)} cột`
              : `Selected attributes: ${tableMeta.columns.length + (includeRoundTripKey ? 1 : 0)} columns`}
          </span>
        )}
        <button
          type="button"
          onClick={() => setDownloaded(true)}
          className="px-4 py-2 rounded-[4px] bg-[#0F5A3C] hover:bg-[#0B462E] text-white text-[12.5px] font-semibold flex items-center gap-2 cursor-pointer"
        >
          <DownloadSimple size={16} weight="bold" />
          <span>
            {lang === 'vi' ? `Tải xuống tệp ${format}` : `Download ${format} Export`}
          </span>
        </button>
      </div>
    </div>
  );
};

/**
 * DG-04B: Dedicated 5-Step Import Wizard (Separated from Export; WARNING rules do NOT block!)
 */
export const DG04ImportView: React.FC<{
  lang: Lang;
  tableMeta: TableMetadata;
  onCommitImportSample: (imported: OutletRecord) => void;
}> = ({ lang, tableMeta, onCommitImportSample }) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(3); // Start on Step 3 Validation Preview so user immediately sees Warning vs Blocking behavior, with full back/next!
  const [matchKeyMode, setMatchKeyMode] = useState<'UOID_DIRECT' | 'BUSINESS_CODE'>('UOID_DIRECT');
  const [committed, setCommitted] = useState(false);

  const sampleBatchRows = [
    {
      rowNo: 1,
      code: 'OUT-0003',
      name: 'Tạp hóa Minh Châu (Cập nhật SĐT)',
      action: 'UPDATE by ODS_UOID (No natural_key_column needed)',
      ruleStatus: 'CLEAN' as const,
      detail: lang === 'vi' ? 'Hợp lệ hoàn toàn' : 'Passes all Blocking & Warning rules',
    },
    {
      rowNo: 2,
      code: 'OUT-0310',
      name: 'Cửa hàng Sữa tươi Ba Vì — Kim Mã',
      action: 'CREATE New Header UOID',
      ruleStatus: 'WARNING' as const,
      detail:
        lang === 'vi'
          ? 'Vi phạm mức WARNING (RUL-OUT-003: Trống Phường/Xã) → VẪN CHO NHẬP & gắn cờ Chất lượng DG-10'
          : 'WARNING rule RUL-OUT-003 (Missing Ward) → ACCEPTED & flagged in DG-10 Data Quality',
    },
    {
      rowNo: 3,
      code: 'OUT-0311',
      name: 'Đại lý Sữa Hoàng Quốc Việt',
      action: 'REJECTED',
      ruleStatus: 'BLOCKING' as const,
      detail:
        lang === 'vi'
          ? 'Vi phạm mức BLOCKING (RUL-OUT-002: Vĩ độ 88.4 ngoài biên độ Việt Nam) → Từ chối dòng này'
          : 'BLOCKING rule RUL-OUT-002 (Latitude 88.4 out of bounds) → Row rejected',
    },
  ];

  return (
    <div className="bg-white border border-[#DDE3EA] rounded-[5px] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DDE3EA]">
        <div>
          <div className="text-[11px] font-mono font-semibold text-[#0F5A3C]">
            DG-04B · Dedicated 5-Step Import Wizard (Separated from Export)
          </div>
          <h2 className="text-[16px] font-bold text-[#0F172A]">
            {lang === 'vi'
              ? `Nhập dữ liệu hàng loạt vào: ${tableMeta.label.vi}`
              : `Bulk Import Wizard: ${tableMeta.label.en}`}
          </h2>
        </div>

        <div className="flex items-center gap-1.5 text-[11.5px] font-semibold">
          {[
            { n: 1 as const, label: '1. Upload' },
            { n: 2 as const, label: '2. Key & Columns' },
            { n: 3 as const, label: '3. Validation Preview' },
            { n: 4 as const, label: '4. Commit Summary' },
          ].map((s) => (
            <button
              key={s.n}
              type="button"
              onClick={() => setStep(s.n)}
              className={`px-2.5 py-1 rounded-[4px] border cursor-pointer ${
                step === s.n
                  ? 'bg-[#0F5A3C] text-white border-[#0F5A3C]'
                  : 'bg-[#F8FAFC] text-slate-600 border-[#DDE3EA]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {step === 1 && (
        <div className="p-6 border-2 border-dashed border-[#CBD5E1] rounded-[5px] text-center space-y-2 bg-[#F8FAFC]">
          <UploadSimple size={28} className="mx-auto text-[#0F5A3C]" />
          <div className="font-semibold text-[13.5px]">
            hnm_outlets_oct2026_batch.xlsx (3 sample rows loaded)
          </div>
          <p className="text-[12px] text-slate-500">
            {lang === 'vi'
              ? 'Hỗ trợ CSV / XLSX. Chuyển sang Bước 2 để chọn khóa đối chiếu cập nhật.'
              : 'Supports CSV / XLSX. Proceed to Step 2 to select upsert matching key.'}
          </p>
          <button
            type="button"
            onClick={() => setStep(2)}
            className="px-3.5 py-1.5 rounded-[4px] bg-[#0F5A3C] text-white text-[12px] font-semibold cursor-pointer"
          >
            {lang === 'vi' ? 'Tiếp tục Bước 2 →' : 'Continue to Step 2 →'}
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3 text-[12.5px]">
          <div className="p-3.5 rounded-[4px] bg-[#ECFDF5]/60 border border-[#A7F3D0]">
            <div className="font-bold text-[#047857] mb-1">
              {lang === 'vi'
                ? 'Khắc phục phụ thuộc sai lệch UOID ↔ Natural Key (Pierre 15/10 Slide 8)'
                : 'Direct ODS UOID Upsert Without natural_key_column Dependency (Pierre Slide 8)'}
            </div>
            <p className="text-[#334155]">
              {lang === 'vi'
                ? 'Cập nhật theo ODS_UOID đối chiếu thẳng vào khóa chính kỹ thuật ổn định của bảng Header mà không bắt buộc cấu hình natural_key_column.'
                : 'Updating by ODS_UOID resolves directly against the stable Header technical identifier with zero dependency on natural_key_column.'}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="p-3 rounded-[4px] border border-[#CBD5E1] flex items-start gap-2.5 cursor-pointer">
              <input
                type="radio"
                name="import_match_key"
                aria-label="Match by ODS_UOID"
                checked={matchKeyMode === 'UOID_DIRECT'}
                onChange={() => setMatchKeyMode('UOID_DIRECT')}
                className="mt-1 accent-[#0F5A3C]"
              />
              <div>
                <div className="font-semibold">
                  {lang === 'vi'
                    ? 'Đối chiếu trực tiếp bằng cột ODS_UOID (File xuất vòng lặp)'
                    : 'Match directly by ODS_UOID (Round-trip Export File)'}
                </div>
                <div className="text-[11.5px] text-slate-500">
                  {lang === 'vi'
                    ? 'Cập nhật chính xác bản ghi hiện hữu kể cả khi đổi mã nghiệp vụ.'
                    : 'Updates existing Header UOID directly without natural_key_column.'}
                </div>
              </div>
            </label>
            <label className="p-3 rounded-[4px] border border-[#CBD5E1] flex items-start gap-2.5 cursor-pointer">
              <input
                type="radio"
                name="import_match_key"
                aria-label="Match by business code"
                checked={matchKeyMode === 'BUSINESS_CODE'}
                onChange={() => setMatchKeyMode('BUSINESS_CODE')}
                className="mt-1 accent-[#0F5A3C]"
              />
              <div>
                <div className="font-semibold">
                  {lang === 'vi'
                    ? 'Đối chiếu bằng Mã nghiệp vụ (outlet_code)'
                    : 'Match by Business Key (outlet_code)'}
                </div>
                <div className="text-[11.5px] text-slate-500">
                  {lang === 'vi'
                    ? 'Dành cho tệp Excel do người dùng nghiệp vụ lập mới.'
                    : 'Ideal for spreadsheets prepared externally by business users.'}
                </div>
              </div>
            </label>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="px-3.5 py-1.5 rounded-[4px] bg-[#0F5A3C] text-white text-[12px] font-semibold cursor-pointer"
            >
              {lang === 'vi' ? 'Kiểm tra Quy tắc (Bước 3) →' : 'Run Validation Preview (Step 3) →'}
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3 text-[12px]">
            <div className="p-3 rounded-[4px] bg-[#ECFDF5] border border-[#A7F3D0]">
              <div className="text-[#047857] font-bold text-[16px] font-mono">1</div>
              <div className="text-[#047857] font-semibold">
                {lang === 'vi' ? 'Dòng hợp lệ hoàn toàn' : 'Clean Valid Rows'}
              </div>
            </div>
            <div className="p-3 rounded-[4px] bg-[#FFFBEB] border border-[#FCD34D]">
              <div className="text-[#92400E] font-bold text-[16px] font-mono">1</div>
              <div className="text-[#92400E] font-semibold">
                {lang === 'vi'
                  ? 'Dòng có WARNING (Cho phép nhập + Ghi nhận DQ)'
                  : 'WARNING Rows (Accepted + Logged to DG-10)'}
              </div>
            </div>
            <div className="p-3 rounded-[4px] bg-[#FEE2E2] border border-[#FECACA]">
              <div className="text-[#B91C1C] font-bold text-[16px] font-mono">1</div>
              <div className="text-[#B91C1C] font-semibold">
                {lang === 'vi'
                  ? 'Dòng lỗi BLOCKING (Bị từ chối)'
                  : 'BLOCKING Error Rows (Rejected)'}
              </div>
            </div>
          </div>

          <table className="w-full text-left border-collapse text-[12px] border border-[#DDE3EA]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#DDE3EA] text-[11px] uppercase text-slate-600">
                <th className="p-2.5">#</th>
                <th className="p-2.5">{lang === 'vi' ? 'Mã & Tên Điểm bán' : 'Outlet Code & Name'}</th>
                <th className="p-2.5">{lang === 'vi' ? 'Thao tác định danh' : 'Identity Operation'}</th>
                <th className="p-2.5">{lang === 'vi' ? 'Đánh giá Quy tắc' : 'Rule Outcome'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE3EA]">
              {sampleBatchRows.map((r) => (
                <tr key={r.rowNo}>
                  <td className="p-2.5 font-mono">{r.rowNo}</td>
                  <td className="p-2.5">
                    <span className="font-mono font-semibold text-[#0F5A3C]">{r.code}</span> · {r.name}
                  </td>
                  <td className="p-2.5 font-mono text-[11px]">{r.action}</td>
                  <td className="p-2.5">
                    <div className="flex items-center gap-1.5">
                      {r.ruleStatus === 'CLEAN' && (
                        <CheckCircle size={15} weight="fill" className="text-[#10B981] shrink-0" />
                      )}
                      {r.ruleStatus === 'WARNING' && (
                        <Warning size={15} weight="fill" className="text-[#D97706] shrink-0" />
                      )}
                      {r.ruleStatus === 'BLOCKING' && (
                        <XCircle size={15} weight="fill" className="text-[#EF4444] shrink-0" />
                      )}
                      <span>{r.detail}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={committed}
              onClick={() => {
                onCommitImportSample({
                  uoid: 'c8800000-0000-4000-8000-000000000310',
                  sourceOid: 'XLSX-IMP-310',
                  sourceSystem: 'DG-04 Bulk Import',
                  outlet_code: 'OUT-0310',
                  outlet_name: 'Cửa hàng Sữa tươi Ba Vì — Kim Mã',
                  channel_uoid: 'b0000000-0000-4000-8000-000000000001',
                  outlet_type: 'Cửa hàng chuyên doanh',
                  owner_name: 'Lê Thanh Sơn',
                  contact: '0944310310',
                  ward: '',
                  address: '55 Kim Mã, Ba Đình, Hà Nội',
                  latitude: 21.0312,
                  longitude: 105.8215,
                  current_state: 'PENDING',
                  governance_status: 'PUBLISHED',
                  dq_flag: 'WARNING',
                  updated_at: '2026-10-15 14:40',
                });
                setCommitted(true);
                setStep(4);
              }}
              className="px-4 py-2 rounded-[4px] bg-[#0F5A3C] hover:bg-[#0B462E] disabled:opacity-40 text-white text-[12px] font-semibold cursor-pointer"
            >
              {lang === 'vi'
                ? 'Nhập 2 dòng hợp lệ (Bao gồm 1 dòng WARNING) →'
                : 'Import 2 Eligible Rows (Including 1 Non-Blocking WARNING) →'}
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="p-4 rounded-[4px] bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] space-y-1.5 text-[12.5px]">
          <div className="font-bold flex items-center gap-2">
            <CheckCircle size={17} weight="fill" />
            <span>
              {lang === 'vi'
                ? 'Hoàn tất Nhập dữ liệu: 2 bản ghi đã ghi vào ODS (OUT-0003 cập nhật, OUT-0310 tạo mới kèm cờ WARNING).'
                : 'Import Complete: 2 rows committed to ODS (OUT-0003 updated, OUT-0310 created with DG-10 WARNING flag); 1 BLOCKING row exported to error log.'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
