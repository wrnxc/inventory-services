import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArchiveBoxIcon, ArrowPathIcon, BuildingOfficeIcon, CalendarDaysIcon, ChatBubbleLeftEllipsisIcon, ChevronUpDownIcon, ExclamationTriangleIcon, HashtagIcon, IdentificationIcon, MagnifyingGlassIcon, TagIcon, UserIcon, XMarkIcon, } from '@heroicons/react/24/outline';
import { getNextBorrowRequestNo } from '../api/borrowClient';
import { CheckCircleIcon } from '@heroicons/react/24/solid';
import CalendarDatePicker from '../components/date/CalendarDatePicker';

const MAX_VISIBLE_RESULTS = 20;

const DEFAULT_FORM = {
    borrower_name: '',
    emp_id: '',
    department: '',
    equipment_id: '',
    borrow_type: 'เบิกชั่วคราว',
    return_date: '',
    reason: '',
};

function todayIsoDate() {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit',
    }).formatToParts(new Date());
    const values = Object.fromEntries(parts.filter((part) => part.type !== 'literal').map((part) => [part.type, part.value]));
    return `${values.year}-${values.month}-${values.day}`;
}

function todayThaiDisplayDate() {
    return new Intl.DateTimeFormat('th-TH', {
        timeZone: 'Asia/Bangkok', day: '2-digit', month: '2-digit', year: 'numeric',
    }).format(new Date());
}

function formatDisplayDate(dateStr) {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return null;
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${day}/${month}/${d.getFullYear() + 543}`;
}

function formatDateTimeDisplay(dateStr) {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return null;
    const datePart = formatDisplayDate(dateStr);
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${datePart} ${hours}:${minutes} น.`;
}

