import React, {
  useEffect,
  useMemo,
  useState,
} from 'react';
import { PlusIcon } from '@heroicons/react/24/outline';
import {
  createRepairTicket,
  listRepairTickets,
  updateRepairTicketStatus,
} from '../api/repairClient';
import { listEquipment } from '../api/equipmentClient';
import { listBorrowRequests } from '../api/borrowClient';
import RepairTicketTable, {
  urgencyMeta,
} from '../components/table/RepairTicketTable';
import RepairTicketFormDialog from './RepairTicketFormDialog';
// อุปกรณ์ที่มีงานซ่อมสถานะเหล่านี้ ห้ามแจ้งซ่อมซ้ำ
const ACTIVE_REPAIR_STATUSES = ['ส่งซ่อม', 'กำลังซ่อม', 'รอส่งคืน', 'รอพิจารณาเลิกใช้งาน'];
/*
 * Tab สำหรับกรองรายการแจ้งซ่อมตามสถานะ
 * (รูปแบบเดียวกับ tab ในหน้าเบิก-คืนอุปกรณ์)
 */
const TABS = [
  {
    key: 'in_process',
    label: 'กำลังดำเนินการ',
    statuses: ['ส่งซ่อม', 'กำลังซ่อม', 'รอส่งคืน', 'รอพิจารณาเลิกใช้งาน'],
  },
  {
    key: 'pending',
    label: 'รอตรวจสอบ',
    statuses: ['ส่งซ่อม'],
  },
  {
    key: 'in_repair',
    label: 'กำลังซ่อม',
    statuses: ['กำลังซ่อม'],
  },
  { key: 'return', label: 'รอส่งคืน', statuses: ['รอส่งคืน'] },
  { key: 'retire', label: 'รอพิจารณาเลิกใช้งาน', statuses: ['รอพิจารณาเลิกใช้งาน'] },
  {
    key: 'history',
    label: 'ประวัติ',
    statuses: ['ซ่อมเสร็จ', 'ซ่อมไม่ได้', 'ส่งคืนแล้ว'],
  },
];
/*
 * =========================================================
 * Repair Ticket Page
 * =========================================================
 */
