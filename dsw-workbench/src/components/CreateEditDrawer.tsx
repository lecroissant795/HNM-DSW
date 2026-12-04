import React, { useMemo, useState } from 'react';
import {
  CheckCircle,
  GitDiff,
  LockKey,
  PaperPlaneTilt,
  ShieldCheck,
  Sparkle,
  Warning,
  XCircle,
} from '@phosphor-icons/react';
import {
  BusinessRecordState,
  ChannelRecord,
  DataRule,
  IsUpdateMatrix,
  Lang,
  OutletRecord,
  UserRole,
} from '../types';
import { BusinessStateBadge, GovernanceBadge } from './SharedPrimitives';

interface CreateEditDrawerProps {
  open: boolean;
  mode: 'create' | 'edit';
  editingOutlet: OutletRecord | null;
  outlets: OutletRecord[];
  channels: ChannelRecord[];
  isUpdateMatrix: IsUpdateMatrix;
  rules: DataRule[];
  lang: Lang;
  role: UserRole;
  currentContextLabel: string;
  onClose: () => void;
  onPublishDirect: (record: OutletRecord, isNew: boolean) => void;
  onSubmitForApproval: (record: OutletRecord, isNew: boolean, dupScore: number | null) => void;
}

export const CreateEditDrawer: React.FC<CreateEditDrawerProps> = ({
  open,
  mode,
  editingOutlet,
  outlets,
  channels,
  isUpdateMatrix,
  rules,
  lang,
  role,
  currentContextLabel,
  onClose,
  onPublishDirect,
  onSubmitForApproval,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [duplicateAcknowledged, setDuplicateAcknowledged] = useState(false);

  const initialForm = useMemo(() => {
    if (mode === 'edit' && editingOutlet) {
      return {
        outlet_code: editingOutlet.outlet_code,
        outlet_name: editingOutlet.outlet_name,
        channel_uoid: editingOutlet.channel_uoid,
        outlet_type: editingOutlet.outlet_type,
        owner_name: editingOutlet.owner_name,
        contact: editingOutlet.contact,
        ward: editingOutlet.ward,
        address: editingOutlet.address,
        latitude: editingOutlet.latitude !== null ? String(editingOutlet.latitude) : '',
        longitude: editingOutlet.longitude !== null ? String(editingOutlet.longitude) : '',
        current_state: editingOutlet.current_state,
      };
    }
    return {
      outlet_code: 'OUT-0205',
      outlet_name: 'Đại lý Sữa Hương Lan 2',
      channel_uoid: channels[0]?.uoid || '',
      outlet_type: 'Đại lý cấp 1',
      owner_name: 'Trần Hương Lan',
      contact: '0988112201',
      ward: 'Phường Nhân Chính, Thanh Xuân',
      address: '110 Nguyễn Trãi, Thanh Xuân, Hà Nội',
      latitude: '20.9951',
      longitude: '105.8095',
      current_state: 'PENDING' as BusinessRecordState,
    };
  }, [mode, editingOutlet, channels]);

  const [form, setForm] = useState(initialForm);

  React.useEffect(() => {
    setForm(initialForm);
    setStep(1);
    setDuplicateAcknowledged(false);
  }, [initialForm, open]);

  // Inline DG-02 Duplicate Matching during Create (Mandatory per Pierre 14/10 Slide 22)
  const duplicateMatches = useMemo(() => {
    if (mode !== 'create') return [];
    const nameTokens = form.outlet_name.toLowerCase().trim();
    const phone = form.contact.trim();
    if (!nameTokens && !phone) return [];

    return outlets
      .map((existing) => {
        let score = 0;
        if (phone && existing.contact === phone) score += 0.55;
        if (
          nameTokens.length >= 4 &&
          (existing.outlet_name.toLowerCase().includes('hương lan') &&
            nameTokens.includes('hương lan'))
        ) {
          score += 0.37;
        } else if (
          nameTokens.length >= 4 &&
          existing.outlet_name.toLowerCase() === nameTokens
        ) {
          score += 0.45;
        }
        return { existing, score: Math.min(0.98, Number(score.toFixed(2))) };
      })
      .filter((m) => m.score >= 0.65)
      .sort((a, b) => b.score - a.score);
  }, [mode, form.outlet_name, form.contact, outlets]);

  // DG-08 Validation Engine evaluation (On Create vs On Update)
  const validationFindings = useMemo(() => {
    const findings: {
      ruleId: string;
      severity: 'BLOCKING' | 'WARNING';
      message: string;
      passed: boolean;
    }[] = [];

    const activeRules = rules.filter(
      (r) =>
        r.tableId === 'outlet' &&
        r.active &&
        (mode === 'create' ? r.operations.create : r.operations.update)
    );

    for (const r of activeRules) {
      let passed = true;
      if (r.ruleId === 'RUL-OUT-001') {
        passed = form.outlet_name.trim().length >= 3;
      } else if (r.ruleId === 'RUL-OUT-002') {
        const lat = form.latitude.trim() === '' ? null : Number(form.latitude);
        passed = lat === null || (!Number.isNaN(lat) && lat >= 8.0 && lat <= 23.5);
      } else if (r.ruleId === 'RUL-OUT-003') {
        passed = form.ward.trim().length > 0;
      } else if (r.ruleId === 'RUL-OUT-005') {
        passed = /^OUT-[0-9]{4}$/.test(form.outlet_code.trim());
      }
      findings.push({
        ruleId: r.ruleId,
        severity: r.severity,
        message: r.name[lang],
        passed,
      });
    }
    return findings;
  }, [rules, mode, form, lang]);

  const blockingFailures = validationFindings.filter((f) => !f.passed && f.severity === 'BLOCKING');
  const warningFailures = validationFindings.filter((f) => !f.passed && f.severity === 'WARNING');

  if (!open) return null;

  // DG-09 Field Editability check per current_state
  const isFieldEditable = (fieldKey: string): boolean => {
    if (mode === 'create') return true;
    const row = isUpdateMatrix[fieldKey];
    if (!row) return true;
    return Boolean(row[form.current_state]);
  };

  const buildOutletPayload = (govStatus: OutletRecord['governance_status']): OutletRecord => ({
    uoid: editingOutlet?.uoid || `c9900000-0000-4000-8000-${Math.floor(100000000000 + Math.random() * 899999999999)}`,
    sourceOid: editingOutlet?.sourceOid || 'ODS-DIRECT',
    sourceSystem: editingOutlet?.sourceSystem || 'ODS Master',
    outlet_code: form.outlet_code.trim(),
    outlet_name: form.outlet_name.trim(),
    channel_uoid: form.channel_uoid,
    outlet_type: form.outlet_type,
    owner_name: form.owner_name,
    contact: form.contact,
    ward: form.ward,
    address: form.address,
    latitude: form.latitude.trim() === '' ? null : Number(form.latitude),
    longitude: form.longitude.trim() === '' ? null : Number(form.longitude),
    current_state: form.current_state,
    governance_status: govStatus,
    dq_flag: warningFailures.length > 0 ? 'WARNING' : null,
    updated_at: '2026-10-15 14:30',
  });

  const renderField = (
    key: keyof typeof form,
    labelVi: string,
    labelEn: string,
    opts?: { mono?: boolean; placeholder?: string }
  ) => {
    const editable = isFieldEditable(key);
    return (
      <div>
        <div className="flex items-center justify-between mb-1">
          <label htmlFor={`field-${String(key)}`} className="text-[12px] font-semibold text-[#0F172A]">
            {lang === 'vi' ? labelVi : labelEn}
          </label>
          {!editable && (
            <span
              className="inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 border border-slate-300"
              title="Locked by DG-09 isUpdate Matrix"
            >
              <LockKey size={11} weight="bold" />
              DG-09 Locked ({form.current_state})
            </span>
          )}
        </div>
        <input
          id={`field-${String(key)}`}
          name={String(key)}
          type="text"
          disabled={!editable || step === 3}
          value={form[key]}
          placeholder={opts?.placeholder}
          onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
          className={`w-full px-2.5 py-1.5 rounded-[4px] border text-[12.5px] ${
            opts?.mono ? 'font-mono' : ''
          } ${
            editable
              ? 'bg-white border-[#CBD5E1] text-[#0F172A] focus:outline-none focus:border-[#0F5A3C]'
              : 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed'
          }`}
        />
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-slate-900/45 flex justify-end z-50">
      <div className="w-full max-w-[640px] bg-white h-full shadow-2xl border-l border-[#CBD5E1] flex flex-col">
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#0C1713] text-white flex items-center justify-between shrink-0">
          <div>
            <div className="text-[11px] text-[#6EE7B7] font-mono">
              {currentContextLabel} · {mode === 'create' ? 'DG-01 Create + DG-02 Match' : 'DG-01 Update + DG-09 State Lock'}
            </div>
            <h2 className="text-[16px] font-bold">
              {mode === 'create'
                ? lang === 'vi'
                  ? 'Tạo Điểm bán mới (Chu trình 3 bước)'
                  : 'Create Master Outlet (3-Step Lifecycle)'
                : lang === 'vi'
                ? `Hiệu chỉnh Điểm bán ${editingOutlet?.outlet_code}`
                : `Edit Master Outlet ${editingOutlet?.outlet_code}`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-1 text-slate-300 hover:text-white text-[14px] cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* 3-STEP LIFECYCLE STEPPER: 1. Preproduction → 2. Validate → 3. Publish */}
        <div className="px-5 py-3 bg-[#F8FAFC] border-b border-[#DDE3EA] grid grid-cols-3 gap-2 shrink-0">
          {[
            {
              n: 1 as const,
              vi: '1. Preproduction (Nháp)',
              en: '1. Preproduction Draft',
              subVi: 'Nhập liệu & dò trùng',
              subEn: 'Stage & duplicate check',
            },
            {
              n: 2 as const,
              vi: '2. Validate (Kiểm tra)',
              en: '2. Validate Rules',
              subVi: 'Chạy quy tắc DG-08',
              subEn: 'Evaluate DG-08 rules',
            },
            {
              n: 3 as const,
              vi: '3. Publish (Xuất bản)',
              en: '3. Publish / Approve',
              subVi: 'Đẩy vào ODS / 4-Mắt',
              subEn: 'Commit or 4-Eyes',
            },
          ].map((s) => {
            const active = step === s.n;
            const done = step > s.n;
            return (
              <button
                key={s.n}
                type="button"
                onClick={() => {
                  if (s.n === 1) setStep(1);
                  if (s.n === 2) setStep(2);
                  if (s.n === 3 && blockingFailures.length === 0) setStep(3);
                }}
                className={`p-2 rounded-[4px] border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#ECFDF5] border-[#0F5A3C] text-[#0F5A3C]'
                    : done
                    ? 'bg-white border-[#A7F3D0] text-[#047857]'
                    : 'bg-white border-[#DDE3EA] text-slate-500'
                }`}
              >
                <div className="text-[11.5px] font-bold truncate">{lang === 'vi' ? s.vi : s.en}</div>
                <div className="text-[10.5px] opacity-80 truncate">
                  {lang === 'vi' ? s.subVi : s.subEn}
                </div>
              </button>
            );
          })}
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* State Lock Notice in Edit Mode */}
          {mode === 'edit' && (
            <div className="p-3 rounded-[4px] bg-[#F8FAFC] border border-[#DDE3EA] flex items-center justify-between gap-2">
              <div className="text-[12px] text-[#334155]">
                <span className="font-semibold">
                  {lang === 'vi' ? 'Trạng thái bản ghi hiện tại: ' : 'Current Record State: '}
                </span>
                <BusinessStateBadge state={form.current_state} lang={lang} />
                <p className="text-[11px] text-slate-500 mt-1">
                  {lang === 'vi'
                    ? 'Các trường khóa/mở tự động dựa trên cấu hình Ma trận isUpdate (DG-09).'
                    : 'Fields automatically lock or unlock based on the DG-09 Field × State isUpdate matrix.'}
                </p>
              </div>
              <select
                value={form.current_state}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    current_state: e.target.value as BusinessRecordState,
                  }))
                }
                className="px-2 py-1 rounded border border-[#CBD5E1] text-[11.5px] font-mono bg-white cursor-pointer"
              >
                <option value="PENDING">PENDING</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="SUSPENDED">SUSPENDED</option>
                <option value="CLOSED">CLOSED</option>
              </select>
            </div>
          )}

          {/* INLINE DG-02 DUPLICATE DETECTION BANNER (During Create) */}
          {mode === 'create' && duplicateMatches.length > 0 && (
            <div className="p-3.5 rounded-[5px] bg-[#FFFBEB] border border-[#FCD34D] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-bold text-[#92400E] flex items-center gap-1.5">
                  <GitDiff size={15} weight="bold" />
                  {lang === 'vi'
                    ? `Phát hiện ${duplicateMatches.length} Điểm bán nghi trùng lặp (DG-02 Inline Match)`
                    : `Detected ${duplicateMatches.length} Potential Duplicate Outlet(s) (DG-02 Inline Match)`}
                </span>
                <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#FEF3C7] text-[#B45309]">
                  Max Score: {duplicateMatches[0].score}
                </span>
              </div>
              {duplicateMatches.map(({ existing, score }) => (
                <div
                  key={existing.uoid}
                  className="p-2.5 bg-white rounded-[4px] border border-[#FDE68A] flex items-center justify-between text-[12px]"
                >
                  <div>
                    <div className="font-semibold text-[#0F172A]">
                      {existing.outlet_name}{' '}
                      <span className="font-mono text-[#0F5A3C]">({existing.outlet_code})</span>
                    </div>
                    <div className="text-[11px] text-slate-600">
                      {existing.address} · SĐT: <span className="font-mono">{existing.contact}</span>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-[#B45309]">
                    {Math.round(score * 100)}% match
                  </span>
                </div>
              ))}
              <label className="flex items-center gap-2 text-[11.5px] font-medium text-[#92400E] pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  name="duplicateAcknowledged"
                  aria-label="Confirm distinct outlet"
                  checked={duplicateAcknowledged}
                  onChange={(e) => setDuplicateAcknowledged(e.target.checked)}
                  className="accent-[#0F5A3C]"
                />
                <span>
                  {lang === 'vi'
                    ? 'Tôi xác nhận đây là chi nhánh mới độc lập, không phải bản ghi trùng.'
                    : 'I confirm this is a distinct new branch and not a duplicate entity.'}
                </span>
              </label>
            </div>
          )}

          {/* STEP 1 & 2 FORM FIELDS (No UOID or Creation Timestamp asked!) */}
          {(step === 1 || step === 2) && (
            <div className="grid grid-cols-2 gap-3.5">
              {renderField('outlet_code', 'Mã điểm bán *', 'Outlet Code *', { mono: true })}
              {renderField('outlet_name', 'Tên điểm bán *', 'Outlet Name *')}

              <div className="col-span-2">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[12px] font-semibold text-[#0F172A]">
                    {lang === 'vi' ? 'Kênh bán hàng (Khóa ngoại đọc theo nhãn) *' : 'Sales Channel (Readable Foreign Key) *'}
                  </label>
                  {!isFieldEditable('channel_uoid') && (
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 border border-slate-300">
                      DG-09 Locked
                    </span>
                  )}
                </div>
                <select
                  disabled={!isFieldEditable('channel_uoid')}
                  value={form.channel_uoid}
                  onChange={(e) => setForm((prev) => ({ ...prev, channel_uoid: e.target.value }))}
                  className="w-full px-2.5 py-1.5 rounded-[4px] border border-[#CBD5E1] text-[12.5px] bg-white disabled:bg-slate-100"
                >
                  {channels.map((ch) => (
                    <option key={ch.uoid} value={ch.uoid}>
                      {lang === 'vi' ? ch.channel_name_vi : ch.channel_name_en} ({ch.channel_code})
                    </option>
                  ))}
                </select>
              </div>

              {renderField('outlet_type', 'Loại hình cửa hàng', 'Outlet Format')}
              {renderField('owner_name', 'Chủ điểm bán', 'Owner Full Name')}
              {renderField('contact', 'Số điện thoại', 'Phone Number', { mono: true })}
              {renderField('ward', 'Phường / Xã', 'Ward / Commune')}
              <div className="col-span-2">
                {renderField('address', 'Địa chỉ chi tiết', 'Street Address')}
              </div>
              {renderField('latitude', 'Vĩ độ (Latitude: 8.0 – 23.5)', 'Latitude (8.0 – 23.5)', {
                mono: true,
              })}
              {renderField('longitude', 'Kinh độ (Longitude)', 'Longitude', { mono: true })}
            </div>
          )}

          {/* STEP 2: VALIDATION REPORT (DG-08 On Create / On Update) */}
          {step >= 2 && (
            <div className="border border-[#DDE3EA] rounded-[5px] overflow-hidden">
              <div className="px-3.5 py-2 bg-[#F8FAFC] border-b border-[#DDE3EA] flex items-center justify-between">
                <span className="text-[12px] font-bold text-[#0F172A] flex items-center gap-1.5">
                  <ShieldCheck size={15} className="text-[#0F5A3C]" />
                  {lang === 'vi'
                    ? `Kết quả kiểm tra Quy tắc DG-08 (${mode === 'create' ? 'On Create' : 'On Update'})`
                    : `DG-08 Rule Evaluation (${mode === 'create' ? 'On Create' : 'On Update'})`}
                </span>
                {blockingFailures.length === 0 ? (
                  <GovernanceBadge status="VALIDATED" lang={lang} />
                ) : (
                  <GovernanceBadge status="BLOCKING" lang={lang} />
                )}
              </div>
              <div className="divide-y divide-[#DDE3EA] text-[12px]">
                {validationFindings.map((f) => (
                  <div key={f.ruleId} className="px-3.5 py-2 flex items-center justify-between bg-white">
                    <div className="flex items-center gap-2">
                      {f.passed ? (
                        <CheckCircle size={15} weight="fill" className="text-[#10B981]" />
                      ) : f.severity === 'BLOCKING' ? (
                        <XCircle size={15} weight="fill" className="text-[#EF4444]" />
                      ) : (
                        <Warning size={15} weight="fill" className="text-[#D97706]" />
                      )}
                      <span className="font-mono text-[11px] font-semibold text-slate-600">
                        {f.ruleId}
                      </span>
                      <span className={f.passed ? 'text-slate-700' : 'font-semibold text-[#0F172A]'}>
                        {f.message}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500">{f.severity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: PUBLISH OR FOUR-EYES SUBMISSION */}
          {step === 3 && (
            <div className="p-4 rounded-[5px] bg-[#ECFDF5]/60 border border-[#A7F3D0] space-y-3 text-[12.5px]">
              <div className="flex items-center gap-2 font-bold text-[#047857] text-[14px]">
                <Sparkle size={18} weight="fill" />
                <span>
                  {lang === 'vi'
                    ? 'Bản ghi đã vượt qua bước Kiểm tra (Validated) — Sẵn sàng Xuất bản'
                    : 'Record Validated — Ready for Publication / Four-Eyes Approval'}
                </span>
              </div>
              <p className="text-[#334155]">
                {lang === 'vi'
                  ? `Khi xuất bản trong không gian "${currentContextLabel}", hệ thống sẽ tự động sinh khóa trục ODS Header UOID, đóng bản chụp Living Data cũ (Valid_To) và ghi bản chụp Living Data mới hoàn chỉnh.`
                  : `Publishing in "${currentContextLabel}" automatically assigns/retains the Header UOID, closes the prior Living Data interval (Valid_To), and writes a complete new Living Data snapshot.`}
              </p>
              {warningFailures.length > 0 && (
                <div className="p-2.5 rounded bg-[#FFFBEB] border border-[#FCD34D] text-[#92400E] text-[12px]">
                  {lang === 'vi'
                    ? `Lưu ý: Có ${warningFailures.length} cảnh báo mức WARNING không chặn xuất bản nhưng sẽ được ghi nhận sang bảng Chất lượng dữ liệu (DG-10).`
                    : `Note: ${warningFailures.length} non-blocking WARNING finding(s) will be logged in DG-10 Data Quality.`}
                </div>
              )}
            </div>
          )}
        </div>

        {/* FOOTER ACTIONS */}
        <div className="px-5 py-3.5 bg-[#F8FAFC] border-t border-[#DDE3EA] flex items-center justify-between shrink-0">
          <div className="text-[11px] text-slate-500">
            {lang === 'vi'
              ? 'UOID & Creation Timestamp do ODS tự sinh'
              : 'UOID & Creation Timestamp auto-generated by ODS'}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-[4px] border border-[#CBD5E1] bg-white text-[12px] font-medium cursor-pointer"
            >
              {lang === 'vi' ? 'Đóng' : 'Cancel'}
            </button>

            {step === 1 && (
              <button
                type="button"
                disabled={mode === 'create' && duplicateMatches.length > 0 && !duplicateAcknowledged}
                onClick={() => setStep(2)}
                className="px-3.5 py-1.5 rounded-[4px] bg-[#0F5A3C] hover:bg-[#0B462E] disabled:opacity-40 text-white text-[12px] font-semibold cursor-pointer"
              >
                {lang === 'vi' ? 'Lưu Preproduction & Kiểm tra →' : 'Save to Preproduction & Validate →'}
              </button>
            )}

            {step === 2 && (
              <>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-3 py-1.5 rounded-[4px] border border-[#CBD5E1] bg-white text-[12px] font-medium cursor-pointer"
                >
                  {lang === 'vi' ? '← Sửa lại nháp' : '← Back to Draft'}
                </button>
                <button
                  type="button"
                  disabled={blockingFailures.length > 0}
                  onClick={() => setStep(3)}
                  className="px-3.5 py-1.5 rounded-[4px] bg-[#0F5A3C] hover:bg-[#0B462E] disabled:opacity-40 text-white text-[12px] font-semibold cursor-pointer"
                >
                  {lang === 'vi' ? 'Tiếp tục tới Xuất bản →' : 'Proceed to Publish →'}
                </button>
              </>
            )}

            {step === 3 && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    const rec = buildOutletPayload('PENDING');
                    onSubmitForApproval(
                      rec,
                      mode === 'create',
                      duplicateMatches[0]?.score ?? null
                    );
                    onClose();
                  }}
                  className="px-3.5 py-1.5 rounded-[4px] bg-[#0369A1] hover:bg-[#075985] text-white text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <PaperPlaneTilt size={14} weight="bold" />
                  <span>
                    {lang === 'vi' ? 'Gửi Phê duyệt 4 mắt (DG-07)' : 'Submit Four-Eyes Approval (DG-07)'}
                  </span>
                </button>
                {role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => {
                      const rec = buildOutletPayload('PUBLISHED');
                      onPublishDirect(rec, mode === 'create');
                      onClose();
                    }}
                    className="px-3.5 py-1.5 rounded-[4px] bg-[#0F5A3C] hover:bg-[#0B462E] text-white text-[12px] font-semibold cursor-pointer"
                  >
                    {lang === 'vi' ? 'Xuất bản ngay (Admin)' : 'Publish Directly (Admin)'}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