function isOverdue(dateStr) {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return false;
    return d < new Date(new Date().toDateString());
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

function validateForm(form) {
    const errors = {};
    if (!form.borrower_name.trim()) errors.borrower_name = 'กรุณากรอกชื่อผู้ขอเบิก';
    if (!form.emp_id.trim()) errors.emp_id = 'กรุณากรอกรหัสพนักงาน';
    if (!form.department.trim()) errors.department = 'กรุณากรอกแผนก';
    if (!form.equipment_id) errors.equipment_id = 'กรุณาเลือกอุปกรณ์ที่ต้องการเบิก';
    if (form.borrow_type === 'เบิกชั่วคราว' && !form.return_date) {
        errors.return_date = 'กรุณาระบุวันที่ต้องการคืน';
    }
    if (!form.reason.trim()) errors.reason = 'กรุณาระบุรายละเอียด/เหตุผลการเบิก';
    return errors;
}

function FieldError({ message }) {
    if (!message) return null;
    return (
        <p className="mt-1.5 flex items-center gap-1 text-[11.5px] text-red-600">
            <ExclamationTriangleIcon className="h-3 w-3 flex-shrink-0" />
            {message}
        </p>
    );
}

const inputClass = (hasError) =>
    `h-11 w-full rounded-xl border px-3.5 text-sm outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:border-zinc-100 disabled:bg-zinc-50 disabled:text-zinc-500 ${hasError
        ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
        : 'border-zinc-200 focus:border-red-500 focus:ring-red-100'
    }`;

function EquipmentDetailRow({ label, value }) {
    return (
        <div className="flex items-center justify-between gap-3 py-1.5 text-xs">
            <span className="text-zinc-400">{label}</span>
            <span className="max-w-[65%] truncate text-right font-medium text-zinc-700">
                {value || '-'}
            </span>
        </div>
    );
}

function ViewEquipmentCard({ equipment, fallbackId }) {
    if (!equipment) {
        return (
            <div className="flex h-11 items-center rounded-xl border border-dashed border-zinc-200 px-3.5 text-sm text-zinc-400">
                อุปกรณ์รหัส {fallbackId || '-'}
            </div>
        );
    }

    return (
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3.5">
            <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600 ring-1 ring-emerald-100">
                    <CheckCircleIcon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-800">{equipment.product_name}</p>
                    <p className="truncate text-xs text-zinc-500">{equipment.asset_name}</p>
                </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-x-4 divide-y divide-zinc-200/70 border-t border-zinc-200/70 pt-2">
                <EquipmentDetailRow label="Group Hardware" value={equipment.group_hardware} />
                <EquipmentDetailRow label="Brand" value={equipment.brand} />
                <EquipmentDetailRow label="Model" value={equipment.model} />
                <EquipmentDetailRow label="Asset no" value={equipment.asset_tag} />
                <EquipmentDetailRow label="Serial no" value={equipment.asset_serial_no} />
                <EquipmentDetailRow label="Label name" value={equipment.label_name} />
            </div>
        </div>
    );
}

function EquipmentPicker({
    value,
    onChange,
    disabled,
    equipmentOptions = [],
    loadingOptions,
    optionsError,
    hasError,
}) {
    const [query, setQuery] = useState('');
    const [selectedType, setSelectedType] = useState('');
    const [selected, setSelected] = useState(null);
    const [open, setOpen] = useState(false);
    const containerRef = useRef(null);
    const inputRef = useRef(null);
    useEffect(() => {
        function handleClickOutside(event) {
            if (
                containerRef.current && !containerRef.current.contains(event.target)
            ) {
                setOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () =>
            document.removeEventListener('mousedown', handleClickOutside);
    }, []);
    useEffect(() => {
        if (!value) setSelected(null);
    }, [value]);
    const typeOptions = useMemo(() => {
        const types = new Map();
        equipmentOptions.forEach((item) => {
            const typeId = item.type_id;
            const typeName = item.type_name || item.group_hardware || item.product_type || '';
            if (typeId !== undefined && typeId !== null && typeName) {
                types.set(String(typeId), typeName);
            }
        });
        return Array.from(types, ([id, name]) => ({ id, name }));
    }, [equipmentOptions]);
    const availableEquipment = useMemo(() =>
        equipmentOptions.filter((item) => {
            const isAvailable = item.status === 'ในคลัง';
            const matchesType = !selectedType || String(item.type_id) === String(selectedType);
            return isAvailable && matchesType;
        }),
        [equipmentOptions, selectedType]
    );
    const matches = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!selectedType && q.length < 2) return [];
        if (selectedType && !q) return availableEquipment;
        return availableEquipment.filter((item) =>
            [
                item.product_name,
                item.asset_name,
                item.asset_tag,
                item.asset_serial_no,
                item.label_name,
                item.model,
            ].some((value) =>
                String(value || '').toLowerCase().includes(q)
            )
        );
    }, [availableEquipment, query, selectedType]);
    const visibleMatches = matches.slice(0, MAX_VISIBLE_RESULTS);
    const hiddenCount = matches.length - visibleMatches.length;
    function handleSelect(item) {
        onChange(item.id);
        setSelected(item);
        setQuery('');
        setOpen(false);
    }
    function handleClear() {
        onChange('');
        setSelected(null);
        setQuery('');
        requestAnimationFrame(() => inputRef.current?.focus());
    }
    if (value && selected) {
        return (
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3.5">
                <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600 ring-1 ring-emerald-100">
                            <CheckCircleIcon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-zinc-800"> {selected.product_name}</p>
                            <p className="truncate text-xs text-zinc-500">{selected.asset_name}</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={handleClear}
                        disabled={disabled}
                        className="flex-shrink-0 rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-200/70 hover:text-zinc-600 disabled:opacity-50"
                        aria-label="เปลี่ยนอุปกรณ์ที่เลือก"
                    >
                        <XMarkIcon className="h-4 w-4" />
                    </button>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-x-4 divide-y divide-zinc-200/70 border-t border-zinc-200/70 pt-2">
                    <EquipmentDetailRow label="Group Hardware" value={selected.group_hardware} />
                    <EquipmentDetailRow label="Brand" value={selected.brand} />
                    <EquipmentDetailRow label="Model" value={selected.model} />
                    <EquipmentDetailRow label="Asset no" value={selected.asset_tag} />
                    <EquipmentDetailRow label="Serial no" value={selected.asset_serial_no} />
                    <EquipmentDetailRow label="Label name" value={selected.label_name} />
                </div>
            </div>
        );
    }
    return (
        <div ref={containerRef} className="grid grid-cols-[180px_1fr] gap-3">
            <div>
                <label className="mb-1.5 block text-[11.5px] font-medium text-zinc-500">ประเภทอุปกรณ์</label>
                <select
                    value={selectedType}
                    onChange={(event) => {
                        setSelectedType(event.target.value);
                        setQuery('');
                        setOpen(false);
                    }}
                    disabled={disabled || loadingOptions}
                    className={inputClass(false)}
                >
                    <option value="">ทุกประเภท</option>
                    {typeOptions.map((type) => (
                        <option key={type.id} value={type.id}>
                            {type.name}
                        </option>
                    ))}
                </select>
            </div>
            <div>
                <label className="mb-1.5 block text-[11.5px] font-medium text-zinc-500">ค้นหาอุปกรณ์</label>
                <div className="relative">
                    <MagnifyingGlassIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onFocus={() => setOpen(true)}
                        onChange={(event) => {
                            setQuery(event.target.value);
                            setOpen(true);
                        }}
                        placeholder="ชื่ออุปกรณ์ / Asset No. / Serial No."
                        disabled={disabled || loadingOptions}
                        className={`${inputClass(hasError)} pl-10 pr-9`}
                    />
                    {query ? (
                        <button
                            type="button"
                            onClick={() => setQuery('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-zinc-400 hover:text-zinc-600"
                            aria-label="ล้างคำค้นหา"
                        >
                            <XMarkIcon className="h-4 w-4" />
                        </button>
                    ) : (
                        <ChevronUpDownIcon className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                    )}
                    {open ? (
                        <div className="absolute z-10 mt-1.5 max-h-72 w-full overflow-auto rounded-xl border border-zinc-200 bg-white py-1.5 shadow-lg">
                            {loadingOptions ? (
                                <div className="flex items-center gap-2 px-4 py-3 text-xs text-zinc-400">
                                    <ArrowPathIcon className="h-3.5 w-3.5 animate-spin" />
                                    กำลังโหลดรายการอุปกรณ์...
                                </div>
                            ) : optionsError ? (
                                <p className="px-4 py-3 text-xs text-red-600">{optionsError}</p>
                            ) : !selectedType && query.trim().length < 2 ? (
                                <div className="px-4 py-6 text-center">
                                    <MagnifyingGlassIcon className="mx-auto mb-2 h-6 w-6 text-zinc-300" />
                                    <p className="text-xs text-zinc-500">พิมพ์อย่างน้อย 2 ตัวอักษรเพื่อค้นหา</p>
                                    <p className="mt-1 text-[11px] text-zinc-400">หรือเลือกประเภทอุปกรณ์เพื่อกรองรายการ</p>
                                </div>
                            ) : visibleMatches.length === 0 ? (
                                <div className="px-4 py-6 text-center">
                                    <ArchiveBoxIcon className="mx-auto mb-2 h-6 w-6 text-zinc-300" />
                                    <p className="text-xs text-zinc-400">ไม่พบอุปกรณ์ที่พร้อมเบิกตรงกับเงื่อนไข</p>
                                </div>
                            ) : (
                                <>
                                    {visibleMatches.map((item) => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => handleSelect(item)}
                                            className="flex w-full items-start gap-3 border-b border-zinc-100 px-4 py-3 text-left transition last:border-b-0 hover:bg-zinc-50"
                                        >
                                            <ArchiveBoxIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-zinc-400" />
                                            <span className="min-w-0 flex-1">
                                                <span className="block truncate text-sm font-medium text-zinc-800">
                                                    {item.product_name || item.asset_name || 'ไม่ระบุชื่อ'}
                                                </span>
                                                {item.asset_name &&
                                                    item.asset_name !== item.product_name ? (
                                                    <span className="mt-0.5 block truncate text-xs text-zinc-500">
                                                        {item.asset_name}
                                                    </span>
                                                ) : null}
                                                <span className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-zinc-400">
                                                    <span>Asset: {item.asset_tag || '-'}</span>
                                                    <span>SN: {item.asset_serial_no || '-'}</span>
                                                </span>
                                            </span>
                                        </button>
                                    ))}
                                    {hiddenCount > 0 ? (
                                        <p className="px-4 py-2.5 text-xs text-zinc-400">
                                            พบอีก {hiddenCount} รายการ — พิมพ์คำค้นหาเพิ่มเพื่อให้ผลลัพธ์แคบลง
                                        </p>
                                    ) : null}
                                </>
                            )}
                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    );
}

function BorrowRequestFormDialog({
    mode = 'add',
    request,
    equipment,
    equipmentOptions,
    loadingEquipment,
    equipmentError,
    submitting,
    onClose,
    onSubmit,
}) {
    const isView = mode === 'view';

    const [form, setForm] = useState(() => {
        if (isView && request) {
            return {
                borrower_name: request.borrower_name || '',
                emp_id: request.emp_id || '',
                department: request.department || '',
                equipment_id: request.equipment_id || '',
                borrow_type: request.borrow_type || 'เบิกชั่วคราว',
                return_date: request.return_date || '',
                reason: request.reason || '',
            };
        }
        return { ...DEFAULT_FORM };
    });
    const [previewRequestNo, setPreviewRequestNo] = useState('');
    const [loadingRequestNo, setLoadingRequestNo] = useState(false);
    const [requestNoError, setRequestNoError] = useState('');
    const [submitAttempted, setSubmitAttempted] = useState(false);
    const firstFieldRef = useRef(null);
    const formErrors = useMemo(() => validateForm(form), [form]);

    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        function handleKeyDown(event) {
            if (event.key === 'Escape' && !submitting) {
                onClose();
            }
        }
        document.addEventListener('keydown', handleKeyDown);
        if (!isView) {
            requestAnimationFrame(() => firstFieldRef.current?.focus());
        }
        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [submitting, onClose, isView]);

    useEffect(() => {
        if (isView) return undefined;

        let cancelled = false;
        async function loadNextRequestNo() {
            try {
                setLoadingRequestNo(true);
                setRequestNoError('');
                const data = await getNextBorrowRequestNo();
                if (!cancelled) {
                    setPreviewRequestNo(data?.it_request_no || '');
                }
            } catch (error) {
                console.error('โหลด IT Request No. ไม่สำเร็จ:', error);
                if (!cancelled) {
                    setPreviewRequestNo('');
                    setRequestNoError(
                        error?.message || 'ไม่สามารถโหลดเลขคำขอได้'
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoadingRequestNo(false);
                }
            }
        }
        loadNextRequestNo();
        return () => {
            cancelled = true;
        };
    }, [isView]);

    function handleSubmit(event) {
        event.preventDefault();
        if (isView) return;
        setSubmitAttempted(true);
        if (Object.keys(formErrors).length > 0) return;
        onSubmit({
            equipment_id: Number(form.equipment_id),
            borrower_name: form.borrower_name.trim(),
            emp_id: form.emp_id.trim(),
            department: form.department.trim(),
            borrow_type: form.borrow_type,
            return_date:
                form.borrow_type === 'เบิกชั่วคราว'
                    ? form.return_date
                    : null,
            reason: form.reason.trim(),
        });
    }

    const statusDisplay = isView && request?.status ? getStatusDisplay(request.status) : null;
    const overdue = isView && form.borrow_type === 'เบิกชั่วคราว' && isOverdue(form.return_date);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
            onClick={(event) => {
                if (
                    event.target === event.currentTarget &&
                    !submitting
                ) {
                    onClose();
                }
            }}
            role="presentation"
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-borrow-title"
                className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                <div className="flex items-start justify-between border-b border-zinc-100 px-6 py-5">
                    <div>
                        <h3
                            id="create-borrow-title"
                            className="text-lg font-semibold text-zinc-800"
                        >
                            {isView
                                ? `รายละเอียดคำขอเบิก ${request?.it_request_no ? `No.${request.it_request_no}` : `#${request?.id}`}`
                                : 'สร้างคำขอเบิกอุปกรณ์'}
                        </h3>
                        <p className="mt-1 text-xs text-zinc-400">
                            {isView ? 'ข้อมูลคำขอเบิกอุปกรณ์' : 'คำขอจะถูกส่งไปรออนุมัติจาก Admin'}
                        </p>
                    </div>
                    <div className="flex flex-shrink-0 items-center gap-3">
                        {statusDisplay ? (
                            <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusDisplay.className}`}>
                                {statusDisplay.label}
                            </span>
                        ) : null}
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={submitting}
                            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-600 disabled:opacity-50"
                            aria-label="ปิดหน้าต่าง"
                        >
                            <XMarkIcon className="h-5 w-5" />
                        </button>
                    </div>
                </div>
                <form
                    id="create-borrow-form"
                    onSubmit={handleSubmit}
                    className="flex-1 overflow-y-auto px-6 py-5"
                >
                    <FormSection title="ข้อมูลคำขอ">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <Field label="วันที่">
                                <input
                                    type="text"
                                    value={
                                        isView
                                            ? formatDisplayDate(request?.request_date || request?.created_at) || '-'
                                            : todayThaiDisplayDate()
                                    }
                                    readOnly
                                    className={`${inputClass(false)} cursor-default bg-zinc-50 text-zinc-500`}
                                />
                            </Field>

                            <Field label="IT Request No.">
                                <input
                                    type="text"
                                    value={
                                        isView
                                            ? request?.it_request_no || '-'
                                            : loadingRequestNo
                                                ? 'กำลังโหลด...'
                                                : previewRequestNo || '-'
                                    }
                                    readOnly
                                    className={`${inputClass(Boolean(requestNoError))} cursor-default bg-zinc-50 text-zinc-500`}
                                />
                            </Field>

                            <Field label="ชื่อผู้ขอเบิก (Requester)" required>
                                <input
                                    ref={firstFieldRef}
                                    type="text"
                                    value={form.borrower_name}
                                    onChange={(event) =>
                                        setForm({ ...form, borrower_name: event.target.value })
                                    }
                                    placeholder="ชื่อผู้ขอเบิก"
                                    disabled={submitting || isView}
                                    className={inputClass(submitAttempted && formErrors.borrower_name)}
                                />
                                {submitAttempted && !isView ? <FieldError message={formErrors.borrower_name} /> : null}
                            </Field>

                            <Field label="Emp.ID" required>
                                <input
                                    type="text"
                                    value={form.emp_id}
                                    onChange={(event) =>
                                        setForm({ ...form, emp_id: event.target.value })
                                    }
                                    placeholder="รหัสพนักงาน"
                                    disabled={submitting || isView}
                                    className={inputClass(submitAttempted && formErrors.emp_id)}
                                />
                                {submitAttempted && !isView ? <FieldError message={formErrors.emp_id} /> : null}
                            </Field>

                            <Field label="แผนก (Department)" required>
                                <input
                                    type="text"
                                    value={form.department}
                                    onChange={(event) =>
                                        setForm({ ...form, department: event.target.value })
                                    }
                                    placeholder="แผนก"
                                    disabled={submitting || isView}
                                    className={inputClass(submitAttempted && formErrors.department)}
                                />
                                {submitAttempted && !isView ? <FieldError message={formErrors.department} /> : null}
                            </Field>
                        </div>
                    </FormSection>

                    <FormSection title="ข้อมูลอุปกรณ์">
                        {isView ? (
                            <ViewEquipmentCard equipment={equipment} fallbackId={form.equipment_id} />
                        ) : (
                            <>
                                <EquipmentPicker
                                    value={form.equipment_id}
                                    onChange={(id) => setForm({ ...form, equipment_id: id })}
                                    disabled={submitting}
                                    equipmentOptions={equipmentOptions}
                                    loadingOptions={loadingEquipment}
                                    optionsError={equipmentError}
                                    hasError={submitAttempted && formErrors.equipment_id}
                                />
                                {submitAttempted ? <FieldError message={formErrors.equipment_id} /> : null}
                            </>
                        )}
                    </FormSection>

                    <FormSection title="รายละเอียดการเบิก">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <Field label="ประเภทการเบิก">
                                <select
                                    value={form.borrow_type}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            borrow_type: event.target.value,
                                            return_date:
                                                event.target.value === 'เบิกถาวร'
                                                    ? ''
                                                    : form.return_date,
                                        })
                                    }
                                    disabled={submitting || isView}
                                    className={inputClass(false)}
                                >
                                    <option value="เบิกถาวร">เบิกถาวร</option>
                                    <option value="เบิกชั่วคราว">เบิกชั่วคราว</option>
                                </select>
                            </Field>

                            <Field
                                label="วันที่ต้องการคืน"
                                required={!isView && form.borrow_type === 'เบิกชั่วคราว'}
                            >
                                {form.borrow_type === 'เบิกชั่วคราว' ? (
                                    <>
                                        <CalendarDatePicker
                                            mode="single"
                                            value={form.return_date}
                                            onChange={(date) => setForm({ ...form, return_date: date })}
                                            minDate={!isView ? todayIsoDate() : undefined}
                                            disabled={submitting || isView}
                                            placeholder="เลือกวันที่ต้องการคืน"
                                            ariaLabel="วันที่ต้องการคืน"
                                            controlHeight="h-11"
                                            className={inputClass(
                                                (submitAttempted && !isView && formErrors.return_date) || overdue
                                            )}
                                        />
                                        {overdue ? (
                                            <p className="mt-1.5 flex items-center gap-1 text-[11.5px] text-red-600">
                                                <ExclamationTriangleIcon className="h-3 w-3 flex-shrink-0" />
                                                เกินกำหนดคืนแล้ว
                                            </p>
                                        ) : null}
                                        {submitAttempted && !isView ? (
                                            <FieldError message={formErrors.return_date} />
                                        ) : null}
                                    </>
                                ) : (
                                    <div className="flex h-11 items-center rounded-lg border border-dashed border-zinc-200 px-3 text-sm text-zinc-400">
                                        ไม่ต้องระบุ (เบิกถาวร)
                                    </div>
                                )}
                            </Field>
                        </div>
                    </FormSection>

                    <FormSection title="รายละเอียดคำขอ" last>
                        <Field label="รายละเอียด/เหตุผลการเบิก (Detail/Proposed)" required={!isView}>
                            <textarea
                                value={form.reason}
                                onChange={(event) =>
                                    setForm({ ...form, reason: event.target.value })
                                }
                                placeholder="รายละเอียดหรือเหตุผลการเบิก"
                                rows={3}
                                disabled={submitting || isView}
                                className={`w-full resize-none rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:border-zinc-100 disabled:bg-zinc-50 disabled:text-zinc-500 ${
                                    submitAttempted && !isView && formErrors.reason
                                        ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
                                        : 'border-zinc-200 focus:border-red-500 focus:ring-red-100'
                                }`}
                            />
                            {submitAttempted && !isView ? <FieldError message={formErrors.reason} /> : null}
                        </Field>
                    </FormSection>

                    {isView ? (
                        <div className="mt-5 space-y-1 border-t border-zinc-100 pt-4 text-xs text-zinc-400">
                            <div className="flex flex-wrap gap-x-6 gap-y-1">
                                {/*<span>ยื่นคำขอ: {formatDisplayDate(request?.request_date || request?.created_at) || '-'}</span>
                                 <span>อัปเดตล่าสุด: {formatDisplayDate(request?.updated_at) || '-'}</span> */}
                            </div>
                            {request?.return_submitted_at ? (
                                <p>ส่งคืนเมื่อ: {formatDateTimeDisplay(request.return_submitted_at)}</p>
                            ) : null}
                            {request?.returned_at ? (
                                <p>ยืนยันรับคืนเมื่อ: {formatDateTimeDisplay(request.returned_at)}</p>
                            ) : null}
                        </div>
                    ) : null}
                </form>
                <div className="flex justify-end gap-2 border-t border-zinc-100 bg-white px-6 py-4">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        className="h-10 rounded-xl border border-zinc-200 bg-white px-5 text-sm text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-60"
                    >
                        {isView ? 'ปิด' : 'ยกเลิก'}
                    </button>
                    {!isView ? (
                        <button
                            type="submit"
                            form="create-borrow-form"
                            disabled={submitting}
                            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-red-600 px-5 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
                        >
                            {submitting ? (
                                <ArrowPathIcon className="h-4 w-4 animate-spin" />
                            ) : null}
                            {submitting ? 'กำลังส่ง...' : 'ส่งคำขอ'}
                        </button>
                    ) : null}
                </div>
            </div>
        </div>
    );
}

function FormSection({ title, children, last = false }) {
    return (
        <div className={last ? '' : 'mb-6 border-b border-zinc-100 pb-6'}>
            <h4 className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
                {title}
            </h4>
            {children}
        </div>
    );
}

function Field({ label, required = false, children }) {
    return (
        <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                {label}
                {required ? <span className="ml-1 text-red-600">*</span> : null}
            </label>
            {children}
        </div>
    );
}

export default BorrowRequestFormDialog;
