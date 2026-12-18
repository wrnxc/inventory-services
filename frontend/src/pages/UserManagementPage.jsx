import React, { useEffect, useMemo, useRef, useState } from 'react';
import { listUsers, createUser, updateUser, updateUserStatus, resetUserPassword } from '../api/userClient';
import { formatThaiDateTime } from '../utils/dateFormatter';
import ConfirmModal from '../components/modal/ConfirmModal';
import ResponseModal from '../components/modal/ResponseModal';
import {
    ArrowPathIcon,
    EllipsisVerticalIcon,
    EyeIcon,
    EyeSlashIcon,
    KeyIcon,
    LockClosedIcon,
    MagnifyingGlassIcon,
    PencilSquareIcon,
    PlusIcon,
    ShieldCheckIcon,
    TrashIcon,
    UserIcon,
    UsersIcon,
    WrenchScrewdriverIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';

/* ------------------------------------------------------------------ */
/* Config — ตรงกับตาราง users                                          */
/* id, username, password_hash, is_active, role, created_at, updated_at */
/* ------------------------------------------------------------------ */
const ROLES = {
    system_admin: {
        label: 'System Admin',
        badge: 'bg-red-50 text-red-700 ring-red-200',
        avatar: 'bg-red-100 text-red-700',
        Icon: ShieldCheckIcon,
    },
    admin: {
        label: 'Admin',
        badge: 'bg-amber-50 text-amber-700 ring-amber-200',
        avatar: 'bg-amber-100 text-amber-700',
        Icon: WrenchScrewdriverIcon,
    },
    user: {
        label: 'User',
        badge: 'bg-zinc-100 text-zinc-600 ring-zinc-200',
        avatar: 'bg-zinc-100 text-zinc-600',
        Icon: UserIcon,
    },
};

const TABS = [
    { key: 'all', label: 'ทั้งหมด', match: () => true },
    { key: 'system_admin', label: 'System Admin', match: (u) => u.role === 'system_admin' },
    { key: 'admin', label: 'Admin', match: (u) => u.role === 'admin' },
    { key: 'user', label: 'User', match: (u) => u.role === 'user' },
    { key: 'inactive', label: 'ถูกระงับ', match: (u) => !u.is_active },
];

const inputCls =
    'h-9 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-800 outline-none transition placeholder:text-zinc-400 focus:border-red-500 focus:ring-2 focus:ring-red-100 disabled:bg-zinc-100 disabled:text-zinc-400';

function formatDate(iso) {
    return formatThaiDateTime(iso);
}

function generatePassword(length = 12) {
    const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    const bytes = new Uint32Array(length);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => chars[b % chars.length]).join('');
}

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */
function RoleBadge({ role }) {
    const r = ROLES[role] ?? ROLES.user;
    return (
        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${r.badge}`}>
            <r.Icon className="h-3.5 w-3.5" />
            {r.label}
        </span>
    );
}

function StatusSwitch({ active, disabled, onChange, label }) {
    return (
        <div className="flex items-center justify-center gap-2">
            <button
                type="button"
                role="switch"
                aria-checked={active}
                aria-label={label}
                title={disabled ? 'ไม่สามารถระงับบัญชีนี้ได้' : label}
                disabled={disabled}
                onClick={onChange}
                className={`relative inline-flex h-5 w-9 flex-shrink-0 items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                    active ? 'bg-emerald-500' : 'bg-zinc-300'
                }`}
            >
                <span
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                        active ? 'translate-x-[18px]' : 'translate-x-0.5'
                    }`}
                />
            </button>
            <span className={`w-8 text-left text-xs ${active ? 'text-emerald-700' : 'text-zinc-400'}`}>
                {active ? 'ใช้งาน' : 'ระงับ'}
            </span>
        </div>
    );
}