function RepairTicketPage({
  initialState = 'loading',
  user,
}) {
  /*
   * Permission
   *
   * USER
   * - ดูรายการ / ดูรายละเอียด
   * - สร้างคำขอแจ้งซ่อม
   * - เปลี่ยนสถานะไม่ได้
   *
   * ADMIN / SYSTEM ADMIN
   * - ดูรายการ / ดูรายละเอียด
   * - สร้างคำขอไม่ได้
   * - เปลี่ยนสถานะได้
   */
  const canCreateRepair = user?.role === 'user';
  const canManageRepair =
    user?.role === 'admin' ||
    user?.role === 'system_admin';
  const [tickets, setTickets] = useState([]);
  const [status, setStatus] = useState(initialState);
  const [activeTab, setActiveTab] = useState('in_process');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [dialogMode, setDialogMode] = useState('view');
  const [equipmentOptions, setEquipmentOptions] = useState([]);
  const [loadingEquipment, setLoadingEquipment] = useState(true);
  const [equipmentError, setEquipmentError] = useState('');
  const [borrowRequests, setBorrowRequests] = useState([]);
  const [loadingBorrowRequests, setLoadingBorrowRequests] =
    useState(true);
  const [borrowError, setBorrowError] = useState('');
  /*
   * =======================================================
   * Loaders
   * =======================================================
   */
  const loadTickets = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await listRepairTickets();
      const items = Array.isArray(data) ? data : [];
      setTickets(items);
      setStatus(items.length > 0 ? 'success' : 'empty');
    } catch (loadError) {
      setError(
        loadError?.message ||
        'ไม่สามารถโหลดรายการแจ้งซ่อมได้',
      );
      setStatus('error');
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
        'ไม่สามารถโหลดรายการอุปกรณ์ได้',
      );
    } finally {
      setLoadingEquipment(false);
    }
  };
  const loadBorrowRequests = async () => {
    try {
      setLoadingBorrowRequests(true);
      setBorrowError('');
      const data = await listBorrowRequests();
      setBorrowRequests(Array.isArray(data) ? data : []);
    } catch (loadError) {
      setBorrowError(
        loadError?.message ||
        'ไม่สามารถโหลดข้อมูลการเบิกอุปกรณ์ได้',
      );
    } finally {
      setLoadingBorrowRequests(false);
    }
  };
  /*
   * โหลดข้อมูลครั้งแรก
   */
  useEffect(() => {
    if (initialState !== 'loading') {
      return;
    }
    loadTickets();
    loadEquipmentOptions();
    loadBorrowRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialState]);
  /*
   * id -> equipment
   */
  const equipmentById = useMemo(() => {
    const map = new Map();
    equipmentOptions.forEach((equipment) => {
      map.set(Number(equipment.id), equipment);
    });
    return map;
  }, [equipmentOptions]);
  /*
   * อุปกรณ์ที่มีใบซ่อมค้างอยู่ จะไม่สามารถเลือกแจ้งซ่อมซ้ำได้
   */
  const activeRepairEquipmentIds = useMemo(() => {
    const ids = new Set();
    tickets.forEach((ticket) => {
      if (
        ACTIVE_REPAIR_STATUSES.includes(ticket.status) &&
        ticket.equipment_id
      ) {
        ids.add(Number(ticket.equipment_id));
      }
    });
    return ids;
  }, [tickets]);
  /*
   * กรองรายการตาม tab ที่เลือก
   * tab "รอตรวจสอบ" เรียง critical ขึ้นก่อน เพราะเป็น tab
   * ที่แอดมินใช้ไล่ดูงานที่ยังไม่มีใครรับ ควรเห็นงานด่วนก่อน
   */
  const visibleTickets = useMemo(() => {
    const activeStatuses = TABS.find(
      (tab) => tab.key === activeTab,
    )?.statuses;
    const filtered = !activeStatuses
      ? tickets
      : tickets.filter((ticket) =>
        activeStatuses.includes(ticket.status),
      );
    if (activeTab !== 'pending') {
      return filtered;
    }
    return [...filtered].sort(
      (a, b) =>
        urgencyMeta(a.urgency).rank -
        urgencyMeta(b.urgency).rank,
    );
  }, [tickets, activeTab]);
  /*
   * =======================================================
   * Actions
   * =======================================================
   */
  function openCreateModal() {
    // เฉพาะ user ที่สร้างคำขอได้
    if (!canCreateRepair) {
      return;
    }
    setShowCreateModal(true);
  }
  /*
   * ถ้า error จะ throw ต่อให้ dialog แสดงข้อความในฟอร์ม
   */
  async function handleCreate(payload) {
    if (!canCreateRepair) {
      return;
    }
    try {
      setSubmitting(true);
      setError('');
      await createRepairTicket(payload);
      setShowCreateModal(false);
      await loadTickets();
    } finally {
      setSubmitting(false);
    }
  }
  async function handleStatusUpdate(id, nextStatus) {
    if (!canManageRepair) {
      return;
    }
    try {
      setError('');
      await updateRepairTicketStatus(id, nextStatus);
      await loadTickets();
      return true;
    } catch (updateError) {
      setError(
        updateError?.message ||
        'ไม่สามารถอัปเดตสถานะรายการแจ้งซ่อมได้',
      );
    return false;
    }
  }
  /*
   * =======================================================
   * Loading / Error Page
   * =======================================================
   */
  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-zinc-100 p-6">
        <div className="rounded-xl border border-zinc-200 bg-white p-8 text-sm text-zinc-500">
          กำลังโหลดข้อมูล...
        </div>
      </div>
    );
  }
  if (status === 'error') {
    return (
      <div className="min-h-screen bg-zinc-100 p-6">
        <div className="rounded-xl border border-zinc-200 bg-white p-8">
          <p className="font-medium text-red-700">
            ไม่สามารถโหลดรายการแจ้งซ่อมได้
          </p>
          <button
            type="button"
            onClick={loadTickets}
            className="mt-4 h-9 rounded-lg bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700"
          >
            ลองใหม่
          </button>
        </div>
      </div>
    );
  }
  /*
   * =======================================================
   * Main UI
   * =======================================================
   */
  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-800">
      <main className="p-6">
        <section className="rounded-xl border border-zinc-200 bg-white p-5">
          {/* Header */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-zinc-800">
                รายการแจ้งซ่อม
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                ทั้งหมด {visibleTickets.length} รายการ
              </p>
            </div>
            {/* ปุ่มแจ้งซ่อม — USER เท่านั้น */}
            {canCreateRepair ? (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-red-600 px-4 text-sm font-medium text-white transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-300"
              >
                <PlusIcon className="h-4 w-4" />
                แจ้งซ่อม
              </button>
            ) : null}
          </div>
          {/* Tab bar — กรองตามสถานะ */}
          <div className="mb-4 flex gap-1 overflow-x-auto shadow-[inset_0_-1px_0_0_#e4e4e7]">
            {TABS.map((tab) => {
              const count = tickets.filter((ticket) =>
                tab.statuses.includes(ticket.status),
              ).length;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex flex-shrink-0 items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-[13px] transition-colors ${isActive
                    ? 'border-red-600 font-medium text-zinc-800'
                    : 'border-transparent text-zinc-500 hover:text-zinc-700'
                    }`}
                >
                  {tab.label}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] ${isActive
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
          {/* Error */}
          {error ? (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          ) : null}
          <RepairTicketTable
            items={visibleTickets}
            equipmentById={equipmentById}
            loading={loading}
            hasAnyTickets={tickets.length > 0}
            canManageRepair={canManageRepair}
            onView={(ticket, mode = 'view') => {setDialogMode(mode === 'action' && canManageRepair ? 'action' : 'view');const borrow=borrowRequests.find(b=>Number(b.id)===Number(ticket.borrow_record_id));setSelectedTicket(borrow?{...ticket,borrower_name:borrow.borrower_name,emp_id:borrow.emp_id,department:borrow.department}:ticket);}}
            onUpdateStatus={handleStatusUpdate}
          />
        </section>
      </main>
      {/* ดูรายละเอียด — ทุก role */}
      {selectedTicket ? (
        <RepairTicketFormDialog
          mode={dialogMode}
          request={selectedTicket}
          equipment={equipmentById.get(
            Number(selectedTicket.equipment_id),
          )}
          canManageRepair={canManageRepair}
          onUpdateStatus={async (id, nextStatus) => {
            const updated = await handleStatusUpdate(id, nextStatus);
              if (updated) setSelectedTicket(null);
            return updated;
          }}
          onClose={() => setSelectedTicket(null)}
        />
      ) : null}
      {/* สร้างใบแจ้งซ่อม — USER เท่านั้น */}
      {showCreateModal && canCreateRepair ? (
        <RepairTicketFormDialog
          mode="add"
          equipmentOptions={equipmentOptions}
          loadingEquipment={loadingEquipment}
          equipmentError={equipmentError}
          borrowRequests={borrowRequests}
          loadingBorrowRequests={loadingBorrowRequests}
          borrowError={borrowError}
          activeRepairEquipmentIds={activeRepairEquipmentIds}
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
export default RepairTicketPage;
