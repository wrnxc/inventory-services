import React, { useEffect, useMemo, useState } from 'react';
import { ExclamationTriangleIcon, PlusIcon, } from '@heroicons/react/24/outline';
import { approveBorrowRequest, confirmReturnBorrowRequest, createBorrowRequest, listBorrowRequests, rejectBorrowRequest, returnBorrowRequest,} from '../api/borrowClient';
import { listEquipment } from '../api/equipmentClient';
import BorrowRequestTable from '../components/table/BorrowRequestTable';
import BorrowRequestFormDialog from './BorrowRequestFormDialog';

const TABS = [
    {
        key: 'in_process',
        label: 'กำลังดำเนินการ',
        statuses: ['รออนุมัติ', 'อนุมัติ', 'เกินกำหนดคืน', 'รอตรวจรับคืน'],
    },
    { key: 'pending', label: 'รออนุมัติ', statuses: ['รออนุมัติ'] },
    { key: 'active', label: 'กำลังเบิกอยู่', statuses: ['อนุมัติ', 'เกินกำหนดคืน'] },
    { key: 'awaiting_return', label: 'รอตรวจรับคืน', statuses: ['รอตรวจรับคืน'] },
    { key: 'history', label: 'ประวัติ', statuses: ['คืนแล้ว', 'ไม่อนุมัติ'] },
];

