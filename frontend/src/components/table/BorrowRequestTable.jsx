import React from 'react';

import {
    ArchiveBoxIcon,
    ClipboardDocumentListIcon,
} from '@heroicons/react/24/outline';

function formatThaiDate(dateStr, withYear = true) {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return null;
    const month = String(d.getMonth() + 1).padStart(2, '0');
    if (!withYear) return `${d.getDate()}/${month}`;
    const day = String(d.getDate()).padStart(2, '0');
    return `${day}/${month}/${d.getFullYear() + 543}`;
}

function formatThaiDateTime(dateStr) {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return null;
    const datePart = formatThaiDate(dateStr);
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${datePart} ${hours}:${minutes} น.`;
}

function buildMetaLine(item) {
    const parts = [`ผู้ขอ: ${item.borrower_name}`, item.borrow_type];

    if (item.status === 'คืนแล้ว') {
        const confirmedAt = formatThaiDateTime(item.returned_at);
        parts.push(confirmedAt ? `รับคืน ${confirmedAt}` : 'คืนแล้ว');
    } else if (item.status === 'รอตรวจรับคืน') {
        const submittedAt = formatThaiDateTime(item.return_submitted_at);
        parts.push(submittedAt ? `ผู้ใช้ส่งคืน ${submittedAt}` : 'รอตรวจรับคืน');
    } else if (item.borrow_type === 'เบิกชั่วคราว' && item.return_date) {
        const start = formatThaiDate(item.borrow_date || item.created_at, false);
        const end = formatThaiDate(item.return_date);
        parts.push(start && end ? `${start} - ${end}` : end);
    } else {
        const requestedOn = formatThaiDate(item.borrow_date || item.created_at);
        if (requestedOn) parts.push(requestedOn);
    }

    return parts.filter(Boolean).join(' · ');
}

function getStatusDisplay(status) {
    switch (status) {
        case 'รออนุมัติ':
            return { label: 'รออนุมัติ', className: 'bg-amber-50 text-amber-700' };
        case 'อนุมัติ':
            return { label: 'กำลังเบิกอยู่', className: 'bg-zinc-100 text-zinc-600' };
        case 'รอตรวจรับคืน':
            return { label: 'รอตรวจรับคืน', className: 'bg-amber-50 text-amber-700' };
        case 'เกินกำหนดคืน':
            return { label: 'เกินกำหนดคืน', className: 'bg-red-50 text-red-700' };
        case 'คืนแล้ว':
            return { label: 'คืนแล้ว', className: 'bg-zinc-100 text-zinc-500' };
        case 'ไม่อนุมัติ':
            return { label: 'ไม่อนุมัติ', className: 'bg-zinc-100 text-zinc-500' };
        default:
            return { label: status || '-', className: 'bg-zinc-100 text-zinc-600' };
    }
}

function ListSkeleton() {
    return (
        <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
                <div
                    key={i}
                    className="flex animate-pulse items-center gap-3 rounded-lg border border-zinc-200 px-3.5 py-3"
                >
                    <div className="h-9 w-9 flex-shrink-0 rounded-lg bg-zinc-100" />
                    <div className="flex-1 space-y-1.5">
                        <div className="h-3 w-40 rounded bg-zinc-100" />
                        <div className="h-2.5 w-24 rounded bg-zinc-100" />
                    </div>
                    <div className="h-6 w-20 rounded-full bg-zinc-100" />
                </div>
            ))}
        </div>
    );
}

function BorrowRequestTable({
    items,
    equipmentById,
    loading,
    loadingEquipment,
    canManageBorrow,
    isUser,
    onView,
    onApprove,
    onReject,
    onReturn,
    onConfirmReturn,
}) {
    if (loading) {
        return <ListSkeleton />;
    }

    if (items.length === 0) {
        return (
            <div className="py-9 text-center">
                <ClipboardDocumentListIcon className="mx-auto mb-2.5 h-8 w-8 text-zinc-300" />
                <p className="text-[13.5px] font-medium text-zinc-700">
                    ไม่มีรายการในหมวดนี้
                </p>
                <span className="text-xs text-zinc-400">
                    ไม่มีรายการที่ต้องดำเนินการในหมวดนี้
                </span>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            {items.map((item) => {
                const equipment = equipmentById.get(item.equipment_id);
                const title = equipment
                    ? `${equipment.product_name}${equipment.asset_tag ? ` · ${equipment.asset_tag}` : ''}`
                    : loadingEquipment
                        ? 'กำลังโหลดข้อมูลอุปกรณ์...'
                        : `อุปกรณ์รหัส ${item.equipment_id}`;
                const statusDisplay = getStatusDisplay(item.status);
                const isDone = item.status === 'คืนแล้ว';
                // เบิกถาวรไม่มีการคืน จึงไม่ต้องแสดงปุ่มที่เกี่ยวกับการคืนทั้งหมด
                const isPermanent = item.borrow_type === 'เบิกถาวร';

                return (
                    <div
                        key={item.id}
                        className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-200 px-3.5 py-3 transition hover:border-zinc-300 ${isDone ? 'opacity-60' : ''
                            }`}
                    >
                        <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-zinc-50 text-zinc-500">
                                <ArchiveBoxIcon className="h-[18px] w-[18px]" />
                            </div>

                            <div>
                                <p className="text-[13px] font-medium text-zinc-600">
                                    {item.it_request_no ? (
                                        <span className="text-[15px] font-medium text-zinc-900">
                                            No.{item.it_request_no} ·{' '}
                                        </span>
                                    ) : null}
                                    {title}
                                </p>
                                <p className="mt-0.5 text-xs text-zinc-500">
                                    {buildMetaLine(item)}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <span
                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusDisplay.className}`}
                            >
                                {statusDisplay.label}
                            </span>
                            <button
                                type="button"
                                onClick={() => onView(item)}
                                className="h-[30px] rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-800"
                            >
                                ดูรายละเอียด
                            </button>
                            {canManageBorrow && item.status === 'รออนุมัติ' ? (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => onApprove(item.id)}
                                        className="h-[30px] rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50"
                                    >
                                        อนุมัติ
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => onReject(item.id)}
                                        className="h-[30px] rounded-lg border border-red-200 bg-white px-3 text-xs font-medium text-red-600 transition hover:border-red-300 hover:bg-red-50"
                                    >
                                        ปฏิเสธ
                                    </button>
                                </>
                            ) : null}

                            {!isPermanent &&
                                isUser &&
                                (item.status === 'อนุมัติ' ||
                                    item.status === 'เกินกำหนดคืน') ? (
                                <button
                                    type="button"
                                    onClick={() => onReturn(item.id)}
                                    className="h-[30px] rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50"
                                >
                                    คืนอุปกรณ์
                                </button>
                            ) : null}

                            {!isPermanent &&
                                canManageBorrow &&
                                item.status === 'รอตรวจรับคืน' ? (
                                <button
                                    type="button"
                                    onClick={() => onConfirmReturn(item.id)}
                                    className="h-[30px] rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50"
                                >
                                    รับคืน
                                </button>
                            ) : null}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

export default BorrowRequestTable;
