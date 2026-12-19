import React from 'react';
import { formatThaiDateTime } from '../../utils/dateFormatter';
import { ClipboardDocumentListIcon } from '@heroicons/react/24/outline';

const STATUS_META = {
    'ส่งซ่อม': { label: 'รอตรวจสอบ', badge: 'bg-amber-50 text-amber-700' },
    'กำลังซ่อม': { label: 'กำลังซ่อม', badge: 'bg-zinc-100 text-zinc-600' },
    'รอส่งคืน': {label:'รอส่งคืน',badge:'bg-amber-50 text-amber-700'},
    'ส่งคืนแล้ว': {label:'ส่งคืนแล้ว',badge:'bg-green-50 text-green-700'},
    'รอพิจารณาเลิกใช้งาน': {label:'รอพิจารณาเลิกใช้งาน',badge:'bg-red-50 text-red-700'},
    'ซ่อมเสร็จ': { label: 'ซ่อมเสร็จ', badge: 'bg-zinc-100 text-zinc-500' },
    'ซ่อมไม่ได้': { label: 'ซ่อมไม่ได้', badge: 'bg-red-50 text-red-700' },
};
export function statusMeta(status) {
    return STATUS_META[status] || { label: status || '-', badge: 'bg-zinc-100 text-zinc-600' };
}
export const NEXT_STATUS = {
 'รอส่งคืน': {next:'ส่งคืนแล้ว',actionLabel:'ยืนยันส่งคืน'},
 'รอพิจารณาเลิกใช้งาน': {next:'ซ่อมไม่ได้',actionLabel:'ยืนยันเลิกใช้งาน'},
    'ส่งซ่อม': { next: 'กำลังซ่อม', actionLabel: 'เริ่มตรวจสอบ' },
    'กำลังซ่อม': { next: 'รอส่งคืน', actionLabel: 'บันทึกผลการซ่อม' },
};
const URGENCY_META = {
    critical: { label: 'วิกฤต', badge: 'bg-red-600 text-white', rank: 0 },
    high: { label: 'เร่งด่วน', badge: 'bg-amber-100 text-amber-800 ring-1 ring-amber-300', rank: 1 },
    normal: { label: 'ปกติ', badge: 'bg-zinc-100 text-zinc-500', rank: 2 },
};
export function urgencyMeta(urgency) { return URGENCY_META[urgency] || URGENCY_META.normal; }
export function formatThaiDate(dateStr) {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return null;
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear() + 543}`;
}
export function formatRepairTicketCode(id) { return id == null || id === '' ? '' : `RP-${String(id).padStart(6, '0')}`; }
function ListSkeleton() {
    return <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) =>
        <div key={i} className="flex animate-pulse items-center gap-3 rounded-lg border border-zinc-200 px-3.5 py-3">
            <div className="h-9 w-9 rounded-lg bg-zinc-100" /><div className="flex-1 space-y-1.5"><div className="h-3 w-40 rounded bg-zinc-100" /><div className="h-2.5 w-24 rounded bg-zinc-100" /></div><div className="h-6 w-20 rounded-full bg-zinc-100" />
        </div>)}</div>;
}
export default function RepairTicketTable({ items = [], equipmentById = new Map(), loading = false, hasAnyTickets = false, canManageRepair = false, onView, onUpdateStatus }) {
    if (loading) return <ListSkeleton />;
    if (!items.length) return <div className="py-9 text-center"><ClipboardDocumentListIcon className="mx-auto mb-2.5 h-8 w-8 text-zinc-300" /><p className="text-[13.5px] font-medium text-zinc-700">{hasAnyTickets ? 'ไม่มีรายการในหมวดนี้' : 'ไม่มีใบแจ้งซ่อม'}</p><span className="text-xs text-zinc-400">{hasAnyTickets ? 'ไม่มีรายการที่ต้องดำเนินการในหมวดนี้' : 'รายการแจ้งซ่อมจะแสดงที่นี่'}</span></div>;
    return <div className="space-y-2">{items.map(ticket => {
        const meta = statusMeta(ticket.status);
        const transition = ticket.status === 'กำลังซ่อม' && !ticket.warranty_status ? {next:'กำลังซ่อม',actionLabel:'เริ่มตรวจสอบ'} : NEXT_STATUS[ticket.status];
        const isDone = ['ซ่อมเสร็จ', 'ซ่อมไม่ได้','ส่งคืนแล้ว'].includes(ticket.status);
        const urgency = urgencyMeta(ticket.urgency);
        const equipment = equipmentById.get(Number(ticket.equipment_id));
        const title = equipment ? `${equipment.product_name || equipment.asset_name || 'อุปกรณ์'}${equipment.asset_tag ? ` · ${equipment.asset_tag}` : ''}` : `อุปกรณ์รหัส ${ticket.equipment_id}`;
        const reporter = ticket.borrower_name || ticket.reported_by || ticket.reporter_name || ticket.created_by_name;
        const metaParts = [reporter ? `ผู้แจ้ง: ${reporter}` : null, ticket.emp_id ? `Emp.ID: ${ticket.emp_id}` : null, formatThaiDateTime(ticket.created_at || ticket.reported_at, null), ticket.issue_description || ticket.issue].filter(Boolean);
        return <div key={ticket.id} className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-white px-3.5 py-3 transition hover:border-zinc-300 ${isDone ? 'opacity-60' : ''}`}>
            <div className="flex items-center gap-3"><div><p className="flex flex-wrap items-center gap-x-1 text-[13px] font-medium text-zinc-600"><span className="text-[15px] font-medium text-zinc-900">{formatRepairTicketCode(ticket.id)} ·</span><span>{title}</span>{['high', 'critical'].includes(ticket.urgency) && <span className={`ml-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${urgency.badge}`}>{urgency.label}</span>}</p><p className="mt-0.5 text-xs text-zinc-500">{metaParts.join(' · ') || '—'}</p>
                {ticket.status === 'ส่งคืนแล้ว' && (
                    <p className="mt-1 text-xs font-medium text-emerald-700">
                        วันที่ส่งคืน: {formatThaiDateTime(ticket.returned_at, '-')}
                    </p>
                )}
            </div></div>
            <div className="flex flex-wrap items-center gap-2"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${meta.badge}`}>{meta.label}{ticket.repair_type ? ` (${ticket.repair_type})` : ""}</span><button type="button" onClick={() => onView?.(ticket)} className="h-[30px] rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-800">ดูรายละเอียด</button>{canManageRepair && transition && <button type="button" onClick={() => onView?.(ticket, 'action')} className="h-[30px] rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50">{transition.actionLabel}</button>}</div>
        </div>;
    })}</div>;
}
