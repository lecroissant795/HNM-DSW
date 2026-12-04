import React, { useState } from 'react';
import {
  ArrowCounterClockwise,
  CheckCircle,
  GitMerge,
  Plus,
  Sliders,
  Trash,
} from '@phosphor-icons/react';
import {
  Lang,
  MatchCandidateGroup,
  MatchFieldRule,
  MergeAuditEntry,
  OutletRecord,
  UserRole,
} from '../../types';
import { GovernanceBadge, TechnicalIdentifierInspector } from '../SharedPrimitives';

interface DG02MatchingViewProps {
  lang: Lang;
  role: UserRole;
  outlets: OutletRecord[];
  matchGroups: MatchCandidateGroup[];
  mergeAudit: MergeAuditEntry[];
  matchRules: MatchFieldRule[];
  threshold: number;
  setThreshold: (n: number) => void;
  setMatchRules: React.Dispatch<React.SetStateAction<MatchFieldRule[]>>;
  onExecuteMerge: (groupId: string, chosenName: string, chosenAddress: string) => void;
  onUndoMerge: (mergeId: string) => void;
}

export const DG02MatchingView: React.FC<DG02MatchingViewProps> = ({
  lang,
  role,
  outlets,
  matchGroups,
  mergeAudit,
  matchRules,
  threshold,
  setThreshold,
  setMatchRules,
  onExecuteMerge,
  onUndoMerge,
}) => {
  const [subTab, setSubTab] = useState<'candidates' | 'audit' | 'rules'>('candidates');
  const [pickRightName, setPickRightName] = useState(false);
  const [pickRightAddress, setPickRightAddress] = useState(false);
  const [rulesSavedToast, setRulesSavedToast] = useState(false);

  const activeGroup = matchGroups.find((g) => g.status === 'PENDING') || matchGroups[0];
  const leftRec = outlets.find((o) => o.uoid === activeGroup?.leftUoid);
  const rightRec = outlets.find((o) => o.uoid === activeGroup?.rightUoid);

  return (
    <div className="space-y-3">
      {/* Sub-navigation */}
      <div className="bg-white border border-[#DDE3EA] rounded-[5px] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('candidates')}
            className={`px-3 py-1.5 rounded-[4px] text-[12px] font-semibold cursor-pointer ${
              subTab === 'candidates'
                ? 'bg-[#0F5A3C] text-white'
                : 'bg-[#F8FAFC] text-[#334155] border border-[#DDE3EA]'
            }`}
          >
            {lang === 'vi'
              ? `Nhóm nghi trùng (${matchGroups.filter((g) => g.status === 'PENDING').length})`
              : `Candidate Pairs (${matchGroups.filter((g) => g.status === 'PENDING').length})`}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('audit')}
            className={`px-3 py-1.5 rounded-[4px] text-[12px] font-semibold cursor-pointer ${
              subTab === 'audit'
                ? 'bg-[#0F5A3C] text-white'
                : 'bg-[#F8FAFC] text-[#334155] border border-[#DDE3EA]'
            }`}
          >
            {lang === 'vi'
              ? `Lịch sử Hợp nhất & Hoàn tác (${mergeAudit.length})`
              : `Merge Ledger & Undo (${mergeAudit.length})`}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('rules')}
            className={`px-3 py-1.5 rounded-[4px] text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer ${
              subTab === 'rules'
                ? 'bg-[#0F5A3C] text-white'
                : 'bg-[#F8FAFC] text-[#334155] border border-[#DDE3EA]'
            }`}
          >
            <Sliders size={14} />
            <span>
              {lang === 'vi'
                ? 'Quy tắc Đối sánh (Cho phép chỉnh sửa)'
                : 'Matching Rules (Editable)'}
            </span>
          </button>
        </div>
        <div className="text-[11.5px] text-slate-500 font-mono">
          Threshold: &ge; {threshold.toFixed(2)}
        </div>
      </div>

      {/* TAB 1: CANDIDATE COMPARISON & GOLDEN RECORD SURVIVORSHIP */}
      {subTab === 'candidates' && (
        <div className="bg-white border border-[#DDE3EA] rounded-[5px] p-4 space-y-4">
          {!activeGroup || activeGroup.status !== 'PENDING' || !leftRec || !rightRec ? (
            <div className="p-6 text-center text-slate-500">
              <CheckCircle size={28} weight="fill" className="text-[#10B981] mx-auto mb-2" />
              <div className="font-semibold text-[#0F172A]">
                {lang === 'vi'
                  ? 'Tất cả nhóm nghi trùng trên bảng Điểm bán đã được xử lý.'
                  : 'All duplicate candidate groups on Outlet have been resolved.'}
              </div>
              <button
                type="button"
                onClick={() => setSubTab('audit')}
                className="mt-2 text-[12px] font-semibold text-[#0F5A3C] hover:underline cursor-pointer"
              >
                {lang === 'vi' ? 'Xem lịch sử hợp nhất hoặc Hoàn tác (Undo) →' : 'View Merge Ledger or Undo Merge →'}
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DDE3EA]">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[12px] font-bold text-[#0F5A3C]">
                      {activeGroup.groupId}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A] font-mono text-[11px] font-bold">
                      Match Score: {(activeGroup.score * 100).toFixed(0)}%
                    </span>
                  </div>
                  <p className="text-[12.5px] text-[#334155] mt-1">{activeGroup.reason[lang]}</p>
                </div>
                <button
                  type="button"
                  disabled={role === 'approver'}
                  onClick={() =>
                    onExecuteMerge(
                      activeGroup.groupId,
                      pickRightName ? rightRec.outlet_name : leftRec.outlet_name,
                      pickRightAddress ? rightRec.address : leftRec.address
                    )
                  }
                  className="px-4 py-2 rounded-[4px] bg-[#0F5A3C] hover:bg-[#0B462E] disabled:opacity-40 text-white text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <GitMerge size={15} weight="bold" />
                  <span>
                    {lang === 'vi'
                      ? 'Hợp nhất thành Bản ghi Vàng (Golden Record)'
                      : 'Merge into Surviving Golden Record'}
                  </span>
                </button>
              </div>

              {/* Side-by-side field survivorship matrix */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[12.5px]">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-[#DDE3EA] text-[11px] uppercase text-slate-600">
                      <th className="p-2.5">{lang === 'vi' ? 'Thuộc tính' : 'Attribute'}</th>
                      <th className="p-2.5 bg-[#ECFDF5]/60 text-[#047857]">
                        {lang === 'vi'
                          ? `Bản ghi giữ lại (Master): ${leftRec.outlet_code}`
                          : `Surviving Record: ${leftRec.outlet_code}`}
                      </th>
                      <th className="p-2.5">
                        {lang === 'vi'
                          ? `Bản ghi gộp vào (Retired): ${rightRec.outlet_code}`
                          : `Non-Surviving Candidate: ${rightRec.outlet_code}`}
                      </th>
                      <th className="p-2.5">{lang === 'vi' ? 'Giá trị sau hợp nhất' : 'Golden Record Preview'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDE3EA]">
                    <tr>
                      <td className="p-2.5 font-semibold text-slate-600">
                        {lang === 'vi' ? 'Mã nghiệp vụ' : 'Outlet Code'}
                      </td>
                      <td className="p-2.5 font-mono font-bold text-[#047857]">{leftRec.outlet_code}</td>
                      <td className="p-2.5 font-mono text-slate-500">{rightRec.outlet_code}</td>
                      <td className="p-2.5 font-mono font-bold">{leftRec.outlet_code}</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-semibold text-slate-600">
                        {lang === 'vi' ? 'Tên điểm bán (Chọn giá trị)' : 'Outlet Name (Pick Survivor)'}
                      </td>
                      <td className="p-2.5">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="survivor_outlet_name"
                            aria-label="Keep left outlet name"
                            checked={!pickRightName}
                            onChange={() => setPickRightName(false)}
                            className="accent-[#0F5A3C]"
                          />
                          <span>{leftRec.outlet_name}</span>
                        </label>
                      </td>
                      <td className="p-2.5">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="survivor_outlet_name"
                            aria-label="Keep right outlet name"
                            checked={pickRightName}
                            onChange={() => setPickRightName(true)}
                            className="accent-[#0F5A3C]"
                          />
                          <span>{rightRec.outlet_name}</span>
                        </label>
                      </td>
                      <td className="p-2.5 font-semibold text-[#0F5A3C]">
                        {pickRightName ? rightRec.outlet_name : leftRec.outlet_name}
                      </td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-semibold text-slate-600">
                        {lang === 'vi' ? 'Địa chỉ (Chọn giá trị)' : 'Street Address (Pick Survivor)'}
                      </td>
                      <td className="p-2.5">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="survivor_outlet_address"
                            aria-label="Keep left outlet address"
                            checked={!pickRightAddress}
                            onChange={() => setPickRightAddress(false)}
                            className="accent-[#0F5A3C]"
                          />
                          <span>{leftRec.address}</span>
                        </label>
                      </td>
                      <td className="p-2.5">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="survivor_outlet_address"
                            aria-label="Keep right outlet address"
                            checked={pickRightAddress}
                            onChange={() => setPickRightAddress(true)}
                            className="accent-[#0F5A3C]"
                          />
                          <span>{rightRec.address}</span>
                        </label>
                      </td>
                      <td className="p-2.5 font-semibold text-[#0F5A3C]">
                        {pickRightAddress ? rightRec.address : leftRec.address}
                      </td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-semibold text-slate-600">
                        {lang === 'vi' ? 'Số điện thoại' : 'Phone Contact'}
                      </td>
                      <td className="p-2.5 font-mono">{leftRec.contact}</td>
                      <td className="p-2.5 font-mono">{rightRec.contact}</td>
                      <td className="p-2.5 font-mono">{leftRec.contact}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* FK Realignment & Identity Traceability Note (Pierre 14/10 Slide 22) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded-[4px] bg-[#F8FAFC] border border-[#DDE3EA] text-[12px]">
                  <div className="font-semibold text-[#0F172A] mb-1">
                    {lang === 'vi'
                      ? 'Bảo toàn Khóa ngoại & Truy vết UOID sau Hợp nhất'
                      : 'Post-Merge FK Realignment & UOID Traceability'}
                  </div>
                  <p className="text-slate-600">
                    {lang === 'vi'
                      ? `${activeGroup.impactedFkCount} bản ghi Yêu cầu đổi điểm bán (OCR-0003) sẽ tự động cập nhật khóa ngoại về Header UOID giữ lại. Khóa nguồn (${rightRec.sourceSystem}: ${rightRec.sourceOid}) được gắn sang bản ghi vàng trong ODS.Identity_Management.`
                      : `${activeGroup.impactedFkCount} linked Outlet Change Request(s) automatically realign to the surviving Header UOID. Source OID (${rightRec.sourceSystem}: ${rightRec.sourceOid}) is preserved in ODS.Identity_Management.`}
                  </p>
                </div>
                <TechnicalIdentifierInspector
                  odsUoid={`${leftRec.uoid} (Surviving) ← ${rightRec.uoid} (Retired)`}
                  sourceSystem={`${leftRec.sourceSystem} + ${rightRec.sourceSystem}`}
                  sourceOid={`${leftRec.sourceOid} + ${rightRec.sourceOid}`}
                  lang={lang}
                />
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: MERGE HISTORY & UNDO MERGE */}
      {subTab === 'audit' && (
        <div className="bg-white border border-[#DDE3EA] rounded-[5px] overflow-hidden">
          <table className="w-full text-left border-collapse text-[12.5px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#DDE3EA] text-[11px] uppercase text-slate-600">
                <th className="p-3">Merge ID</th>
                <th className="p-3">{lang === 'vi' ? 'Bản ghi giữ lại' : 'Surviving Record'}</th>
                <th className="p-3">{lang === 'vi' ? 'Bản ghi đã gộp' : 'Merged Record'}</th>
                <th className="p-3">{lang === 'vi' ? 'FK cập nhật' : 'Realigned FKs'}</th>
                <th className="p-3">{lang === 'vi' ? 'Người thực hiện' : 'Executed By'}</th>
                <th className="p-3">{lang === 'vi' ? 'Trạng thái / Hoàn tác' : 'Status / Undo'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE3EA]">
              {mergeAudit.map((m) => (
                <tr key={m.mergeId}>
                  <td className="p-3 font-mono font-semibold text-[#0F5A3C]">{m.mergeId}</td>
                  <td className="p-3 font-mono font-bold">{m.survivingCode}</td>
                  <td className="p-3 font-mono text-slate-600">{m.retiredCode}</td>
                  <td className="p-3 font-mono">{m.realignedFkCount} records</td>
                  <td className="p-3 text-slate-600">
                    {m.mergedBy} · <span className="font-mono text-[11px]">{m.mergedAt}</span>
                  </td>
                  <td className="p-3">
                    {m.undone ? (
                      <GovernanceBadge status="REJECTED" lang={lang} />
                    ) : (
                      <button
                        type="button"
                        onClick={() => onUndoMerge(m.mergeId)}
                        className="px-2.5 py-1 rounded-[4px] border border-[#CBD5E1] hover:border-[#B91C1C] hover:text-[#B91C1C] text-[11.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <ArrowCounterClockwise size={13} weight="bold" />
                        <span>{lang === 'vi' ? 'Hoàn tác gộp (Undo Merge)' : 'Undo Merge'}</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: EDITABLE MATCHING RULES (Removes Slide 21 lock!) */}
      {subTab === 'rules' && (
        <div className="bg-white border border-[#DDE3EA] rounded-[5px] p-4 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#DDE3EA]">
            <div>
              <h3 className="text-[14px] font-bold text-[#0F172A]">
                {lang === 'vi'
                  ? 'Cấu hình Quy tắc Đối sánh — Bảng Điểm bán (Cho phép chỉnh sửa & lưu phiên bản)'
                  : 'Editable Matching Rules — Table Outlet (Versioned Configuration)'}
              </h3>
              <p className="text-[12px] text-slate-500">
                {lang === 'vi'
                  ? 'Đã gỡ bỏ hạn chế khóa cứng quy tắc trên bản cũ: Admin có thể điều chỉnh trọng số, thuật toán và ngưỡng điểm bất kỳ lúc nào.'
                  : 'Resolves Pierre Slide 21: Matching rules remain editable after initial save and trigger a fresh candidate scan.'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-[12px] font-semibold text-slate-700">
                {lang === 'vi' ? 'Ngưỡng điểm (Threshold):' : 'Score Threshold:'}
              </label>
              <input
                type="number"
                name="score_threshold"
                aria-label="Match score threshold"
                step="0.05"
                min="0.5"
                max="1.0"
                disabled={role !== 'admin'}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="w-20 px-2 py-1 rounded border border-[#CBD5E1] font-mono text-[12px]"
              />
            </div>
          </div>

          <div className="space-y-2">
            {matchRules.map((r, idx) => (
              <div
                key={r.id}
                className="grid grid-cols-12 gap-3 items-center p-2.5 rounded-[4px] bg-[#F8FAFC] border border-[#DDE3EA]"
              >
                <div className="col-span-4 font-semibold text-[12.5px]">{r.label[lang]}</div>
                <div className="col-span-4">
                  <select
                    disabled={role !== 'admin'}
                    value={r.method}
                    onChange={(e) => {
                      const next = [...matchRules];
                      next[idx] = { ...r, method: e.target.value as MatchFieldRule['method'] };
                      setMatchRules(next);
                    }}
                    className="w-full px-2 py-1 rounded border border-[#CBD5E1] bg-white text-[12px]"
                  >
                    <option value="EXACT">EXACT — Khớp chính xác</option>
                    <option value="FUZZY_TRIGRAM">FUZZY — Tương đồng chuỗi (Trigram)</option>
                    <option value="GEO_DISTANCE">GEO_DISTANCE — Khoảng cách GPS &lt; 50m</option>
                  </select>
                </div>
                <div className="col-span-3 flex items-center gap-2">
                  <span className="text-[11px] text-slate-500">Weight:</span>
                  <input
                    type="number"
                    name={`weight_${r.id}`}
                    aria-label={`Weight for ${r.field}`}
                    step="0.05"
                    min="0.05"
                    max="1.0"
                    disabled={role !== 'admin'}
                    value={r.weight}
                    onChange={(e) => {
                      const next = [...matchRules];
                      next[idx] = { ...r, weight: Number(e.target.value) };
                      setMatchRules(next);
                    }}
                    className="w-20 px-2 py-1 rounded border border-[#CBD5E1] bg-white font-mono text-[12px]"
                  />
                </div>
                <div className="col-span-1 text-right">
                  {role === 'admin' && matchRules.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setMatchRules(matchRules.filter((item) => item.id !== r.id))}
                      className="text-slate-400 hover:text-[#B91C1C] cursor-pointer"
                    >
                      <Trash size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2">
            {role === 'admin' ? (
              <button
                type="button"
                onClick={() =>
                  setMatchRules([
                    ...matchRules,
                    {
                      id: `mr-${Date.now()}`,
                      field: 'latitude_longitude',
                      label: { vi: 'Tọa độ GPS (Lat/Lng)', en: 'GPS Coordinates (Lat/Lng)' },
                      method: 'GEO_DISTANCE',
                      weight: 0.15,
                    },
                  ])
                }
                className="px-3 py-1.5 rounded-[4px] border border-[#CBD5E1] bg-white text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus size={13} />
                <span>{lang === 'vi' ? 'Thêm trường đối sánh' : 'Add Match Field'}</span>
              </button>
            ) : (
              <span className="text-[11.5px] text-slate-500 italic">
                {lang === 'vi'
                  ? 'Chuyển sang vai trò Admin ở thanh trên cùng để chỉnh sửa trọng số quy tắc.'
                  : 'Switch to Admin role in the top header to edit matching weights.'}
              </span>
            )}

            {role === 'admin' && (
              <div className="flex items-center gap-3">
                {rulesSavedToast && (
                  <span className="text-[12px] text-[#047857] font-semibold">
                    ✓ {lang === 'vi' ? 'Đã lưu phiên bản quy tắc v2 & quét lại!' : 'Saved rule version & re-scanned!'}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setRulesSavedToast(true);
                    setTimeout(() => setRulesSavedToast(false), 3000);
                  }}
                  className="px-4 py-1.5 rounded-[4px] bg-[#0F5A3C] text-white text-[12px] font-semibold cursor-pointer"
                >
                  {lang === 'vi' ? 'Cập nhật Quy tắc & Quét lại' : 'Save Updated Rules & Re-Scan'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
