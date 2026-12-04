import React, { useState } from 'react';
import {
  ArrowCounterClockwise,
  CheckCircle,
  ClockCounterClockwise,
  GitBranch,
  LockKey,
  ShieldWarning,
} from '@phosphor-icons/react';
import { INITIAL_LIVING_HISTORY } from '../../data/hanoimilkData';
import { Lang, UserRole } from '../../types';
import { GovernanceBadge } from '../SharedPrimitives';

/**
 * DG-05: Standardized Header + Living Data History Timeline & Diff + Admin Attribute Selector
 */
export const DG05HistoryView: React.FC<{
  lang: Lang;
  role: UserRole;
  historisedFields: Record<string, boolean>;
  setHistorisedFields: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
}> = ({ lang, role, historisedFields, setHistorisedFields }) => {
  const [subView, setSubView] = useState<'timeline' | 'config'>('timeline');
  const [leftIdx, setLeftIdx] = useState(1); // Seq #2
  const [rightIdx, setRightIdx] = useState(0); // Seq #3 (Current)

  const snapA = INITIAL_LIVING_HISTORY[leftIdx];
  const snapB = INITIAL_LIVING_HISTORY[rightIdx];

  const logicalLabels: Record<string, { vi: string; en: string }> = {
    outlet_code: { vi: 'Mã điểm bán', en: 'Outlet Code' },
    outlet_name: { vi: 'Tên điểm bán', en: 'Outlet Name' },
    channel_label: { vi: 'Kênh bán hàng (FK → Header UOID)', en: 'Sales Channel (FK → Header UOID)' },
    owner_name: { vi: 'Chủ điểm bán', en: 'Owner Name' },
    contact: { vi: 'Số điện thoại', en: 'Phone Contact' },
    ward: { vi: 'Phường / Xã', en: 'Ward' },
    address: { vi: 'Địa chỉ', en: 'Address' },
    latitude: { vi: 'Vĩ độ (Latitude)', en: 'Latitude' },
    longitude: { vi: 'Kinh độ (Longitude)', en: 'Longitude' },
    current_state: { vi: 'Trạng thái nghiệp vụ', en: 'Business State' },
  };

  const configFieldLabels: { key: string; vi: string; en: string }[] = [
    { key: 'outlet_code', vi: 'Mã điểm bán', en: 'Outlet Code' },
    { key: 'outlet_name', vi: 'Tên điểm bán', en: 'Outlet Name' },
    { key: 'channel_uoid', vi: 'Kênh bán hàng (Tham chiếu Header UOID)', en: 'Sales Channel Reference (Header UOID)' },
    { key: 'outlet_type', vi: 'Loại hình cửa hàng', en: 'Outlet Format' },
    { key: 'owner_name', vi: 'Chủ điểm bán', en: 'Owner Name' },
    { key: 'contact', vi: 'Điện thoại liên hệ', en: 'Phone Contact' },
    { key: 'ward', vi: 'Phường / Xã', en: 'Ward' },
    { key: 'address', vi: 'Địa chỉ chi tiết', en: 'Street Address' },
    { key: 'latitude', vi: 'Vĩ độ GPS', en: 'GPS Latitude' },
    { key: 'longitude', vi: 'Kinh độ GPS', en: 'GPS Longitude' },
    { key: 'current_state', vi: 'Trạng thái nghiệp vụ', en: 'Business State' },
    { key: 'internal_notes', vi: 'Ghi chú nội bộ tạm thời', en: 'Ephemeral Internal Remark' },
  ];

  return (
    <div className="space-y-3">
      {/* Top Architecture Lock Banner (Pierre 14/10 Slides 17–19) */}
      <div className="bg-white border border-[#DDE3EA] rounded-[5px] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <LockKey size={18} weight="fill" className="text-[#0F5A3C] mt-0.5 shrink-0" />
          <div>
            <div className="text-[12.5px] font-bold text-[#0F172A]">
              {lang === 'vi'
                ? 'Cơ chế Lịch sử Chuẩn hóa Cố định: Header + Living Data (Bản chụp đầy đủ SCD2)'
                : 'Locked Enterprise Standard: Header + Living Data (Autonomous Full-Snapshot SCD2)'}
            </div>
            <p className="text-[11.5px] text-slate-600">
              {lang === 'vi'
                ? 'Hiệu lực thời gian tính bằng Valid From / Valid To (số thứ tự hiển thị tự suy diễn, không lưu cột version_no dư thừa). Mọi khóa ngoại đều trỏ vào Header UOID.'
                : 'Temporal validity managed via Valid From / Valid To timestamps (sequence derived chronologically; no redundant persisted version_no). All FKs target Header UOID.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubView('timeline')}
            className={`px-3 py-1.5 rounded-[4px] text-[12px] font-semibold cursor-pointer ${
              subView === 'timeline'
                ? 'bg-[#0F5A3C] text-white'
                : 'bg-[#F8FAFC] border border-[#DDE3EA] text-slate-700'
            }`}
          >
            {lang === 'vi' ? 'Dòng thời gian & So sánh (OUT-0003)' : 'Timeline & Snapshot Diff (OUT-0003)'}
          </button>
          <button
            type="button"
            onClick={() => setSubView('config')}
            className={`px-3 py-1.5 rounded-[4px] text-[12px] font-semibold cursor-pointer ${
              subView === 'config'
                ? 'bg-[#0F5A3C] text-white'
                : 'bg-[#F8FAFC] border border-[#DDE3EA] text-slate-700'
            }`}
          >
            {lang === 'vi' ? 'Chọn Thuộc tính lưu lịch sử' : 'Historised Attributes Config'}
          </button>
        </div>
      </div>

      {subView === 'timeline' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          {/* Timeline Cards */}
          <div className="lg:col-span-4 bg-white border border-[#DDE3EA] rounded-[5px] p-3.5 space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <ClockCounterClockwise size={14} />
              <span>
                {lang === 'vi' ? 'Các bản chụp Living Data (OUT-0003)' : 'Living Data Snapshots (OUT-0003)'}
              </span>
            </div>
            {INITIAL_LIVING_HISTORY.map((item, idx) => (
              <div
                key={item.livingId}
                className={`p-3 rounded-[4px] border text-[12px] space-y-1 ${
                  item.isCurrent
                    ? 'bg-[#ECFDF5]/60 border-[#0F5A3C]'
                    : 'bg-[#F8FAFC] border-[#DDE3EA]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[#0F5A3C]">
                    Snapshot #{item.derivedSeq} ({item.livingId})
                  </span>
                  {item.isCurrent && <GovernanceBadge status="PUBLISHED" lang={lang} />}
                </div>
                <div className="font-mono text-[11px] text-slate-600">
                  Valid From: {item.validFrom}
                  <br />
                  Valid To: {item.validTo ?? '∞ (Current Living Record)'}
                </div>
                <div className="text-[#0F172A] font-medium">{item.changeReason}</div>
                <div className="text-[11px] text-slate-500">{item.changedBy}</div>
                <div className="pt-1 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLeftIdx(idx)}
                    className={`px-2 py-0.5 rounded text-[10.5px] font-semibold border cursor-pointer ${
                      leftIdx === idx
                        ? 'bg-slate-800 text-white border-slate-800'
                        : 'bg-white border-slate-300'
                    }`}
                  >
                    {lang === 'vi' ? 'Đặt làm Bản A' : 'Set as Baseline A'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRightIdx(idx)}
                    className={`px-2 py-0.5 rounded text-[10.5px] font-semibold border cursor-pointer ${
                      rightIdx === idx
                        ? 'bg-[#0F5A3C] text-white border-[#0F5A3C]'
                        : 'bg-white border-slate-300'
                    }`}
                  >
                    {lang === 'vi' ? 'Đặt làm Bản B' : 'Set as Target B'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Full Autonomous Snapshot Comparison (Not sparse delta log!) */}
          <div className="lg:col-span-8 bg-white border border-[#DDE3EA] rounded-[5px] overflow-hidden">
            <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#DDE3EA] flex items-center justify-between text-[12px]">
              <span className="font-bold text-[#0F172A]">
                {lang === 'vi'
                  ? `So sánh toàn bộ bản chụp độc lập: Snapshot #${snapA.derivedSeq} ↔ Snapshot #${snapB.derivedSeq}`
                  : `Autonomous Full-Snapshot Diff: Snapshot #${snapA.derivedSeq} ↔ Snapshot #${snapB.derivedSeq}`}
              </span>
              <span className="font-mono text-[11px] text-slate-500">
                Header Pivot: Tạp hóa Minh Châu (OUT-0003)
              </span>
            </div>
            <table className="w-full text-left border-collapse text-[12.5px]">
              <thead>
                <tr className="bg-slate-50 border-b border-[#DDE3EA] text-[11px] uppercase text-slate-600">
                  <th className="p-2.5">{lang === 'vi' ? 'Tên Thuộc tính Nghiệp vụ' : 'Logical Attribute Label'}</th>
                  <th className="p-2.5">Snapshot A (#{snapA.derivedSeq})</th>
                  <th className="p-2.5">Snapshot B (#{snapB.derivedSeq})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DDE3EA]">
                {(Object.keys(logicalLabels) as (keyof typeof snapA.attributes)[]).map((k) => {
                  const valA = snapA.attributes[k];
                  const valB = snapB.attributes[k];
                  const changed = valA !== valB;
                  return (
                    <tr key={k} className={changed ? 'bg-[#FEF3C7]/45' : ''}>
                      <td className="p-2.5 font-semibold text-[#334155]">
                        {logicalLabels[k][lang]}
                      </td>
                      <td className={`p-2.5 ${changed ? 'line-through text-slate-500' : ''}`}>
                        {valA}
                      </td>
                      <td className={`p-2.5 ${changed ? 'font-bold text-[#0F5A3C]' : ''}`}>
                        {valB}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subView === 'config' && (
        <div className="bg-white border border-[#DDE3EA] rounded-[5px] p-4 space-y-3">
          <div className="p-3 rounded-[4px] bg-slate-100 border border-slate-300 flex items-center justify-between text-[12px]">
            <div>
              <span className="font-bold text-[#0F172A]">
                {lang === 'vi' ? 'Kiến trúc lưu trữ lịch sử (Đã khóa cứng V1): ' : 'Historisation Mechanism (Locked in V1): '}
              </span>
              <span className="font-mono text-[#0F5A3C] font-semibold">
                HEADER_PLUS_LIVING_DATA (Full Autonomous Snapshot)
              </span>
            </div>
            <span className="px-2 py-0.5 rounded bg-white border border-slate-300 text-[11px] font-semibold text-slate-600">
              Non-Configurable Security Standard
            </span>
          </div>

          <div className="text-[12.5px] font-semibold text-[#0F172A]">
            {lang === 'vi'
              ? 'Chọn danh sách Thuộc tính nghiệp vụ đưa vào bản chụp Living Data (Chỉ hiển thị tên Logic, không dùng dấu gạch dưới vật lý):'
              : 'Select Business Attributes Included in Living Data Snapshots (Logical Names Only — No Physical Underscores):'}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {configFieldLabels.map((f) => {
              const checked = Boolean(historisedFields[f.key]);
              return (
                <label
                  key={f.key}
                  className={`p-2.5 rounded-[4px] border flex items-center justify-between text-[12px] ${
                    checked ? 'bg-[#ECFDF5]/50 border-[#A7F3D0]' : 'bg-white border-[#DDE3EA]'
                  } ${role === 'admin' ? 'cursor-pointer' : 'opacity-80'}`}
                >
                  <span className="font-medium text-[#0F172A]">{lang === 'vi' ? f.vi : f.en}</span>
                  <input
                    type="checkbox"
                    name={`hist_${f.key}`}
                    aria-label={`Historise ${f.en}`}
                    disabled={role !== 'admin' || f.key === 'outlet_code'}
                    checked={checked}
                    onChange={(e) =>
                      setHistorisedFields((prev) => ({ ...prev, [f.key]: e.target.checked }))
                    }
                    className="accent-[#0F5A3C]"
                  />
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * DG-06: Multi-Table Dataset Versioning & FK-Safe Restore
 */
export const DG06VersioningView: React.FC<{
  lang: Lang;
  role: UserRole;
  currentContextLabel: string;
}> = ({ lang, role, currentContextLabel }) => {
  const [restoreCheckModal, setRestoreCheckModal] = useState(false);
  const [snapshotCreated, setSnapshotCreated] = useState(false);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#DDE3EA] rounded-[5px] p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono font-semibold text-[#0F5A3C]">
            DG-06 · Active Environment: {currentContextLabel}
          </div>
          <h2 className="text-[16px] font-bold text-[#0F172A]">
            {lang === 'vi'
              ? 'Phiên bản Tập dữ liệu Liên bảng — HNM Sales Master Dataset'
              : 'Dataset Versioning & FK-Safe Restore — HNM Sales Master Dataset'}
          </h2>
          <p className="text-[12px] text-slate-600 mt-0.5">
            {lang === 'vi'
              ? 'Bảng gốc (Root Table): Điểm bán (outlet) · Bảng tham chiếu FK đi kèm: Kênh bán (channel) — Đảm bảo tính nhất quán toàn khối.'
              : 'Root Table: Outlet (ods_sales.outlet) + Included FK Closure: Sales Channel (ods_sales.channel).'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSnapshotCreated(true)}
            className="px-3.5 py-1.5 rounded-[4px] bg-[#0F5A3C] hover:bg-[#0B462E] text-white text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <GitBranch size={14} weight="bold" />
            <span>{lang === 'vi' ? 'Tạo Bản chụp Bất biến mới' : 'Create Immutable Snapshot'}</span>
          </button>
        </div>
      </div>

      {snapshotCreated && (
        <div className="p-3 rounded-[4px] bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-[12px] font-semibold flex items-center gap-2">
          <CheckCircle size={16} weight="fill" />
          <span>
            {lang === 'vi'
              ? `Đã đóng băng bản chụp SNAP-20261015-03 trong không gian ${currentContextLabel} (SHA-256: 9f84c2...e10).`
              : `Created immutable snapshot SNAP-20261015-03 in ${currentContextLabel} (SHA-256: 9f84c2...e10).`}
          </span>
        </div>
      )}

      {/* Snapshot Comparison Table */}
      <div className="bg-white border border-[#DDE3EA] rounded-[5px] overflow-hidden">
        <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#DDE3EA] flex items-center justify-between">
          <span className="text-[12.5px] font-bold text-[#0F172A]">
            {lang === 'vi'
              ? 'So sánh SNAP-20261001-01 (Đầu quý Q4) với Trạng thái ODS Hiện hành'
              : 'Comparing SNAP-20261001-01 (Q4 Baseline) vs. Current ODS State'}
          </span>
          {role === 'admin' && (
            <button
              type="button"
              onClick={() => setRestoreCheckModal(true)}
              className="px-3 py-1 rounded-[4px] border border-[#D97706] bg-[#FFFBEB] text-[#92400E] text-[11.5px] font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowCounterClockwise size={13} weight="bold" />
              <span>
                {lang === 'vi'
                  ? 'Kiểm tra Toàn vẹn FK & Khôi phục SNAP-20261001-01'
                  : 'Run FK Integrity Pre-Check & Restore'}
              </span>
            </button>
          )}
        </div>
        <table className="w-full text-left border-collapse text-[12.5px]">
          <thead>
            <tr className="bg-slate-50 border-b border-[#DDE3EA] text-[11px] uppercase text-slate-600">
              <th className="p-3">{lang === 'vi' ? 'Bảng thành viên & Vai trò' : 'Member Table & Role'}</th>
              <th className="p-3 font-mono">SNAP-20261001-01</th>
              <th className="p-3 font-mono">Current ODS</th>
              <th className="p-3 font-mono text-[#047857]">+ Added</th>
              <th className="p-3 font-mono text-[#B45309]">~ Modified</th>
              <th className="p-3 font-mono text-[#B91C1C]">- Removed</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DDE3EA]">
            <tr>
              <td className="p-3">
                <span className="font-bold">Điểm bán (outlet)</span> ·{' '}
                <span className="text-[11px] px-1.5 py-0.5 rounded bg-[#ECFDF5] text-[#047857] font-mono">
                  ROOT TABLE
                </span>
              </td>
              <td className="p-3 font-mono">5</td>
              <td className="p-3 font-mono">7</td>
              <td className="p-3 font-mono text-[#047857] font-semibold">+2</td>
              <td className="p-3 font-mono text-[#B45309] font-semibold">1</td>
              <td className="p-3 font-mono">0</td>
            </tr>
            <tr>
              <td className="p-3">
                <span className="font-bold">Kênh bán (channel)</span> ·{' '}
                <span className="text-[11px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono">
                  FK REFERENCED
                </span>
              </td>
              <td className="p-3 font-mono">3</td>
              <td className="p-3 font-mono">4</td>
              <td className="p-3 font-mono text-[#047857] font-semibold">+1 (CH-HOR)</td>
              <td className="p-3 font-mono">0</td>
              <td className="p-3 font-mono">0</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* FK-Safe Restore Pre-Check Modal (Pierre 15/10 Slide 3) */}
      {restoreCheckModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[6px] border border-[#CBD5E1] shadow-2xl max-w-[560px] w-full overflow-hidden">
            <div className="px-5 py-3.5 bg-[#0C1713] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldWarning size={18} className="text-[#FCD34D]" />
                <h3 className="text-[15px] font-bold">
                  {lang === 'vi'
                    ? 'Kiểm tra Toàn vẹn Khóa ngoại trước khi Khôi phục Tập dữ liệu'
                    : 'Pre-Restore Foreign Key & Post-Snapshot Delta Verification'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRestoreCheckModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="p-5 space-y-3 text-[12.5px]">
              <div className="p-3 rounded-[4px] bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857]">
                <strong>✓ Nội bộ Tập dữ liệu (outlet → channel):</strong> Không có khóa ngoại mồ côi vì cả Root Table và bảng tham chiếu Kênh bán được khôi phục đồng thời.
              </div>
              <div className="p-3 rounded-[4px] bg-[#FFFBEB] border border-[#FCD34D] text-[#92400E]">
                <strong>! Tác động tới Bảng bên ngoài tạo sau Snapshot:</strong> Các bản ghi phát sinh sau 01/10 (OUT-0200) không bị xóa cứng (Hard Delete) khỏi bảng Header để bảo toàn FK từ bảng tác nghiệp; thay vào đó Living Data hiện hành của chúng được đóng hiệu lực (Valid_To = now) và ghi phiên bản khôi phục mới.
              </div>
            </div>
            <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#DDE3EA] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRestoreCheckModal(false)}
                className="px-3.5 py-1.5 rounded-[4px] border border-[#CBD5E1] bg-white text-[12px] font-semibold cursor-pointer"
              >
                {lang === 'vi' ? 'Đóng kiểm tra' : 'Close Pre-Check'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
