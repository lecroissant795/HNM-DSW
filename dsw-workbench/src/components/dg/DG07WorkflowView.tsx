import React, { useState } from 'react';
import {
  CheckCircle,
  PaperPlaneTilt,
  ShieldCheck,
  XCircle,
} from '@phosphor-icons/react';
import {
  ApprovalRequestItem,
  Lang,
  SourceCorrectionTicket,
  UserRole,
} from '../../types';
import { GovernanceBadge } from '../SharedPrimitives';

interface DG07WorkflowViewProps {
  lang: Lang;
  role: UserRole;
  approvals: ApprovalRequestItem[];
  sourceTickets: SourceCorrectionTicket[];
  onApprove: (requestId: string) => void;
  onReject: (requestId: string, reason: string) => void;
}

export const DG07WorkflowView: React.FC<DG07WorkflowViewProps> = ({
  lang,
  role,
  approvals,
  sourceTickets,
  onApprove,
  onReject,
}) => {
  const [subTab, setSubTab] = useState<'approvals' | 'dms_tickets' | 'policy'>('approvals');
  const [selectedReqId, setSelectedReqId] = useState<string>(approvals[0]?.requestId || '');
  const [rejectReason, setRejectReason] = useState('');
  const [rejectModalOpen, setRejectModalOpen] = useState(false);

  const activeReq = approvals.find((a) => a.requestId === selectedReqId) || approvals[0];

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#DDE3EA] rounded-[5px] p-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-mono font-semibold text-[#0F5A3C]">
            DG-07 · Four-Eyes Governance Workflow & Source Remediation Queue
          </div>
          <h2 className="text-[16px] font-bold text-[#0F172A]">
            {lang === 'vi'
              ? 'Hộp thư Phê duyệt 4 mắt & Theo dõi Phiếu sửa nguồn DMS'
              : 'Four-Eyes Approvals Inbox & DMS Source Correction Tracker'}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('approvals')}
            className={`px-3 py-1.5 rounded-[4px] text-[12px] font-semibold cursor-pointer ${
              subTab === 'approvals'
                ? 'bg-[#0F5A3C] text-white'
                : 'bg-[#F8FAFC] border border-[#DDE3EA] text-slate-700'
            }`}
          >
            {lang === 'vi'
              ? `Phê duyệt ODS (${approvals.filter((a) => a.status === 'PENDING' || a.status === 'VALIDATED').length})`
              : `ODS Four-Eyes Queue (${approvals.filter((a) => a.status === 'PENDING' || a.status === 'VALIDATED').length})`}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('dms_tickets')}
            className={`px-3 py-1.5 rounded-[4px] text-[12px] font-semibold cursor-pointer ${
              subTab === 'dms_tickets'
                ? 'bg-[#0F5A3C] text-white'
                : 'bg-[#F8FAFC] border border-[#DDE3EA] text-slate-700'
            }`}
          >
            {lang === 'vi'
              ? `Phiếu gửi nguồn DMS (${sourceTickets.length})`
              : `DMS Correction Tickets (${sourceTickets.length})`}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('policy')}
            className={`px-3 py-1.5 rounded-[4px] text-[12px] font-semibold cursor-pointer ${
              subTab === 'policy'
                ? 'bg-[#0F5A3C] text-white'
                : 'bg-[#F8FAFC] border border-[#DDE3EA] text-slate-700'
            }`}
          >
            {lang === 'vi' ? 'Ma trận Trạng thái & Vai trò' : 'Transition & Role Matrix'}
          </button>
        </div>
      </div>

      {/* TAB 1: FOUR-EYES QUEUE */}
      {subTab === 'approvals' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-5 bg-white border border-[#DDE3EA] rounded-[5px] divide-y divide-[#DDE3EA]">
            {approvals.map((item) => {
              const selected = activeReq?.requestId === item.requestId;
              return (
                <button
                  key={item.requestId}
                  type="button"
                  onClick={() => setSelectedReqId(item.requestId)}
                  className={`w-full p-3.5 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#ECFDF5] shadow-[inset_3px_0_0_#0F5A3C]'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11.5px] font-bold text-[#0F5A3C]">
                      {item.requestId} · {item.operation}
                    </span>
                    <GovernanceBadge status={item.status} lang={lang} />
                  </div>
                  <div className="font-bold text-[13.5px] text-[#0F172A] mt-1">
                    {item.recordName} <span className="font-mono">({item.businessCode})</span>
                  </div>
                  <div className="text-[11.5px] text-slate-500 mt-0.5">
                    {item.requestedBy} · <span className="font-mono">{item.requestedAt}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 bg-white border border-[#DDE3EA] rounded-[5px] p-4 space-y-4">
            {activeReq && (
              <>
                <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#DDE3EA]">
                  <div>
                    <div className="text-[11px] font-mono text-slate-500">
                      {activeReq.dataSpace} · {activeReq.rulesPassed}
                    </div>
                    <h3 className="text-[15px] font-bold text-[#0F172A]">
                      {activeReq.operation}: {activeReq.recordName} ({activeReq.businessCode})
                    </h3>
                  </div>
                  {(activeReq.status === 'PENDING' || activeReq.status === 'VALIDATED') && (
                    <div className="flex items-center gap-2">
                      {role === 'steward' ? (
                        <span className="px-2.5 py-1 rounded bg-[#FEF3C7] text-[#B45309] text-[11px] font-semibold">
                          {lang === 'vi'
                            ? 'Quy tắc 4-Mắt: Chuyển sang vai trò Approver để phê duyệt'
                            : 'Four-Eyes Rule: Switch to Approver role to approve'}
                        </span>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => setRejectModalOpen(true)}
                            className="px-3 py-1.5 rounded-[4px] border border-[#FECACA] bg-[#FEE2E2]/60 text-[#B91C1C] text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer"
                          >
                            <XCircle size={15} weight="bold" />
                            <span>{lang === 'vi' ? 'Từ chối' : 'Reject'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onApprove(activeReq.requestId)}
                            className="px-3.5 py-1.5 rounded-[4px] bg-[#0F5A3C] hover:bg-[#0B462E] text-white text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle size={15} weight="bold" />
                            <span>
                              {lang === 'vi' ? 'Phê duyệt & Xuất bản ODS' : 'Approve & Publish to ODS'}
                            </span>
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>

                <table className="w-full text-left border-collapse text-[12.5px] border border-[#DDE3EA]">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-[#DDE3EA] text-[11px] uppercase text-slate-600">
                      <th className="p-2.5">{lang === 'vi' ? 'Trường dữ liệu' : 'Field'}</th>
                      <th className="p-2.5">{lang === 'vi' ? 'Giá trị trước' : 'Before'}</th>
                      <th className="p-2.5">{lang === 'vi' ? 'Giá trị đề xuất' : 'Proposed After'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDE3EA]">
                    {activeReq.diffs.map((d, i) => (
                      <tr key={i}>
                        <td className="p-2.5 font-semibold text-slate-700">{d.field[lang]}</td>
                        <td className="p-2.5 text-slate-500">{d.before}</td>
                        <td className="p-2.5 font-semibold text-[#0F5A3C] bg-[#ECFDF5]/40">
                          {d.after}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {activeReq.rejectionReason && (
                  <div className="p-3 rounded-[4px] bg-[#FEE2E2] border border-[#FECACA] text-[#B91C1C] text-[12px]">
                    <strong>{lang === 'vi' ? 'Lý do từ chối: ' : 'Rejection Reason: '}</strong>
                    {activeReq.rejectionReason}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: DMS SOURCE CORRECTION TICKETS */}
      {subTab === 'dms_tickets' && (
        <div className="bg-white border border-[#DDE3EA] rounded-[5px] overflow-hidden">
          <table className="w-full text-left border-collapse text-[12.5px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#DDE3EA] text-[11px] uppercase text-slate-600">
                <th className="p-3">Ticket ID</th>
                <th className="p-3">{lang === 'vi' ? 'Bản ghi & Nguồn' : 'Record & Owning Source'}</th>
                <th className="p-3">{lang === 'vi' ? 'Nội dung yêu cầu sửa' : 'Remediation Instruction'}</th>
                <th className="p-3">{lang === 'vi' ? 'Người tạo' : 'Raised By'}</th>
                <th className="p-3">{lang === 'vi' ? 'Trạng thái' : 'Status'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE3EA]">
              {sourceTickets.map((t) => (
                <tr key={t.ticketId}>
                  <td className="p-3 font-mono font-bold text-[#0F5A3C]">{t.ticketId}</td>
                  <td className="p-3">
                    <span className="font-mono font-semibold">{t.businessCode}</span> ·{' '}
                    <span className="px-1.5 py-0.5 rounded bg-[#FFFBEB] border border-[#FCD34D] text-[#92400E] text-[11px] font-semibold">
                      {t.owningSystem}
                    </span>
                  </td>
                  <td className="p-3 text-slate-700">{t.reason}</td>
                  <td className="p-3 text-slate-500">{t.raisedBy}</td>
                  <td className="p-3">
                    <GovernanceBadge
                      status={t.status === 'RESOLVED' ? 'PUBLISHED' : 'PENDING'}
                      lang={lang}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: WORKFLOW TRANSITION & ROLE LDM MATRIX (Pierre 15/10 Slide 11) */}
      {subTab === 'policy' && (
        <div className="bg-white border border-[#DDE3EA] rounded-[5px] p-4 space-y-3">
          <div className="flex items-center gap-2 text-[13.5px] font-bold text-[#0F172A]">
            <ShieldCheck size={17} className="text-[#0F5A3C]" />
            <span>
              {lang === 'vi'
                ? 'Mô hình Chuyển trạng thái Quản trị & Phân quyền Vai trò (Relational LDM — Không ẩn trong JSON thô)'
                : 'Relational Governance Status & Role Transition Matrix (Explicit LDM)'}
            </span>
          </div>
          <table className="w-full text-left border-collapse text-[12px] border border-[#DDE3EA]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#DDE3EA] text-[11px] uppercase text-slate-600">
                <th className="p-2.5">From Status</th>
                <th className="p-2.5">Transition Action</th>
                <th className="p-2.5">To Status</th>
                <th className="p-2.5">Authorized Role</th>
                <th className="p-2.5">Separation of Duties / Guardrail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDE3EA]">
              <tr>
                <td className="p-2.5 font-mono">PREPRODUCTION_DRAFT</td>
                <td className="p-2.5 font-semibold">Run DG-08 Validation</td>
                <td className="p-2.5 font-mono text-[#0369A1]">VALIDATED</td>
                <td className="p-2.5">Data Steward, Admin</td>
                <td className="p-2.5">Zero BLOCKING rule violations allowed</td>
              </tr>
              <tr>
                <td className="p-2.5 font-mono text-[#0369A1]">VALIDATED</td>
                <td className="p-2.5 font-semibold">Submit for Four-Eyes Review</td>
                <td className="p-2.5 font-mono text-[#B45309]">PENDING_APPROVAL</td>
                <td className="p-2.5">Data Steward</td>
                <td className="p-2.5">Freezes staged payload</td>
              </tr>
              <tr>
                <td className="p-2.5 font-mono text-[#B45309]">PENDING_APPROVAL</td>
                <td className="p-2.5 font-semibold text-[#047857]">Approve & Publish</td>
                <td className="p-2.5 font-mono text-[#047857]">PUBLISHED</td>
                <td className="p-2.5 font-semibold">Approver, Admin</td>
                <td className="p-2.5">Actor ≠ Submitter (Four-Eyes enforced)</td>
              </tr>
              <tr>
                <td className="p-2.5 font-mono text-[#B45309]">PENDING_APPROVAL</td>
                <td className="p-2.5 font-semibold text-[#B91C1C]">Reject Change</td>
                <td className="p-2.5 font-mono text-[#B91C1C]">REJECTED</td>
                <td className="p-2.5 font-semibold">Approver, Admin</td>
                <td className="p-2.5">Mandatory rejection comment required</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectModalOpen && activeReq && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[6px] border border-[#CBD5E1] shadow-2xl max-w-[440px] w-full p-5 space-y-3">
            <h3 className="text-[15px] font-bold text-[#B91C1C]">
              {lang === 'vi'
                ? `Từ chối yêu cầu ${activeReq.requestId}`
                : `Reject Request ${activeReq.requestId}`}
            </h3>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder={
                lang === 'vi'
                  ? 'Nhập lý do từ chối để Data Steward hiệu chỉnh...'
                  : 'Enter mandatory rejection reason for Data Steward...'
              }
              className="w-full p-2.5 rounded border border-[#CBD5E1] text-[12.5px]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="px-3 py-1.5 rounded border border-[#CBD5E1] text-[12px] cursor-pointer"
              >
                {lang === 'vi' ? 'Hủy' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={!rejectReason.trim()}
                onClick={() => {
                  onReject(activeReq.requestId, rejectReason.trim());
                  setRejectReason('');
                  setRejectModalOpen(false);
                }}
                className="px-3.5 py-1.5 rounded bg-[#B91C1C] text-white text-[12px] font-semibold flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                <PaperPlaneTilt size={13} />
                <span>{lang === 'vi' ? 'Xác nhận Từ chối' : 'Confirm Rejection'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