function BorrowRequestPage({ user }) {
    const canManageBorrow =
        user?.role === 'admin' || user?.role === 'system_admin';
    const isUser = user?.role === 'user';

    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [activeTab, setActiveTab] = useState('in_process');

    const [equipmentOptions, setEquipmentOptions] = useState([]);
    const [loadingEquipment, setLoadingEquipment] = useState(true);
    const [equipmentError, setEquipmentError] = useState('');

    const loadBorrowRequests = async () => {
        try {
            setLoading(true);
            setError('');

            const data = await listBorrowRequests();
            setItems(Array.isArray(data) ? data : []);
        } catch (loadError) {
            setError(
                loadError?.message || 'Unable to load borrow requests'
            );
        } finally {
            setLoading(false);
        }
    };

    const loadEquipmentOptions = async () => {
        try {
            setLoadingEquipment(true);
            setEquipmentError('');

            const data = await listEquipment();
            setEquipmentOptions(Array.isArray(data) ? data : []);
        } catch (loadError) {
            setEquipmentError(
                loadError?.message ||
                    'ไม่สามารถโหลดรายการอุปกรณ์ได้'
            );
        } finally {
            setLoadingEquipment(false);
        }
    };

    useEffect(() => {
        loadBorrowRequests();
        loadEquipmentOptions();

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const equipmentById = useMemo(() => {
        const map = new Map();

        equipmentOptions.forEach((eq) => {
            map.set(eq.id, eq);
        });

        return map;
    }, [equipmentOptions]);

    const visibleItems = useMemo(() => {
        let roleFiltered = items;

        if (isUser) {
            roleFiltered = items.filter(
                (item) =>
                    item?.created_by_user_id === user?.id
            );
        }

        const activeStatuses = TABS.find(
            (tab) => tab.key === activeTab
        )?.statuses;

        if (!activeStatuses) return roleFiltered;

        return roleFiltered.filter((item) =>
            activeStatuses.includes(item?.status)
        );
    }, [items, isUser, user?.id, activeTab]);

    async function handleCreate(payload) {
        if (!isUser) return;

        try {
            setSubmitting(true);
            setError('');

            await createBorrowRequest(payload);

            setShowCreateModal(false);
            await loadBorrowRequests();
        } catch (submitError) {
            setError(
                submitError?.message ||
                    'Unable to create borrow request'
            );
        } finally {
            setSubmitting(false);
        }
    }

    async function handleApprove(id) {
        if (!canManageBorrow) return;

        try {
            setError('');
            await approveBorrowRequest(id);
            await loadBorrowRequests();
        } catch (approveError) {
            setError(
                approveError?.message ||
                    'Unable to approve borrow request'
            );
        }
    }

    async function handleReject(id) {
        if (!canManageBorrow) return;

        try {
            setError('');
            await rejectBorrowRequest(id);
            await loadBorrowRequests();
        } catch (rejectError) {
            setError(
                rejectError?.message ||
                    'Unable to reject borrow request'
            );
        }
    }

    async function handleReturn(id) {
        if (!isUser) return;

        try {
            setError('');
            await returnBorrowRequest(id);
            await loadBorrowRequests();
        } catch (returnError) {
            setError(
                returnError?.message ||
                    'Unable to return borrow request'
            );
        }
    }

    async function handleConfirmReturn(id) {
        if (!canManageBorrow) return;

        try {
            setError('');
            await confirmReturnBorrowRequest(id);
            await loadBorrowRequests();
        } catch (confirmError) {
            setError(
                confirmError?.message ||
                    'Unable to confirm return'
            );
        }
    }

    return (
        <div className="p-4 sm:p-6">
            {error ? (
                <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                    <ExclamationTriangleIcon className="mt-0.5 h-4 w-4 flex-shrink-0" />
                    <span>{error}</span>
                </div>
            ) : null}

            <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-sm font-semibold text-zinc-800">
                            รายการเบิก-คืนอุปกรณ์
                        </h2>
                        <p className="mt-0.5 text-xs text-zinc-400">
                            ทั้งหมด {visibleItems.length} รายการ
                        </p>
                    </div>

                    {isUser ? (
                        <button
                            type="button"
                            onClick={() => setShowCreateModal(true)}
                            className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-red-600 px-3.5 text-sm font-medium text-white shadow-sm transition hover:bg-red-700 active:bg-red-800"
                        >
                            <PlusIcon className="h-4 w-4" />
                            สร้างคำขอเบิก
                        </button>
                    ) : null}
                </div>

                <div className="mb-4 flex gap-1 overflow-x-auto border-b border-zinc-200">
                    {TABS.map((tab) => {
                        const count = items.filter((item) => {
                            const roleOk =
                                !isUser ||
                                item?.created_by_user_id === user?.id;

                            if (!roleOk) return false;

                            return (
                                !tab.statuses ||
                                tab.statuses.includes(item?.status)
                            );
                        }).length;

                        return (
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
                                        activeTab === tab.key
                                            ? 'bg-red-50 text-red-700'
                                            : 'bg-zinc-100 text-zinc-500'
                                    }`}
                                >
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <BorrowRequestTable
                    items={visibleItems}
                    equipmentById={equipmentById}
                    loading={loading}
                    loadingEquipment={loadingEquipment}
                    canManageBorrow={canManageBorrow}
                    isUser={isUser}
                    onView={setSelectedRequest}
                    onApprove={handleApprove}
                    onReject={handleReject}
                    onReturn={handleReturn}
                    onConfirmReturn={handleConfirmReturn}
                />
            </div>

            {selectedRequest ? (
                <BorrowRequestFormDialog
                    mode="view"
                    request={selectedRequest}
                    equipment={equipmentById.get(selectedRequest.equipment_id)}
                    equipmentOptions={equipmentOptions}
                    loadingEquipment={loadingEquipment}
                    equipmentError={equipmentError}
                    onClose={() => setSelectedRequest(null)}
                />
            ) : null}

            {showCreateModal ? (
                <BorrowRequestFormDialog
                    mode="add"
                    equipmentOptions={equipmentOptions}
                    loadingEquipment={loadingEquipment}
                    equipmentError={equipmentError}
                    submitting={submitting}
                    onClose={() => {
                        if (!submitting) {
                            setShowCreateModal(false);
                        }
                    }}
                    onSubmit={handleCreate}
                />
            ) : null}
        </div>
    );
}

export default BorrowRequestPage;