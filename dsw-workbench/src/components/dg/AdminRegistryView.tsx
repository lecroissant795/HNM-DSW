import React from 'react';
import { BookBookmark, Database, IdentificationCard } from '@phosphor-icons/react';
import { TABLE_METADATA } from '../../data/hanoimilkData';
import { Lang } from '../../types';

/**
 * Admin Registry Sync Screen (Addresses Pierre 14/10 Slides 5, 7, 9):
 * Separates Business Glossary (Root Packages, Data Categories) from Metadata Registry
 * (Bilingual VI/EN labels, FK display templates, and DTI.Metadata_Identity_Management writer mappings).
 */
export const AdminRegistryView: React.FC<{ lang: Lang }> = ({ lang }) => {
  const tables = Object.values(TABLE_METADATA);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#DDE3EA] rounded-[5px] p-4">
        <div className="text-[11px] font-mono font-semibold text-[#0F5A3C]">
          Admin · Engage-Meta Architecture Alignment (ESS Business Glossary ↔ Metadata Registry ↔ DTI Identity)
        </div>
        <h2 className="text-[16px] font-bold text-[#0F172A]">
          {lang === 'vi'
            ? 'Quản trị Đồng bộ Từ điển Ngữ nghĩa (ESS) & Sổ đăng ký Siêu dữ liệu ODS'
            : 'Business Glossary (ESS) & Metadata Registry Synchronization'}
        </h2>
        <p className="text-[12px] text-slate-600 mt-0.5">
          {lang === 'vi'
            ? 'Gói gốc (Root Package) và Phân loại dữ liệu (Master / Reference / Operational) được kế thừa từ Business Glossary; giao diện DSW chỉ cấu hình nhãn song ngữ VI/EN, mẫu hiển thị Khóa ngoại và ánh xạ hệ thống ghi (Writer).'
            : 'Root Packages and Data Categories are governed upstream in the Business Glossary; DSW Admin configures bilingual VI/EN labels, FK display templates, and source-system writer contracts.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="bg-white border border-[#DDE3EA] rounded-[5px] p-4 space-y-2">
          <div className="font-bold text-[#0F5A3C] flex items-center gap-1.5 text-[13px]">
            <BookBookmark size={16} weight="bold" />
            <span>1. Business Glossary (Semantic Layer — Read-Only Source of Truth)</span>
          </div>
          <p className="text-[12px] text-slate-600">
            {lang === 'vi'
              ? 'Định nghĩa Cây ngữ nghĩa (Semantic Tree), Gói gốc (Bán hàng & Phân phối), Khái niệm nghiệp vụ và Phân loại (Reference / Master / Operational).'
              : 'Defines the Semantic Tree, Root Packages, Business Concepts, Relations, and Data Categories.'}
          </p>
        </div>
        <div className="bg-white border border-[#DDE3EA] rounded-[5px] p-4 space-y-2">
          <div className="font-bold text-[#0369A1] flex items-center gap-1.5 text-[13px]">
            <Database size={16} weight="bold" />
            <span>2. Metadata Registry & DTI.Metadata_Identity_Management</span>
          </div>
          <p className="text-[12px] text-slate-600">
            {lang === 'vi'
              ? 'Ánh xạ bảng vật lý PostgreSQL, nhãn giao diện song ngữ VI/EN, mẫu nhãn Khóa ngoại, và quyền Ghi (Is_Writer_System) giữa ODS và DMS/ERP.'
              : 'Binds PostgreSQL tables, bilingual VI/EN UI labels, FK label templates, and Source OID ↔ ODS UOID writer ownership.'}
          </p>
        </div>
      </div>

      {/* Governed Table Contracts */}
      <div className="bg-white border border-[#DDE3EA] rounded-[5px] overflow-hidden">
        <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#DDE3EA] font-bold text-[12.5px] flex items-center gap-2">
          <IdentificationCard size={16} className="text-[#0F5A3C]" />
          <span>
            {lang === 'vi'
              ? 'Hợp đồng Siêu dữ liệu Bảng & Nhãn Song ngữ VI / EN'
              : 'Governed Table Metadata & Bilingual FK Display Contracts'}
          </span>
        </div>
        <table className="w-full text-left border-collapse text-[12.5px]">
          <thead>
            <tr className="bg-slate-50 border-b border-[#DDE3EA] text-[11px] uppercase text-slate-600">
              <th className="p-3">Glossary Root Package</th>
              <th className="p-3">Category (Glossary)</th>
              <th className="p-3">Physical PG Table</th>
              <th className="p-3">Label (VI / EN)</th>
              <th className="p-3">Authoritative Writer & FK Template</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DDE3EA]">
            {tables.map((t) => (
              <tr key={t.id}>
                <td className="p-3 font-semibold">{t.rootPackageLabel[lang]}</td>
                <td className="p-3 font-mono text-[11.5px] font-bold text-[#0F5A3C]">{t.category}</td>
                <td className="p-3 font-mono text-[12px]">{t.physicalName}</td>
                <td className="p-3">
                  <div>VI: {t.label.vi}</div>
                  <div className="text-slate-500 text-[11.5px]">EN: {t.label.en}</div>
                </td>
                <td className="p-3 text-[12px]">
                  <div className="font-semibold">
                    {t.ownership === 'ODS_MASTERED'
                      ? 'ODS Authoritative (Steward CRUD)'
                      : `Source Writer: ${t.owningSourceSystem}`}
                  </div>
                  {t.columns
                    .filter((c) => c.isForeignKey)
                    .map((c) => (
                      <div key={c.key} className="font-mono text-[11px] text-slate-500 mt-0.5">
                        FK {c.key} → {c.isForeignKey?.displayTemplate}
                      </div>
                    ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
