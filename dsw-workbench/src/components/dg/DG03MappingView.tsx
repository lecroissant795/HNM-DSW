import React, { useState } from 'react';
import {
  ArrowsLeftRight,
  CheckCircle,
  Database,
  Play,
  PlusCircle,
  Sparkle,
} from '@phosphor-icons/react';
import { Lang } from '../../types';
import { GovernanceBadge } from '../SharedPrimitives';

interface DG03MappingViewProps {
  lang: Lang;
  currentContextLabel: string;
}

export const DG03MappingView: React.FC<DG03MappingViewProps> = ({ lang, currentContextLabel }) => {
  const [cardinalityMode, setCardinalityMode] = useState<'1_1' | '1_N' | 'N_1' | 'N_P'>('1_1');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [executed, setExecuted] = useState(false);

  const mappings = [
    {
      srcNode: 'S1: staging.outlet_landing',
      srcCol: 'source_outlet_id',
      logic: 'IDENTITY_TRANSCODE (ODS.Identity_Management)',
      tgtNode: 'T1: ods_sales.outlet',
      tgtCol: 'uoid (Header Pivot — Upsert)',
    },
    {
      srcNode: 'S1: staging.outlet_landing',
      srcCol: 'biz_outlet_code',
      logic: 'DIRECT_TRIM',
      tgtNode: 'T1: ods_sales.outlet',
      tgtCol: 'outlet_code',
    },
    {
      srcNode: 'S1: staging.outlet_landing',
      srcCol: 'raw_outlet_name',
      logic: 'NORMALIZE_TITLE_VI',
      tgtNode: 'T1: ods_sales.outlet',
      tgtCol: 'outlet_name',
    },
    {
      srcNode: 'S1: staging.outlet_landing',
      srcCol: 'dms_channel_code',
      logic: 'FK_LOOKUP → channel.uoid BY channel_code',
      tgtNode: 'T1: ods_sales.outlet',
      tgtCol: 'channel_uoid (FK Header)',
    },
    {
      srcNode: 'S1: staging.outlet_landing',
      srcCol: 'street_addr',
      logic: 'DIRECT',
      tgtNode: 'T1: ods_sales.outlet',
      tgtCol: 'address',
    },
    {
      srcNode: 'S1: staging.outlet_landing',
      srcCol: '(Constant Default)',
      logic: "DEFAULT = 'PENDING'",
      tgtNode: 'T1: ods_sales.outlet',
      tgtCol: 'current_state',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Header & Cardinality Architecture Bar (Pierre 15/10 Slide 5) */}
      <div className="bg-white border border-[#DDE3EA] rounded-[5px] p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono font-semibold text-[#0F5A3C]">
            DG-03 · {currentContextLabel} · Pipeline ID: MAP-SLS-001
          </div>
          <h2 className="text-[16px] font-bold text-[#0F172A]">
            {lang === 'vi'
              ? 'Ánh xạ & Chuyển dữ liệu vào ODS (Kiến trúc Đồ thị Nguồn → Đích mở rộng N-P)'
              : 'Data Mapping & Moving Studio (Extensible Source-Set → Target-Set Graph)'}
          </h2>
        </div>

        {/* Cardinality Topology Selector: 1:1 active in V1, 1:N / N:1 / N:P structurally supported */}
        <div className="flex items-center gap-1.5 bg-[#F8FAFC] border border-[#DDE3EA] rounded-[4px] p-1">
          {(
            [
              { id: '1_1', label: '1 → 1 (V1 Active)', v2: false },
              { id: '1_N', label: '1 → N (Split)', v2: true },
              { id: 'N_1', label: 'N → 1 (Join)', v2: true },
              { id: 'N_P', label: 'N → P (Graph)', v2: true },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setCardinalityMode(m.id)}
              className={`px-2.5 py-1 rounded-[3px] text-[11px] font-mono font-semibold cursor-pointer ${
                cardinalityMode === m.id
                  ? 'bg-[#0F5A3C] text-white'
                  : 'text-slate-600 hover:bg-white'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3-ZONE TOPOLOGY: SOURCE NODES (N) → IDENTITY UPSERT POLICY → TARGET NODES (P) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* Zone 1: Source Set */}
        <div className="lg:col-span-4 bg-white border border-[#DDE3EA] rounded-[5px] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {lang === 'vi' ? '1. Tập Bảng Nguồn (Source Nodes)' : '1. Source Node Set (1..N)'}
            </span>
            <span className="text-[11px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-700">
              {cardinalityMode.startsWith('N') ? 'Multi-Source Ready' : 'Single Source (V1)'}
            </span>
          </div>

          <div className="p-3 rounded-[4px] bg-[#ECFDF5]/60 border border-[#0F5A3C]">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold text-[#0F5A3C]">Node S1 · Landing Zone</span>
              <GovernanceBadge status="VALIDATED" lang={lang} />
            </div>
            <div className="font-bold text-[13px] mt-1">staging.outlet_landing</div>
            <div className="text-[11px] text-slate-600 mt-0.5">
              {lang === 'vi'
                ? 'Phạm vi: Lô đồng bộ DMS #BATCH-20261015 (24 bản ghi)'
                : 'Scope: DMS Batch #BATCH-20261015 (24 incoming rows)'}
            </div>
          </div>

          {(cardinalityMode === 'N_1' || cardinalityMode === 'N_P') && (
            <div className="p-2.5 rounded-[4px] border border-dashed border-[#0F5A3C]/50 bg-[#F8FAFC] text-[11.5px] text-[#0F5A3C] flex items-center gap-2">
              <PlusCircle size={15} weight="bold" />
              <span>
                {lang === 'vi'
                  ? 'Node S2 (Mở rộng V2): staging.outlet_geo_enrichment JOIN ON source_outlet_id'
                  : 'Node S2 (V2 Slot): staging.outlet_geo_enrichment JOIN ON source_outlet_id'}
              </span>
            </div>
          )}
        </div>

        {/* Zone 2: Identity & Duplicate Prevention Policy (Pierre 15/10 Slide 5 bottom) */}
        <div className="lg:col-span-4 bg-white border border-[#DDE3EA] rounded-[5px] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {lang === 'vi'
                ? '2. Cơ chế Định danh UOID & Chống trùng'
                : '2. UOID Resolution & Idempotency'}
            </span>
            <ArrowsLeftRight size={15} className="text-[#0F5A3C]" />
          </div>
          <div className="p-3 rounded-[4px] bg-[#F8FAFC] border border-[#DDE3EA] space-y-2 text-[12px]">
            <div className="font-semibold text-[#0F172A]">
              {lang === 'vi'
                ? 'Tra cứu bảng ODS.Identity_Management (Source = DMS, Source_OID)'
                : 'Lookup via ODS.Identity_Management (Source = DMS, Source_OID)'}
            </div>
            <ul className="list-disc pl-4 space-y-1 text-[11.5px] text-slate-600">
              <li>
                {lang === 'vi'
                  ? 'Nếu đã có ánh xạ Source_OID → Cập nhật (UPDATE) Header UOID hiện hữu & tạo bản chụp Living Data mới.'
                  : 'If Source_OID exists → UPDATE existing Header UOID & append Living Data snapshot.'}
              </li>
              <li>
                {lang === 'vi'
                  ? 'Nếu chưa có Source_OID → Sinh Header UOID mới + đăng ký cặp (DMS, Source_OID) để chạy lại nhiều lần không sinh trùng.'
                  : 'If unseen → Mint new Header UOID + register (DMS, Source_OID) so re-runs never duplicate.'}
              </li>
            </ul>
          </div>
        </div>

        {/* Zone 3: Target Set */}
        <div className="lg:col-span-4 bg-white border border-[#DDE3EA] rounded-[5px] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {lang === 'vi' ? '3. Tập Bảng Đích ODS (Target Nodes)' : '3. Target ODS Node Set (1..P)'}
            </span>
            <Database size={15} className="text-[#0F5A3C]" />
          </div>

          <div className="p-3 rounded-[4px] bg-[#ECFDF5]/60 border border-[#0F5A3C]">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold text-[#0F5A3C]">Node T1 · Master Data</span>
              <span className="text-[10.5px] font-semibold text-[#047857]">Bán hàng → Điểm bán</span>
            </div>
            <div className="font-bold text-[13px] mt-1">ods_sales.outlet</div>
            <div className="text-[11px] text-slate-600 mt-0.5">
              {lang === 'vi'
                ? '6/6 trường đích duy nhất đã ánh xạ (Không lặp trường nguồn/đích)'
                : '6/6 unique target attributes mapped (Zero duplicate field bindings)'}
            </div>
          </div>

          {(cardinalityMode === '1_N' || cardinalityMode === 'N_P') && (
            <div className="p-2.5 rounded-[4px] border border-dashed border-[#0F5A3C]/50 bg-[#F8FAFC] text-[11.5px] text-[#0F5A3C] flex items-center gap-2">
              <PlusCircle size={15} weight="bold" />
              <span>
                {lang === 'vi'
                  ? 'Node T2 (Mở rộng V2): ods_sales.outlet_contact (Tách 1 dòng landing ra bảng liên hệ)'
                  : 'Node T2 (V2 Slot): ods_sales.outlet_contact (Split 1 landing row into child contacts)'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* FIELD MAPPING MATRIX (Unique Target Columns — Fixes Slide 5 duplicate "outle" rows) */}
      <div className="bg-white border border-[#DDE3EA] rounded-[5px] overflow-hidden">
        <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#DDE3EA] flex items-center justify-between">
          <span className="text-[12.5px] font-bold text-[#0F172A]">
            {lang === 'vi'
              ? 'Bảng Ánh xạ Thuộc tính (Ràng buộc duy nhất trên từng Cột đích)'
              : 'Attribute Mapping Specification (Unique Target Column Constraint)'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="px-3 py-1.5 rounded-[4px] border border-[#CBD5E1] bg-white hover:bg-slate-50 text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkle size={14} className="text-[#0F5A3C]" />
              <span>{lang === 'vi' ? 'Chạy thử (Dry-Run Preview)' : 'Dry-Run Preview'}</span>
            </button>
            <button
              type="button"
              onClick={() => setExecuted(true)}
              className="px-3.5 py-1.5 rounded-[4px] bg-[#0F5A3C] hover:bg-[#0B462E] text-white text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Play size={13} weight="fill" />
              <span>{lang === 'vi' ? 'Thực thi Chuyển vào Preproduction' : 'Execute Move to Preproduction'}</span>
            </button>
          </div>
        </div>

        <table className="w-full text-left border-collapse text-[12.5px]">
          <thead>
            <tr className="bg-slate-50 border-b border-[#DDE3EA] text-[11px] uppercase text-slate-600">
              <th className="p-3">{lang === 'vi' ? 'Nguồn (Source Node · Column)' : 'Source Node · Column'}</th>
              <th className="p-3">{lang === 'vi' ? 'Quy tắc chuyển đổi & Tra cứu' : 'Transformation & Lookup Rule'}</th>
              <th className="p-3">{lang === 'vi' ? 'Đích (Target Node · Column)' : 'Target Node · Column'}</th>
              <th className="p-3">{lang === 'vi' ? 'Trạng thái' : 'Status'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DDE3EA]">
            {mappings.map((m) => (
              <tr key={m.tgtCol} className="hover:bg-slate-50/70">
                <td className="p-3 font-mono text-[12px]">
                  <span className="text-slate-400">{m.srcNode} · </span>
                  <span className="font-semibold text-[#0F172A]">{m.srcCol}</span>
                </td>
                <td className="p-3 font-mono text-[11.5px] text-[#0369A1]">{m.logic}</td>
                <td className="p-3 font-mono text-[12px]">
                  <span className="text-slate-400">{m.tgtNode} · </span>
                  <span className="font-bold text-[#0F5A3C]">{m.tgtCol}</span>
                </td>
                <td className="p-3">
                  <GovernanceBadge status="PUBLISHED" lang={lang} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {previewOpen && (
          <div className="p-4 bg-[#F8FAFC] border-t border-[#DDE3EA] text-[12px] space-y-1.5">
            <div className="font-bold text-[#0F172A]">
              {lang === 'vi'
                ? 'Kết quả Chạy thử (Dry-Run trên 24 dòng từ staging.outlet_landing — Chưa ghi dữ liệu):'
                : 'Dry-Run Simulation (24 rows from staging.outlet_landing — Zero writes performed):'}
            </div>
            <div className="flex flex-wrap gap-4 font-mono text-[11.5px]">
              <span className="text-[#047857]">✓ 9 Existing Outlets matched via DMS Source_OID (Will UPDATE)</span>
              <span className="text-[#0369A1]">+ 14 New Outlets (Will CREATE new Header UOID)</span>
              <span className="text-[#B91C1C]">✕ 1 Row blocked by RUL-OUT-002 (Invalid GPS Latitude)</span>
            </div>
          </div>
        )}

        {executed && (
          <div className="p-3.5 bg-[#ECFDF5] border-t border-[#A7F3D0] text-[#047857] font-semibold text-[12px] flex items-center gap-2">
            <CheckCircle size={16} weight="fill" />
            <span>
              {lang === 'vi'
                ? 'Đã chuyển 23 bản ghi hợp lệ sang hàng đợi Preproduction của bảng Điểm bán (9 cập nhật, 14 tạo mới).'
                : 'Moved 23 valid records into Outlet Preproduction staging (9 updates, 14 creates).'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
