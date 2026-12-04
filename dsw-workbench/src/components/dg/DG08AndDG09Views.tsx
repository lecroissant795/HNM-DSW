import React, { useState } from 'react';
import {
  LockKey,
  LockKeyOpen,
  Plus,
  ShieldCheck,
} from '@phosphor-icons/react';
import {
  BusinessRecordState,
  DataRule,
  IsUpdateMatrix,
  Lang,
  TableId,
  UserRole,
} from '../../types';
import { BusinessStateBadge, GovernanceBadge } from '../SharedPrimitives';

/**
 * DG-08: Data Rules Catalog & Builder
 * Addresses Pierre 14/10 Slides 14–15:
 * - Explicit Rule ID (e.g. RUL-OUT-001)
 * - Separate Create / Update / Delete checkboxes
 * - Field-level vs Table-level entry points
 * - 3 Architectural Layers: UI Behavior, Backend Validation, DQ Control
 */
export const DG08RulesView: React.FC<{
  lang: Lang;
  role: UserRole;
  tableId: TableId;
  rules: DataRule[];
  onAddRule: (r: DataRule) => void;
}> = ({ lang, role, tableId, rules, onAddRule }) => {
  const [scopeFilter, setScopeFilter] = useState<'ALL' | 'FIELD' | 'TABLE'>('ALL');
  const [builderOpen, setBuilderOpen] = useState(false);

  const [newRuleId, setNewRuleId] = useState('RUL-OUT-006');
  const [newScope, setNewScope] = useState<'FIELD' | 'TABLE'>('FIELD');
  const [newLayer, setNewLayer] = useState<DataRule['layer']>('BACKEND_VALIDATION');
  const [newField, setNewField] = useState('contact');
  const [newName, setNewName] = useState('Số điện thoại di động Việt Nam 10 chữ số');
  const [newExpr, setNewExpr] = useState('REGEX(contact, "^0[0-9]{9}$")');
  const [opCreate, setOpCreate] = useState(true);
  const [opUpdate, setOpUpdate] = useState(true);
  const [opDelete, setOpDelete] = useState(false);
  const [newSeverity, setNewSeverity] = useState<'BLOCKING' | 'WARNING'>('BLOCKING');

  const tableRules = rules.filter(
    (r) => r.tableId === tableId && (scopeFilter === 'ALL' || r.scope === scopeFilter)
  );

  const layerBadge: Record<DataRule['layer'], string> = {
    UI_BEHAVIOR: 'bg-slate-100 text-slate-700 border-slate-300',
    BACKEND_VALIDATION: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
    DQ_CONTROL: 'bg-[#E0F2FE] text-[#0369A1] border-[#BAE6FD]',
  };

  return (
    <div className="space-y-3">
      <div className="bg-white border border-[#DDE3EA] rounded-[5px] p-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-mono font-semibold text-[#0F5A3C]">
            DG-08 · Rule ID + C/U/D Operation Split + 3-Layer Architecture
          </div>
          <h2 className="text-[15.5px] font-bold text-[#0F172A]">
            {lang === 'vi'
              ? 'Danh mục Quy tắc Dữ liệu & Kiểm soát CRUD'
              : 'Governed Data & CRUD Rules Catalog'}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-[4px] bg-[#F8FAFC] border border-[#DDE3EA] p-0.5 text-[11.5px] font-semibold">
            {(['ALL', 'FIELD', 'TABLE'] as const).map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => setScopeFilter(sc)}
                className={`px-2.5 py-1 rounded-[3px] cursor-pointer ${
                  scopeFilter === sc ? 'bg-[#0F5A3C] text-white' : 'text-slate-600'
                }`}
              >
                {sc === 'ALL'
                  ? lang === 'vi'
                    ? 'Tất cả'
                    : 'All Entry Points'
                  : sc === 'FIELD'
                  ? lang === 'vi'
                    ? 'Cấp Trường (Field)'
                    : 'Field-Level'
                  : lang === 'vi'
                  ? 'Cấp Bảng (Table)'
                  : 'Table-Level'}
              </button>
            ))}
          </div>

          {role === 'admin' && (
            <button
              type="button"
              onClick={() => setBuilderOpen(!builderOpen)}
              className="px-3 py-1.5 rounded-[4px] bg-[#0F5A3C] text-white text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus size={14} weight="bold" />
              <span>{lang === 'vi' ? 'Tạo Quy tắc mới' : 'Create Rule'}</span>
            </button>
          )}
        </div>
      </div>

      {/* NEW RULE BUILDER (Admin) */}
      {builderOpen && role === 'admin' && (
        <div className="bg-white border-2 border-[#0F5A3C] rounded-[5px] p-4 space-y-3.5 text-[12.5px]">
          <div className="font-bold text-[#0F5A3C] flex items-center gap-1.5">
            <ShieldCheck size={16} weight="bold" />
            <span>
              {lang === 'vi'
                ? 'Trình tạo Quy tắc (Tách biệt thao tác Create / Update / Delete & Cấp độ Thực thi)'
                : 'Rule Builder (Explicit Rule ID + Separate Create / Update / Delete Triggers)'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11.5px] font-semibold mb-1">Rule ID *</label>
              <input
                type="text"
                name="new_rule_id"
                aria-label="Rule ID"
                value={newRuleId}
                onChange={(e) => setNewRuleId(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] font-mono"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold mb-1">
                {lang === 'vi' ? 'Điểm gắn (Entry Point)' : 'Entry Point'}
              </label>
              <select
                value={newScope}
                onChange={(e) => setNewScope(e.target.value as 'FIELD' | 'TABLE')}
                className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] bg-white"
              >
                <option value="FIELD">Field-Level</option>
                <option value="TABLE">Table / Set-Level</option>
              </select>
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold mb-1">
                {lang === 'vi' ? 'Tầng Kiến trúc Quy tắc' : 'Rule Layer'}
              </label>
              <select
                value={newLayer}
                onChange={(e) => setNewLayer(e.target.value as DataRule['layer'])}
                className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] bg-white"
              >
                <option value="UI_BEHAVIOR">UI Behavior Rule</option>
                <option value="BACKEND_VALIDATION">Backend Validation Rule</option>
                <option value="DQ_CONTROL">Data Quality Control</option>
              </select>
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold mb-1">
                {lang === 'vi' ? 'Mức độ vi phạm' : 'Severity'}
              </label>
              <select
                value={newSeverity}
                onChange={(e) => setNewSeverity(e.target.value as 'BLOCKING' | 'WARNING')}
                className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] bg-white"
              >
                <option value="BLOCKING">BLOCKING (Chặn thao tác)</option>
                <option value="WARNING">WARNING (Cảnh báo DQ)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {newScope === 'FIELD' && (
              <div>
                <label className="block text-[11.5px] font-semibold mb-1">Target Field</label>
                <input
                  type="text"
                  name="new_target_field"
                  aria-label="Target Field"
                  value={newField}
                  onChange={(e) => setNewField(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] font-mono"
                />
              </div>
            )}
            <div className={newScope === 'FIELD' ? 'md:col-span-1' : 'md:col-span-2'}>
              <label className="block text-[11.5px] font-semibold mb-1">
                {lang === 'vi' ? 'Tên Quy tắc' : 'Rule Name'}
              </label>
              <input
                type="text"
                name="new_rule_name"
                aria-label="Rule Name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold mb-1">Expression</label>
              <input
                type="text"
                name="new_rule_expr"
                aria-label="Rule Expression"
                value={newExpr}
                onChange={(e) => setNewExpr(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] font-mono"
              />
            </div>
          </div>

          {/* Separate Create / Update / Delete Checkboxes (Pierre 14/10 Slide 14) */}
          <div className="flex flex-wrap items-center justify-between pt-2 border-t border-[#DDE3EA]">
            <div className="flex items-center gap-4">
              <span className="font-semibold text-[12px]">
                {lang === 'vi' ? 'Kích hoạt trên thao tác CRUD:' : 'CRUD Operation Triggers:'}
              </span>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  name="op_create"
                  aria-label="Trigger On Create"
                  checked={opCreate}
                  onChange={(e) => setOpCreate(e.target.checked)}
                  className="accent-[#0F5A3C]"
                />
                <span className="font-mono font-semibold">On Create</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  name="op_update"
                  aria-label="Trigger On Update"
                  checked={opUpdate}
                  onChange={(e) => setOpUpdate(e.target.checked)}
                  className="accent-[#0F5A3C]"
                />
                <span className="font-mono font-semibold">On Update</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  name="op_delete"
                  aria-label="Trigger On Delete"
                  checked={opDelete}
                  onChange={(e) => setOpDelete(e.target.checked)}
                  className="accent-[#0F5A3C]"
                />
                <span className="font-mono font-semibold">On Delete</span>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setBuilderOpen(false)}
                className="px-3 py-1 rounded border border-[#CBD5E1] text-[12px] cursor-pointer"
              >
                {lang === 'vi' ? 'Hủy' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onAddRule({
                    ruleId: newRuleId.trim(),
                    tableId,
                    scope: newScope,
                    layer: newLayer,
                    targetField: newScope === 'FIELD' ? newField : undefined,
                    name: { vi: newName, en: newName },
                    expression: newExpr,
                    operations: { create: opCreate, update: opUpdate, delete: opDelete },
                    severity: newSeverity,
                    active: true,
                  });
                  setBuilderOpen(false);
                }}
                className="px-3.5 py-1 rounded bg-[#0F5A3C] text-white text-[12px] font-semibold cursor-pointer"
              >
                {lang === 'vi' ? 'Lưu Quy tắc' : 'Save Rule'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RULES TABLE */}
      <div className="bg-white border border-[#DDE3EA] rounded-[5px] overflow-hidden">
        <table className="w-full text-left border-collapse text-[12.5px]">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#DDE3EA] text-[11px] uppercase text-slate-600">
              <th className="p-3">Rule ID</th>
              <th className="p-3">{lang === 'vi' ? 'Cấp & Tầng Kiến trúc' : 'Scope & Rule Layer'}</th>
              <th className="p-3">{lang === 'vi' ? 'Tên Quy tắc & Biểu thức' : 'Rule Name & Expression'}</th>
              <th className="p-3">{lang === 'vi' ? 'Thao tác (C / U / D)' : 'Operations (C / U / D)'}</th>
              <th className="p-3">{lang === 'vi' ? 'Mức độ' : 'Severity'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DDE3EA]">
            {tableRules.map((r) => (
              <tr key={r.ruleId} className="hover:bg-slate-50/70">
                <td className="p-3 font-mono font-bold text-[#0F5A3C] whitespace-nowrap">
                  {r.ruleId}
                </td>
                <td className="p-3 whitespace-nowrap space-y-1">
                  <div className="text-[11px] font-mono font-semibold text-slate-600">
                    {r.scope} {r.targetField ? `(${r.targetField})` : '(Table Set)'}
                  </div>
                  <span
                    className={`inline-block px-2 py-0.5 rounded border text-[10.5px] font-semibold ${layerBadge[r.layer]}`}
                  >
                    {r.layer}
                  </span>
                </td>
                <td className="p-3">
                  <div className="font-semibold text-[#0F172A]">{r.name[lang]}</div>
                  <div className="font-mono text-[11px] text-slate-500 mt-0.5">{r.expression}</div>
                </td>
                <td className="p-3 whitespace-nowrap">
                  <div className="inline-flex items-center gap-1 font-mono text-[11px]">
                    <span
                      className={`px-1.5 py-0.5 rounded border ${
                        r.operations.create
                          ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0] font-bold'
                          : 'bg-slate-50 text-slate-300 border-slate-200'
                      }`}
                    >
                      Create
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded border ${
                        r.operations.update
                          ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0] font-bold'
                          : 'bg-slate-50 text-slate-300 border-slate-200'
                      }`}
                    >
                      Update
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded border ${
                        r.operations.delete
                          ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0] font-bold'
                          : 'bg-slate-50 text-slate-300 border-slate-200'
                      }`}
                    >
                      Delete
                    </span>
                  </div>
                </td>
                <td className="p-3 whitespace-nowrap">
                  <GovernanceBadge status={r.severity} lang={lang} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/**
 * DG-09: V1 Field × State `isUpdate` Matrix
 * Live-connected to the Steward's Edit Drawer!
 */
export const DG09StateMatrixView: React.FC<{
  lang: Lang;
  role: UserRole;
  matrix: IsUpdateMatrix;
  setMatrix: React.Dispatch<React.SetStateAction<IsUpdateMatrix>>;
}> = ({ lang, role, matrix, setMatrix }) => {
  const states: BusinessRecordState[] = ['PENDING', 'ACTIVE', 'SUSPENDED', 'CLOSED'];

  const fieldLabels: { key: string; vi: string; en: string }[] = [
    { key: 'outlet_code', vi: 'Mã điểm bán', en: 'Outlet Code' },
    { key: 'outlet_name', vi: 'Tên điểm bán', en: 'Outlet Name' },
    { key: 'channel_uoid', vi: 'Kênh bán hàng (FK)', en: 'Sales Channel (FK)' },
    { key: 'outlet_type', vi: 'Loại hình cửa hàng', en: 'Outlet Format' },
    { key: 'owner_name', vi: 'Chủ điểm bán', en: 'Owner Name' },
    { key: 'contact', vi: 'Số điện thoại', en: 'Phone Contact' },
    { key: 'ward', vi: 'Phường / Xã', en: 'Ward' },
    { key: 'address', vi: 'Địa chỉ chi tiết', en: 'Street Address' },
    { key: 'latitude', vi: 'Vĩ độ GPS', en: 'Latitude' },
    { key: 'longitude', vi: 'Kinh độ GPS', en: 'Longitude' },
  ];

  const toggleCell = (field: string, st: BusinessRecordState) => {
    if (role !== 'admin') return;
    setMatrix((prev) => ({
      ...prev,
      [field]: {
        ...prev[field],
        [st]: !prev[field]?.[st],
      },
    }));
  };

  return (
    <div className="bg-white border border-[#DDE3EA] rounded-[5px] overflow-hidden">
      <div className="p-4 border-b border-[#DDE3EA] flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-mono font-semibold text-[#0F5A3C]">
            DG-09 (V1 Scope) · Boolean Matrix: Field × Record State → isUpdate
          </div>
          <h2 className="text-[15.5px] font-bold text-[#0F172A]">
            {lang === 'vi'
              ? 'Ma trận Khóa / Mở Trường dữ liệu tự động theo Trạng thái Bản ghi'
              : 'State-Driven Field Editability Matrix (isUpdate)'}
          </h2>
          <p className="text-[12px] text-slate-600 mt-0.5">
            {lang === 'vi'
              ? 'Thay đổi tại bảng này áp dụng tức thì cho cả Biểu mẫu Sửa Điểm bán trên UI và bộ kiểm tra API Backend.'
              : 'Changes here immediately govern field locks in the Steward Edit Form and Backend API updates.'}
          </p>
        </div>
        {role !== 'admin' && (
          <span className="px-2.5 py-1 rounded bg-slate-100 border border-slate-300 text-[11.5px] text-slate-600 font-medium">
            {lang === 'vi'
              ? 'Chế độ xem — Chuyển sang vai trò Admin để bật/tắt ô isUpdate'
              : 'Read-only preview — Switch to Admin role to toggle isUpdate cells'}
          </span>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-[12.5px]">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#DDE3EA]">
              <th className="p-3 text-[11px] uppercase text-slate-600">
                {lang === 'vi' ? 'Trường nghiệp vụ (Field)' : 'Governed Attribute (Field)'}
              </th>
              {states.map((st) => (
                <th key={st} className="p-3 text-center">
                  <BusinessStateBadge state={st} lang={lang} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DDE3EA]">
            {fieldLabels.map((f) => (
              <tr key={f.key} className="hover:bg-slate-50/70">
                <td className="p-3 font-semibold text-[#0F172A]">
                  {lang === 'vi' ? f.vi : f.en}{' '}
                  <span className="font-mono text-[11px] text-slate-400">({f.key})</span>
                </td>
                {states.map((st) => {
                  const editable = Boolean(matrix[f.key]?.[st]);
                  return (
                    <td key={st} className="p-2.5 text-center">
                      <button
                        type="button"
                        disabled={role !== 'admin'}
                        onClick={() => toggleCell(f.key, st)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border text-[11px] font-mono font-semibold transition-colors ${
                          role === 'admin' ? 'cursor-pointer' : 'cursor-default'
                        } ${
                          editable
                            ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]'
                            : 'bg-slate-100 text-slate-500 border-slate-300'
                        }`}
                      >
                        {editable ? (
                          <>
                            <LockKeyOpen size={13} weight="bold" />
                            <span>isUpdate: true</span>
                          </>
                        ) : (
                          <>
                            <LockKey size={13} weight="bold" />
                            <span>Locked (false)</span>
                          </>
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