function UserActionMenu({ label, locked, onEdit, onReset, onDelete }) {
    const [pos, setPos] = useState(null); // { top, left } เมื่อเปิดอยู่
    const btnRef = useRef(null);
    const menuRef = useRef(null);

    const close = () => setPos(null);

    useEffect(() => {
        if (!pos) return undefined;
        const onDown = (e) => {
            if (menuRef.current?.contains(e.target) || btnRef.current?.contains(e.target)) return;
            close();
        };
        const onKey = (e) => e.key === 'Escape' && close();
        document.addEventListener('mousedown', onDown);
        window.addEventListener('keydown', onKey);
        window.addEventListener('resize', close);
        window.addEventListener('scroll', close, true);
        return () => {
            document.removeEventListener('mousedown', onDown);
            window.removeEventListener('keydown', onKey);
            window.removeEventListener('resize', close);
            window.removeEventListener('scroll', close, true);
        };
    }, [pos]);

    const toggle = () => {
        if (pos) return close();
        const r = btnRef.current.getBoundingClientRect();
        const menuW = 200;
        const menuH = 132;
        const openUp = r.bottom + menuH > window.innerHeight;
        setPos({
            top: openUp ? r.top - menuH - 4 : r.bottom + 4,
            left: Math.max(8, r.right - menuW),
        });
    };

    const run = (fn) => () => {
        close();
        fn();
    };

    const itemCls =
        'flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] transition disabled:cursor-not-allowed disabled:opacity-40';

    return (
        <>
            <button
                ref={btnRef}
                type="button"
                onClick={toggle}
                aria-label={`จัดการ ${label}`}
                aria-haspopup="menu"
                aria-expanded={!!pos}
                className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-700"
            >
                <EllipsisVerticalIcon className="h-5 w-5" />
            </button>

            {pos ? (
                <div
                    ref={menuRef}
                    role="menu"
                    style={{ top: pos.top, left: pos.left }}
                    className="fixed z-40 w-[200px] overflow-hidden rounded-lg border border-zinc-200 bg-white py-1 text-left shadow-lg"
                >
                    <button type="button" role="menuitem" onClick={run(onEdit)} className={`${itemCls} text-zinc-700 hover:bg-zinc-50`}>
                        <PencilSquareIcon className="h-4 w-4 text-zinc-400" />
                        แก้ไข
                    </button>
                    <button type="button" role="menuitem" onClick={run(onReset)} className={`${itemCls} text-zinc-700 hover:bg-zinc-50`}>
                        <KeyIcon className="h-4 w-4 text-zinc-400" />
                        รีเซ็ตรหัสผ่าน
                    </button>
                    <div className="my-1 border-t border-zinc-100" />
                    <button
                        type="button"
                        role="menuitem"
                        disabled={locked}
                        onClick={run(onDelete)}
                        title={locked ? 'ลบไม่ได้ (บัญชีของคุณหรือ System Admin คนสุดท้าย)' : undefined}
                        className={`${itemCls} text-red-600 enabled:hover:bg-red-50`}
                    >
                        <TrashIcon className="h-4 w-4" />
                        ลบ
                    </button>
                </div>
            ) : null}
        </>
    );
}

function Field({ label, required, error, hint, children }) {
    return (
        <label className="block">
            <span className="mb-1 block text-[13px] font-medium text-zinc-700">
                {label} {required ? <span className="text-red-500">*</span> : null}
            </span>
            {children}
            {error ? <span className="mt-1 block text-xs text-red-600">{error}</span> : null}
            {!error && hint ? <span className="mt-1 block text-xs text-zinc-400">{hint}</span> : null}
        </label>
    );
}

function PasswordField({ value, onChange, placeholder, onGenerate }) {
    const [show, setShow] = useState(false);
    return (
        <div className="flex gap-2">
            <div className="relative flex-1">
                <input
                    type={show ? 'text' : 'password'}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    autoComplete="new-password"
                    className={`${inputCls} pr-9 [&::-ms-reveal]:hidden [&::-ms-clear]:hidden`}
                />
                <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    aria-label={show ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                >
                    {show ? <EyeSlashIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                </button>
            </div>
        </div>
    );
}

function Modal({ title, subtitle, onClose, children, width = 'max-w-lg' }) {
    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 p-4">
            <div className={`w-full ${width} overflow-hidden rounded-xl bg-white shadow-xl`}>
                <div className="flex items-start justify-between border-b border-zinc-100 px-5 py-4">
                    <div>
                        <h3 className="text-sm font-semibold text-zinc-800">{title}</h3>
                        {subtitle ? <p className="mt-0.5 text-xs text-zinc-400">{subtitle}</p> : null}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="ปิด"
                        className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600"
                    >
                        <XMarkIcon className="h-5 w-5" />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}

function DialogFooter({ onClose, submitLabel, danger }) {
    return (
        <div className="flex justify-end gap-2 border-t border-zinc-100 bg-zinc-50 px-5 py-3.5">
            <button
                type="button"
                onClick={onClose}
                className="h-[34px] rounded-lg border border-zinc-300 bg-white px-3.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-50"
            >
                ยกเลิก
            </button>
            <button
                type="submit"
                className={`h-[34px] rounded-lg px-4 text-sm font-medium text-white shadow-sm transition ${
                    danger ? 'bg-red-600 hover:bg-red-700 active:bg-red-800' : 'bg-red-600 hover:bg-red-700 active:bg-red-800'
                }`}
            >
                {submitLabel}
            </button>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Dialogs                                                             */
/* ------------------------------------------------------------------ */
function UserFormDialog({ target, existing, locked, onSave, onClose }) {
    const isEdit = !!target;
    const [form, setForm] = useState(
        isEdit
            ? { username: target.username, role: target.role, is_active: target.is_active, password: '' }
            : { username: '', role: 'user', is_active: true, password: '' }
    );
    const [errors, setErrors] = useState({});

    const validate = () => {
        const e = {};
        const name = form.username.trim();
        if (!name) e.username = 'กรุณากรอกชื่อผู้ใช้';
        else if (!/^[A-Za-z0-9._-]+$/.test(name)) e.username = 'ใช้ได้เฉพาะ a-z, 0-9, จุด, ขีดกลาง และขีดล่าง';
        else if (existing.some((u) => u.username.toLowerCase() === name.toLowerCase() && u.id !== target?.id))
            e.username = 'ชื่อผู้ใช้นี้ถูกใช้แล้ว';
        if (!isEdit && form.password.length < 8) e.password = 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const submit = (ev) => {
        ev.preventDefault();
        if (!validate()) return;
        const payload = { username: form.username.trim(), role: form.role, is_active: form.is_active };
        if (!isEdit) payload.password = form.password; // backend ต้อง hash (bcrypt) ก่อนเก็บลง password_hash
        onSave(payload);
    };

    return (
        <Modal
            title={isEdit ? 'แก้ไขผู้ใช้งาน' : 'เพิ่มผู้ใช้งานใหม่'}
            subtitle={isEdit ? `@${target.username}` : 'สร้างบัญชีสำหรับเข้าสู่ระบบ'}
            onClose={onClose}
        >
            <form onSubmit={submit}>
                <div className="space-y-4 px-5 py-5">
                    <Field label="ชื่อผู้ใช้" required error={errors.username} hint={isEdit ? 'ไม่สามารถเปลี่ยนชื่อผู้ใช้ได้' : null}>
                        <input
                            className={inputCls}
                            value={form.username}
                            onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                            disabled={isEdit}
                            autoFocus={!isEdit}
                            placeholder="ชื่อผู้ใช้"
                        />
                    </Field>

                    {!isEdit ? (
                        <Field label="รหัสผ่าน" required error={errors.password} hint="อย่างน้อย 8 ตัวอักษร">
                            <PasswordField
                                value={form.password}
                                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                                placeholder="รหัสผ่าน"
                                onGenerate={() => setForm((f) => ({ ...f, password: generatePassword() }))}
                            />
                        </Field>
                    ) : null}

                    <div>
                        <span className="mb-1.5 block text-[13px] font-medium text-zinc-700">สิทธิ์การใช้งาน</span>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                            {Object.entries(ROLES).map(([key, r]) => {
                                const selected = form.role === key;
                                return (
                                    <button
                                        key={key}
                                        type="button"
                                        disabled={locked && key !== target.role}
                                        onClick={() => setForm((f) => ({ ...f, role: key }))}
                                        className={`rounded-lg border p-2.5 text-left transition disabled:cursor-not-allowed disabled:opacity-40 ${
                                            selected
                                                ? 'border-red-500 bg-red-50 ring-1 ring-red-200'
                                                : 'border-zinc-200 hover:border-zinc-300'
                                        }`}
                                    >
                                        <div className="flex items-center gap-1.5 text-[13px] font-semibold text-zinc-800">
                                            <r.Icon className={`h-4 w-4 ${selected ? 'text-red-600' : 'text-zinc-400'}`} />
                                            {r.label}
                                        </div>
                                        <p className="mt-1 text-xs leading-snug text-zinc-500">{r.hint}</p>
                                    </button>
                                );
                            })}
                        </div>
                        {locked ? (
                            <p className="mt-1.5 text-xs text-zinc-400">
                                เปลี่ยนสิทธิ์ไม่ได้ เพราะเป็น System Admin ที่ใช้งานอยู่เพียงบัญชีเดียวหรือเป็นบัญชีของคุณเอง
                            </p>
                        ) : null}
                    </div>
                </div>
                <DialogFooter onClose={onClose} submitLabel={isEdit ? 'บันทึกการแก้ไข' : 'สร้างผู้ใช้งาน'} />
            </form>
        </Modal>
    );
}

function ResetPasswordDialog({ target, onSave, onClose }) {
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const submit = (e) => {
        e.preventDefault();
        if (password.length < 8) return setError('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร');
        onSave(password);
    };

    return (
        <Modal title="รีเซ็ตรหัสผ่าน" subtitle={`@${target.username}`} onClose={onClose} width="max-w-md">
            <form onSubmit={submit}>
                <div className="space-y-3 px-5 py-5">
                    <Field label="รหัสผ่านใหม่" required error={error}>
                        <PasswordField
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                setError('');
                            }}
                            placeholder="รหัสผ่านใหม่"
                            onGenerate={() => {
                                setPassword(generatePassword());
                                setError('');
                            }}
                        />
                    </Field>
                </div>
                <DialogFooter onClose={onClose} submitLabel="ตั้งรหัสผ่านใหม่" />
            </form>
        </Modal>
    );
}


/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
function UserManagementPage({ user }) {
    const isSystemAdmin = user?.role === 'system_admin';

    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [activeTab, setActiveTab] = useState('all');
    const [search, setSearch] = useState('');
    const [dialog, setDialog] = useState(null); // { type: 'form' | 'reset', target? }
    const [confirmState, setConfirmState] = useState(null);
    const [responseState, setResponseState] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function refreshUsers() {
        setIsLoading(true);
        setLoadError('');
        try {
            const result = await listUsers();
            if (!Array.isArray(result)) throw new Error('รูปแบบข้อมูลผู้ใช้จาก Server ไม่ถูกต้อง');
            setUsers(result);
        } catch (error) {
            setLoadError(error.message || 'ไม่สามารถโหลดรายชื่อผู้ใช้ได้');
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        if (isSystemAdmin) refreshUsers();
        // โหลดรายชื่อผู้ใช้เมื่อเปิดหน้านี้ในฐานะ System Admin
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isSystemAdmin]);

    const activeSystemAdmins = useMemo(
        () => users.filter((u) => u.role === 'system_admin' && u.is_active),
        [users]
    );

    // ห้ามลบ/ระงับ/ลดสิทธิ์: บัญชีตัวเอง หรือ System Admin คนสุดท้ายที่ยังใช้งานอยู่
    const isProtected = (u) =>
        u.id === user?.id ||
        (u.role === 'system_admin' && u.is_active && activeSystemAdmins.length <= 1);

    const tabCounts = useMemo(() => {
        const counts = {};
        TABS.forEach((tab) => {
            counts[tab.key] = users.filter(tab.match).length;
        });
        return counts;
    }, [users]);

    const visibleItems = useMemo(() => {
        const tab = TABS.find((t) => t.key === activeTab);
        const kw = search.trim().toLowerCase();
        return users
            .filter(tab ? tab.match : () => true)
            .filter((u) => !kw || u.username.toLowerCase().includes(kw));
    }, [users, activeTab, search]);

    // เมนูนี้เข้าได้เฉพาะ System Admin (backend ต้องตรวจสิทธิ์ซ้ำด้วย)
    if (!isSystemAdmin) {
        return (
            <div className="p-4 sm:p-6">
                <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white py-20 text-center shadow-sm">
                    <LockClosedIcon className="h-9 w-9 text-red-400" />
                    <p className="text-sm font-semibold text-zinc-800">ไม่มีสิทธิ์เข้าถึงหน้านี้</p>
                    <p className="text-xs text-zinc-400">เฉพาะ System Admin เท่านั้น</p>
                </div>
            </div>
        );
    }

    const closeDialog = () => setDialog(null);

    function askForConfirmation({ title, description, confirmLabel = 'ยืนยัน', action }) {
        setConfirmState({ title, description, confirmLabel, action });
    }

    async function runConfirmedAction() {
        if (!confirmState || isSubmitting) return;
        setIsSubmitting(true);
        try {
            const successMessage = await confirmState.action();
            setConfirmState(null);
            setResponseState({
                type: 'success',
                title: 'ดำเนินการสำเร็จ',
                description: successMessage || 'ระบบบันทึกข้อมูลเรียบร้อยแล้ว',
            });
        } catch (error) {
            setConfirmState(null);
            setResponseState({
                type: 'error',
                title: 'ดำเนินการไม่สำเร็จ',
                description: error?.message || 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง',
            });
        } finally {
            setIsSubmitting(false);
        }
    }

    function handleSave(data) {
        const target = dialog?.target;
        const isEdit = Boolean(target);
        askForConfirmation({
            title: isEdit ? 'ยืนยันการแก้ไขผู้ใช้งาน' : 'ยืนยันการเพิ่มผู้ใช้งาน',
            description: isEdit
                ? `ต้องการบันทึกการเปลี่ยนแปลงข้อมูลของ @${target.username} ใช่หรือไม่?`
                : `ต้องการสร้างบัญชีผู้ใช้ @${data.username} ใช่หรือไม่?`,
            confirmLabel: isEdit ? 'ยืนยันการแก้ไข' : 'ยืนยันการเพิ่ม',
            action: async () => {
                if (isEdit) {
                    await updateUser(target.id, { username: data.username, role: data.role });
                    if (data.is_active !== target.is_active) {
                        await updateUserStatus(target.id, data.is_active);
                    }
                } else {
                    await createUser(data);
                }
                closeDialog();
                await refreshUsers();
                return isEdit
                    ? `บันทึกการแก้ไขบัญชี @${data.username} เรียบร้อยแล้ว`
                    : `สร้างบัญชี @${data.username} เรียบร้อยแล้ว`;
            },
        });
    }

    function handleToggleActive(u) {
        const nextActive = !u.is_active;
        askForConfirmation({
            title: nextActive ? 'ยืนยันการเปิดใช้งานบัญชี' : 'ยืนยันการระงับบัญชี',
            description: nextActive
                ? `ต้องการเปิดใช้งานบัญชี @${u.username} อีกครั้งใช่หรือไม่?`
                : `ต้องการระงับบัญชี @${u.username} ใช่หรือไม่? ผู้ใช้จะไม่สามารถเข้าสู่ระบบได้`,
            confirmLabel: nextActive ? 'เปิดใช้งานบัญชี' : 'ระงับบัญชี',
            action: async () => {
                await updateUserStatus(u.id, nextActive);
                await refreshUsers();
                return nextActive
                    ? `เปิดใช้งานบัญชี @${u.username} เรียบร้อยแล้ว`
                    : `ระงับบัญชี @${u.username} เรียบร้อยแล้ว`;
            },
        });
    }

    function handleResetPassword(password) {
        const target = dialog?.target;
        if (!target) return;
        askForConfirmation({
            title: 'ยืนยันการรีเซ็ตรหัสผ่าน',
            description: `ต้องการกำหนดรหัสผ่านใหม่ให้บัญชี @${target.username} ใช่หรือไม่? Session เดิมของผู้ใช้นี้จะถูกยกเลิก`,
            confirmLabel: 'ยืนยันรีเซ็ตรหัสผ่าน',
            action: async () => {
                await resetUserPassword(target.id, password);
                closeDialog();
                await refreshUsers();
                return `รีเซ็ตรหัสผ่านของ @${target.username} เรียบร้อยแล้ว`;
            },
        });
    }

    function handleDelete(target) {
        askForConfirmation({
            title: 'ยืนยันการระงับบัญชี',
            description: `ต้องการระงับบัญชี @${target.username} ใช่หรือไม่? ระบบจะเก็บข้อมูลผู้ใช้และประวัติการทำรายการไว้ ไม่ได้ลบข้อมูลถาวร`,
            confirmLabel: 'ระงับบัญชี',
            action: async () => {
                await updateUserStatus(target.id, false);
                await refreshUsers();
                return `ระงับบัญชี @${target.username} เรียบร้อยแล้ว`;
            },
        });
    }


    return (
        <div className="p-4 sm:p-6">
            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-sm font-semibold text-zinc-800">ผู้ใช้งานในระบบ</h2>
                        <p className="mt-0.5 text-xs text-zinc-400">
                            ทั้งหมด {visibleItems.length} รายการ
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <div className="relative">
                            <MagnifyingGlassIcon className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="ค้นหาชื่อผู้ใช้"
                                className="h-[34px] w-52 rounded-lg border border-zinc-300 bg-white pl-8 pr-3 text-sm text-zinc-800 outline-none transition placeholder:text-zinc-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                            />
                        </div>
                        <button
                            type="button"
                            onClick={() => setDialog({ type: 'form' })}
                            className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-red-600 px-3.5 text-sm font-medium text-white shadow-sm transition hover:bg-red-700 active:bg-red-800"
                        >
                            <PlusIcon className="h-4 w-4" />
                            เพิ่มผู้ใช้งาน
                        </button>
                    </div>
                </div>

                <div className="mb-4 flex gap-1 overflow-x-auto border-b border-zinc-200">
                    {TABS.map((tab) => (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => setActiveTab(tab.key)}
                            className={`-mb-px flex flex-shrink-0 items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-[13px] transition-colors ${
                                activeTab === tab.key
                                    ? 'border-red-600 font-medium text-zinc-800'
                                    : 'border-transparent text-zinc-500 hover:text-zinc-700'
                            }`}
                        >
                            {tab.label}
                            <span
                                className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                                    activeTab === tab.key ? 'bg-red-50 text-red-700' : 'bg-zinc-100 text-zinc-500'
                                }`}
                            >
                                {tabCounts[tab.key]}
                            </span>
                        </button>
                    ))}
                </div>

                {isLoading ? (
                    <div className="py-16 text-center text-sm text-zinc-500">กำลังโหลดรายชื่อผู้ใช้จากฐานข้อมูล...</div>
                ) : loadError ? (
                    <div className="py-12 text-center">
                        <p className="text-sm text-red-600">{loadError}</p>
                        <button type="button" onClick={refreshUsers} className="mt-3 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm">ลองอีกครั้ง</button>
                    </div>
                ) : visibleItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-zinc-100 text-zinc-400">
                            <UsersIcon className="h-5 w-5" />
                        </div>
                        <p className="text-sm font-medium text-zinc-700">ไม่พบผู้ใช้งาน</p>
                        <p className="mt-1 text-xs text-zinc-400">ลองเปลี่ยนคำค้นหาหรือเลือกแท็บอื่น</p>
                    </div>
                ) : (
                    <div className="w-full overflow-x-auto rounded-lg border border-zinc-100">
                        <table className="w-full min-w-[920px] table-fixed border-collapse text-sm">
                            <thead>
                                <tr className="border-b border-zinc-200 bg-zinc-50/60 text-center text-xs font-semibold text-zinc-500">
                                    <th className="w-[7%] px-3 py-3">ลำดับ</th>
                                    <th className="w-[25%] px-3 py-3 text-left">ผู้ใช้งาน</th>
                                    <th className="w-[15%] px-3 py-3">สิทธิ์</th>
                                    <th className="w-[12%] px-3 py-3">สถานะ</th>
                                    <th className="w-[17%] px-3 py-3">สร้างเมื่อ</th>
                                    <th className="w-[17%] px-3 py-3">อัปเดตล่าสุด</th>
                                    <th className="w-[7%] px-3 py-3">จัดการ</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-zinc-100">
                                {visibleItems.map((u, index) => {
                                    const isSelf = u.id === user?.id;
                                    const locked = isProtected(u);
                                    const r = ROLES[u.role] ?? ROLES.user;
                                    return (
                                        <tr key={u.id} className="group text-center align-middle transition-colors hover:bg-zinc-50/70">
                                            <td className="px-3 py-3.5 align-middle text-xs font-medium text-zinc-400">
                                                {index + 1}
                                            </td>

                                            <td className="px-3 py-3.5 text-left align-middle">
                                                <div className="flex items-center gap-3">
                                                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${r.avatar}`}>
                                                        {u.username.slice(0, 2).toUpperCase()}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-semibold text-zinc-800" title={u.username}>
                                                            {u.username}
                                                        </p>
                                                        {isSelf ? <p className="text-[11px] text-zinc-400">บัญชีของคุณ</p> : null}
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-3 py-3.5 align-middle">
                                                <RoleBadge role={u.role} />
                                            </td>

                                            <td className="px-3 py-3.5 align-middle">
                                                <StatusSwitch
                                                    active={u.is_active}
                                                    disabled={locked}
                                                    onChange={() => handleToggleActive(u)}
                                                    label={u.is_active ? 'ระงับบัญชี' : 'เปิดใช้งานบัญชี'}
                                                />
                                            </td>

                                            <td className="px-3 py-3.5 align-middle">
                                                <span className="block truncate text-xs text-zinc-500">{formatDate(u.created_at)}</span>
                                            </td>

                                            <td className="px-3 py-3.5 align-middle">
                                                <span className="block truncate text-xs text-zinc-500">{formatDate(u.updated_at)}</span>
                                            </td>

                                            <td className="px-3 py-3.5 align-middle">
                                                <div className="flex justify-center opacity-70 transition-opacity group-hover:opacity-100">
                                                    <UserActionMenu
                                                        label={u.username}
                                                        locked={locked}
                                                        onEdit={() => setDialog({ type: 'form', target: u })}
                                                        onReset={() => setDialog({ type: 'reset', target: u })}
                                                        onDelete={() => handleDelete(u)}
                                                    />
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {dialog?.type === 'form' ? (
                <UserFormDialog
                    target={dialog.target}
                    existing={users}
                    locked={!!dialog.target && isProtected(dialog.target)}
                    onSave={handleSave}
                    onClose={closeDialog}
                />
            ) : null}
            {dialog?.type === 'reset' ? (
                <ResetPasswordDialog target={dialog.target} onSave={handleResetPassword} onClose={closeDialog} />
            ) : null}
            {confirmState ? (
                <ConfirmModal
                    title={confirmState.title}
                    description={confirmState.description}
                    confirmLabel={confirmState.confirmLabel}
                    cancelLabel="ยกเลิก"
                    loading={isSubmitting}
                    onConfirm={runConfirmedAction}
                    onCancel={() => (isSubmitting ? null : setConfirmState(null))}
                />
            ) : null}
            {responseState ? (
                <ResponseModal
                    type={responseState.type}
                    title={responseState.title}
                    description={responseState.description}
                    onClose={() => setResponseState(null)}
                />
            ) : null}
        </div>
    );
}

export default UserManagementPage;