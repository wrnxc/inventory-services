import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ArchiveBoxIcon,
  ArrowPathIcon,
  ChevronUpDownIcon,
  ExclamationTriangleIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { CheckCircleIcon } from '@heroicons/react/24/solid';
import {
  NEXT_STATUS,
  formatRepairTicketCode,
  formatThaiDate,
  statusMeta,
  urgencyMeta,
} from '../components/table/RepairTicketTable';
import { formatThaiDateTime } from '../utils/dateFormatter';
import { getNextRepairTicketId } from '../api/repairClient';
const DEFAULT_FORM = {
  borrower_emp_id: '',
  equipment_id: '',
  issue_description: '',
  urgency: 'normal',
};
const MAX_VISIBLE_RESULTS = 20;
/*
 * สถานะการเบิกที่หมายความว่า
 * อุปกรณ์ยังอยู่กับพนักงาน
 */
const ACTIVE_BORROW_STATUSES = [
  'อนุมัติ',
  'รอตรวจรับคืน',
  'เกินกำหนดคืน',
];
/*
 * วันนี้ (เวลาไทย) สำหรับโชว์ในฟอร์ม
 * — ใช้ pattern เดียวกับฟอร์มสร้างคำขอเบิก
 */
function todayThaiDisplayDate() {
  return new Intl.DateTimeFormat('th-TH', {
    timeZone: 'Asia/Bangkok',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date());
}
const inputClass = (hasError) =>
  `h-10 w-full rounded-lg border px-3 text-sm outline-none transition focus:ring-2 ${hasError
    ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
    : 'border-zinc-200 focus:border-red-500 focus:ring-red-100'
  }`;
function FieldError({ message }) {
  if (!message) {
    return null;
  }
  return (
    <p className="mt-1.5 flex items-center gap-1 text-[11.5px] text-red-600">
      <ExclamationTriangleIcon className="h-3 w-3 flex-shrink-0" />
      {message}
    </p>
  );
}
/*
 * =========================================================
 * Employee Picker
 * =========================================================
 *
 * ใช้เลือกพนักงานที่เป็นผู้ใช้งานอุปกรณ์
 *
 * ค้นหาได้จาก
 * - ชื่อ
 * - Emp.ID
 * - แผนก
 */
function EmployeePicker({
  value,
  onChange,
  employees,
  disabled,
  loading,
  error,
  hasError,
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const selectedEmployee = useMemo(() => {
    return (
      employees.find(
        (employee) =>
          String(employee.emp_id) === String(value),
      ) || null
    );
  }, [employees, value]);
  /*
   * ปิด dropdown เมื่อคลิกด้านนอก
   */
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener(
        'mousedown',
        handleClickOutside,
      );
    };
  }, []);
  /*
   * ถ้าค่าใน parent ถูก reset
   */
  useEffect(() => {
    if (!value) {
      setQuery('');
    }
  }, [value]);
  /*
   * ค้นหาพนักงาน
   */
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return employees;
    }
    return employees.filter((employee) => {
      const name = String(
        employee.borrower_name || '',
      ).toLowerCase();
      const empId = String(
        employee.emp_id || '',
      ).toLowerCase();
      const department = String(
        employee.department || '',
      ).toLowerCase();
      return (
        name.includes(q) ||
        empId.includes(q) ||
        department.includes(q)
      );
    });
  }, [employees, query]);
  const visibleMatches = matches.slice(0, MAX_VISIBLE_RESULTS);
  const hiddenCount = matches.length - visibleMatches.length;
  function handleSelect(employee) {
    onChange(employee.emp_id);
    setQuery('');
    setOpen(false);
  }
  function handleClear() {
    onChange('');
    setQuery('');
    setOpen(false);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  }
  /*
   * เมื่อเลือก employee แล้ว
   */
  if (value && selectedEmployee) {
    return (
      <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md bg-white text-emerald-600 ring-1 ring-emerald-100">
              <CheckCircleIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-zinc-800">
                {selectedEmployee.borrower_name}
              </p>
              <p className="mt-0.5 truncate text-xs text-zinc-500">
                Emp.ID: {selectedEmployee.emp_id}
                {selectedEmployee.department
                  ? ` · ${selectedEmployee.department}`
                  : ''}
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-400">
                อุปกรณ์ที่ถืออยู่{' '}
                {selectedEmployee.equipment_count} รายการ
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClear}
            disabled={disabled}
            className="flex-shrink-0 rounded-md p-1.5 text-zinc-400 transition hover:bg-zinc-200/70 hover:text-zinc-600 disabled:opacity-50"
            aria-label="เปลี่ยนผู้แจ้ง"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }
  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => {
            setOpen(true);
          }}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          placeholder="ค้นหาชื่อ / Emp.ID / แผนก"
          disabled={disabled || loading}
          className={`${inputClass(hasError)} pl-9 pr-9`}
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-zinc-400 hover:text-zinc-600"
            aria-label="ล้างคำค้นหา"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        ) : (
          <ChevronUpDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        )}
        {open ? (
          <div className="absolute z-30 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-zinc-200 bg-white py-1 shadow-lg">
            {loading ? (
              <div className="flex items-center gap-2 px-3 py-3 text-xs text-zinc-400">
                <ArrowPathIcon className="h-3.5 w-3.5 animate-spin" />
                กำลังโหลดข้อมูลผู้ใช้งาน...
              </div>
            ) : error ? (
              <p className="px-3 py-3 text-xs text-red-600">
                {error}
              </p>
            ) : visibleMatches.length === 0 ? (
              <div className="px-3 py-5 text-center">
                <p className="text-xs text-zinc-400">
                  {query
                    ? 'ไม่พบผู้ใช้งานที่ตรงกับคำค้นหา'
                    : 'ไม่พบผู้ใช้งานที่กำลังถืออุปกรณ์'}
                </p>
              </div>
            ) : (
              <>
                {visibleMatches.map((employee) => (
                  <button
                    key={employee.emp_id}
                    type="button"
                    onClick={() => handleSelect(employee)}
                    className="flex w-full items-start gap-2.5 px-3 py-2.5 text-left transition hover:bg-zinc-50"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-zinc-800">
                        {employee.borrower_name}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-zinc-500">
                        Emp.ID: {employee.emp_id}
                        {employee.department
                          ? ` · ${employee.department}`
                          : ''}
                      </p>
                      <p className="mt-1 text-[11px] text-zinc-400">
                        อุปกรณ์ที่ถืออยู่{' '}
                        {employee.equipment_count} รายการ
                      </p>
                    </div>
                  </button>
                ))}
                {hiddenCount > 0 ? (
                  <p className="border-t border-zinc-100 px-3 py-2 text-xs text-zinc-400">
                    พบอีก {hiddenCount} รายการ
                    กรุณาพิมพ์คำค้นหาเพิ่ม
                  </p>
                ) : null}
              </>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
/*
 * =========================================================
 * Equipment Picker
 * =========================================================
 *
 * แสดงเฉพาะอุปกรณ์ที่ employee
 * ที่เลือกกำลังถืออยู่
 */
function EquipmentPicker({
  value,
  onChange,
  disabled,
  equipmentOptions,
  loadingOptions,
  optionsError,
  hasError,
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const selected = useMemo(() => {
    return (
      equipmentOptions.find(
        (item) => String(item.id) === String(value),
      ) || null
    );
  }, [equipmentOptions, value]);
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener(
        'mousedown',
        handleClickOutside,
      );
    };
  }, []);
  useEffect(() => {
    if (!value) {
      setQuery('');
    }
  }, [value]);
  /*
   * ค้นหาอุปกรณ์
   */
  const matches = useMemo(() => {
    if (!query.trim()) {
      return equipmentOptions;
    }
    const q = query.trim().toLowerCase();
    return equipmentOptions.filter((item) => {
      const fields = [
        item.product_name,
        item.asset_name,
        item.asset_tag,
        item.asset_serial_no,
        item.bar_code,
        item.asset_no,
      ];
      return fields.some((field) =>
        String(field || '')
          .toLowerCase()
          .includes(q),
      );
    });
  }, [equipmentOptions, query]);
  const visibleMatches = matches.slice(0, MAX_VISIBLE_RESULTS);
  const hiddenCount = matches.length - visibleMatches.length;
  function handleSelect(item) {
    onChange(item.id);
    setQuery('');
    setOpen(false);
  }
  function handleClear() {
    onChange('');
    setQuery('');
    setOpen(false);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  }
  /*
   * เมื่อเลือกอุปกรณ์แล้ว
   */
  if (value && selected) {
    return (
      <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md bg-white text-emerald-600 ring-1 ring-emerald-100">
              <CheckCircleIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-zinc-800">
                {selected.product_name ||
                  selected.asset_name ||
                  'ไม่ระบุชื่ออุปกรณ์'}
              </p>
              <p className="truncate text-xs text-zinc-500">
                {selected.asset_name || '-'}
                {selected.asset_tag
                  ? ` · ${selected.asset_tag}`
                  : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClear}
            disabled={disabled}
            className="flex-shrink-0 rounded-md p-1.5 text-zinc-400 transition hover:bg-zinc-200/70 hover:text-zinc-600 disabled:opacity-50"
            aria-label="เปลี่ยนอุปกรณ์ที่เลือก"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-zinc-200 pt-2.5">
          <div>
            <p className="text-[10px] text-zinc-400">
              Asset No.
            </p>
            <p className="mt-0.5 truncate text-xs font-medium text-zinc-600">
              {selected.asset_tag ||
                selected.asset_no ||
                '-'}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-zinc-400">
              Serial No.
            </p>
            <p className="mt-0.5 truncate text-xs font-medium text-zinc-600">
              {selected.asset_serial_no || '-'}
            </p>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => {
            setOpen(true);
          }}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          placeholder="ค้นหาชื่อ / Asset / Serial No."
          disabled={disabled || loadingOptions}
          className={`${inputClass(hasError)} pl-9 pr-9`}
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-zinc-400 hover:text-zinc-600"
            aria-label="ล้างคำค้นหา"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        ) : (
          <ChevronUpDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        )}
        {open ? (
          <div className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-zinc-200 bg-white py-1 shadow-lg">
            {loadingOptions ? (
              <div className="flex items-center gap-2 px-3 py-2.5 text-xs text-zinc-400">
                <ArrowPathIcon className="h-3.5 w-3.5 animate-spin" />
                กำลังโหลดรายการอุปกรณ์...
              </div>
            ) : optionsError ? (
              <p className="px-3 py-2.5 text-xs text-red-600">
                {optionsError}
              </p>
            ) : visibleMatches.length === 0 ? (
              <div className="px-3 py-5 text-center">
                <ArchiveBoxIcon className="mx-auto mb-1.5 h-6 w-6 text-zinc-300" />
                <p className="text-xs text-zinc-400">
                  {query
                    ? 'ไม่พบอุปกรณ์ที่ตรงกับคำค้นหา'
                    : 'ไม่พบอุปกรณ์'}
                </p>
              </div>
            ) : (
              <>
                {visibleMatches.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item)}
                    className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm transition hover:bg-zinc-50"
                  >
                    <ArchiveBoxIcon className="h-4 w-4 flex-shrink-0 text-zinc-400" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-zinc-800">
                        {item.product_name ||
                          item.asset_name ||
                          'ไม่ระบุชื่ออุปกรณ์'}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-zinc-500">
                        {item.asset_name || '-'}
                        {item.asset_tag
                          ? ` · ${item.asset_tag}`
                          : ''}
                      </span>
                      {item.asset_serial_no ? (
                        <span className="mt-0.5 block truncate text-[11px] text-zinc-400">
                          SN: {item.asset_serial_no}
                        </span>
                      ) : null}
                    </span>
                  </button>
                ))}
                {hiddenCount > 0 ? (
                  <p className="border-t border-zinc-100 px-3 py-2 text-xs text-zinc-400">
                    พบอีก {hiddenCount} รายการ
                    กรุณาพิมพ์คำค้นหาเพิ่ม
                  </p>
                ) : null}
              </>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
/*
 * =========================================================
 * Create Dialog (mode = "add") — USER เท่านั้น
 * =========================================================
 */
function CreateRepairDialog({
  equipmentOptions,
  loadingEquipment,
  equipmentError,
  borrowRequests,
  loadingBorrowRequests,
  borrowError,
  activeRepairEquipmentIds,
  submitting,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [previewRepairId, setPreviewRepairId] = useState(null);
  const [loadingRepairId, setLoadingRepairId] = useState(true);
  const [repairIdError, setRepairIdError] = useState('');
  const [previewAttempt, setPreviewAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadNextRepairId() {
      setLoadingRepairId(true);
      setRepairIdError('');
      setPreviewRepairId(null);
      try {
        const data = await getNextRepairTicketId();
        const id = data?.next_id;
        if (!Number.isSafeInteger(id) || id <= 0) {
          throw new Error('Invalid repair ticket ID');
        }
        if (!cancelled) setPreviewRepairId(id);
      } catch (error) {
        if (!cancelled) {
          setRepairIdError('ไม่สามารถโหลดรหัสแจ้งซ่อมได้');
        }
      } finally {
        if (!cancelled) setLoadingRepairId(false);
      }
    }

    loadNextRepairId();
    return () => { cancelled = true; };
  }, [previewAttempt]);

  /*
   * เอาเฉพาะรายการเบิกที่อุปกรณ์ยังอยู่กับ employee
   */
  const activeBorrowRequests = useMemo(() => {
    return borrowRequests.filter((request) =>
      ACTIVE_BORROW_STATUSES.includes(request.status),
    );
  }, [borrowRequests]);
  /*
   * สร้างรายชื่อ employee จาก active borrow request
   * ใช้ emp_id เป็น key
   */
  const employees = useMemo(() => {
    const employeeMap = new Map();
    activeBorrowRequests.forEach((request) => {
      if (!request.emp_id) {
        return;
      }
      const key = String(request.emp_id);
      if (!employeeMap.has(key)) {
        employeeMap.set(key, {
          emp_id: request.emp_id,
          borrower_name:
            request.borrower_name || 'ไม่ระบุชื่อ',
          department: request.department || '',
          equipment_count: 0,
        });
      }
      employeeMap.get(key).equipment_count += 1;
    });
    return Array.from(employeeMap.values()).sort((a, b) =>
      String(a.borrower_name || '').localeCompare(
        String(b.borrower_name || ''),
        'th',
      ),
    );
  }, [activeBorrowRequests]);
  const selectedEmployee = useMemo(() => {
    if (!form.borrower_emp_id) {
      return null;
    }
    return (
      employees.find(
        (employee) =>
          String(employee.emp_id) ===
          String(form.borrower_emp_id),
      ) || null
    );
  }, [employees, form.borrower_emp_id]);
  /*
   * เมื่อเลือก employee จะแสดงเฉพาะ equipment ที่ employee
   * คนนั้นถืออยู่ และยังไม่มีใบซ่อมค้างอยู่
   */
  const selectedEmployeeEquipment = useMemo(() => {
    if (!form.borrower_emp_id) return [];
    const equipmentIds = new Set();
    activeBorrowRequests.forEach((request) => {
      if (
        String(request.emp_id) !==
        String(form.borrower_emp_id)
      ) {
        return;
      }
      if (request.equipment_id) {
        equipmentIds.add(Number(request.equipment_id));
      }
    });
    return equipmentOptions.filter((equipment) => {
      const equipmentId = Number(equipment.id);
      return (
        equipmentIds.has(equipmentId) &&
        !activeRepairEquipmentIds.has(equipmentId)
      );
    });
  }, [
    activeBorrowRequests,
    equipmentOptions,
    form.borrower_emp_id,
    activeRepairEquipmentIds,
  ]);
  function handleClose() {
    if (submitting) {
      return;
    }
    onClose();
  }
  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!form.borrower_emp_id) {
      nextErrors.borrower_emp_id =
        'กรุณาเลือกผู้แจ้ง / ผู้ใช้งานอุปกรณ์';
    }
    if (!form.equipment_id) {
      nextErrors.equipment_id =
        'กรุณาเลือกอุปกรณ์ที่ต้องการแจ้งซ่อม';
    }
    if (!form.issue_description.trim()) {
      nextErrors.issue_description = 'กรุณาอธิบายอาการที่พบ';
    }
    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }
    if (activeRepairEquipmentIds.has(Number(form.equipment_id))) {
      setFormErrors({
        equipment_id:
          'อุปกรณ์นี้มีรายการแจ้งซ่อมที่กำลังดำเนินการอยู่แล้ว',
      });
      return;
    }
    setFormErrors({});
    setSubmitError('');
    try {
      await onSubmit({
        equipment_id: Number(form.equipment_id),
        borrower_name: selectedEmployee?.borrower_name || '',
        emp_id: selectedEmployee?.emp_id || '',
        department: selectedEmployee?.department || '',
        issue_description: form.issue_description.trim(),
        urgency: form.urgency,
      });
    } catch (submitErr) {
      // A failed insert may consume a sequence value; refresh the preview.
      setPreviewAttempt((attempt) => attempt + 1);
      setSubmitError(
        submitErr?.message ||
        'ไม่สามารถสร้างรายการแจ้งซ่อมได้',
      );
    }
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="flex h-[90vh] max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex flex-shrink-0 items-start justify-between border-b border-zinc-100 px-6 py-5">
          <div>
            <h3 className="text-base font-semibold text-zinc-800">
              แจ้งซ่อมอุปกรณ์
            </h3>
            <p className="mt-1 text-xs text-zinc-400">
              เลือกผู้ใช้งานก่อน
              ระบบจะแสดงเฉพาะอุปกรณ์ที่ผู้ใช้งานกำลังถืออยู่
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            className="rounded-md p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-600 disabled:opacity-50"
            aria-label="ปิด"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5">
            {submitError ? (
              <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                <ExclamationTriangleIcon className="mt-0.5 h-4 w-4 flex-shrink-0" />
                <span>{submitError}</span>
              </div>
            ) : null}
            <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                  วันที่แจ้ง
                </label>
                <input
                  type="text"
                  value={todayThaiDisplayDate()}
                  readOnly
                  className={`${inputClass(false)} cursor-default bg-zinc-50 text-zinc-500`}
                />
              </div>
              <div>
                <label htmlFor="repair-ticket-preview" className="mb-1.5 block text-xs font-medium text-zinc-600">
                  รหัสรายการแจ้งซ่อม
                </label>
                <input
                  id="repair-ticket-preview"
                  type="text"
                  value={formatRepairTicketCode(previewRepairId)}
                  placeholder={loadingRepairId ? 'กำลังโหลดรหัส...' : 'ระบบจะกำหนดรหัสเมื่อบันทึก'}
                  aria-busy={loadingRepairId}
                  readOnly
                  className={`${inputClass(Boolean(repairIdError))} cursor-default bg-zinc-50 text-zinc-500`}
                />
                {repairIdError && (
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-red-600">
                    <span role="status">{repairIdError}</span>
                    <button
                      type="button"
                      disabled={submitting || loadingRepairId}
                      onClick={() => setPreviewAttempt((attempt) => attempt + 1)}
                      className="underline disabled:opacity-50"
                    >
                      โหลดใหม่
                    </button>
                  </div>
                )}
              </div>
            </div>
            {/* Employee */}
            <div className="mb-4">
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-600">
                ผู้แจ้ง / ผู้ใช้งานอุปกรณ์
                <span className="text-red-600">*</span>
              </label>
              <EmployeePicker
                value={form.borrower_emp_id}
                onChange={(empId) => {
                  /*
                   * เมื่อเปลี่ยน employee
                   * ต้อง reset equipment
                   */
                  setForm({
                    ...form,
                    borrower_emp_id: empId,
                    equipment_id: '',
                  });
                  setFormErrors({
                    ...formErrors,
                    borrower_emp_id: undefined,
                    equipment_id: undefined,
                  });
                }}
                employees={employees}
                disabled={submitting}
                loading={loadingBorrowRequests}
                error={borrowError}
                hasError={Boolean(formErrors.borrower_emp_id)}
              />
              <FieldError message={formErrors.borrower_emp_id} />
            </div>
            {/* Equipment */}
            <div className="mb-4">
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-600">
                อุปกรณ์ที่ผู้ใช้งานถืออยู่
                <span className="text-red-600">*</span>
              </label>
              {!form.borrower_emp_id ? (
                <div className="rounded-lg border border-dashed border-zinc-200 bg-zinc-50/50 px-4 py-6 text-center">
                  <ArchiveBoxIcon className="mx-auto mb-2 h-6 w-6 text-zinc-300" />
                  <p className="text-xs text-zinc-400">
                    กรุณาเลือกผู้แจ้งก่อน
                  </p>
                </div>
              ) : loadingEquipment ? (
                <div className="flex h-10 items-center gap-2 rounded-lg border border-zinc-200 px-3 text-xs text-zinc-400">
                  <ArrowPathIcon className="h-3.5 w-3.5 animate-spin" />
                  กำลังโหลดรายการอุปกรณ์...
                </div>
              ) : selectedEmployeeEquipment.length === 0 ? (
                <div className="rounded-lg border border-dashed border-zinc-200 bg-zinc-50/50 px-4 py-6 text-center">
                  <ArchiveBoxIcon className="mx-auto mb-2 h-6 w-6 text-zinc-300" />
                  <p className="text-xs font-medium text-zinc-500">
                    ไม่พบอุปกรณ์ที่กำลังถืออยู่
                  </p>
                  <p className="mt-1 text-[11px] text-zinc-400">
                    พนักงานคนนี้ไม่มีรายการเบิกที่อยู่ในสถานะใช้งาน
                  </p>
                </div>
              ) : (
                <>
                  <p className="mb-2 text-[11px] text-zinc-400">
                    พบ {selectedEmployeeEquipment.length} รายการ
                  </p>
                  <EquipmentPicker
                    value={form.equipment_id}
                    onChange={(equipmentId) => {
                      setForm({
                        ...form,
                        equipment_id: equipmentId,
                      });
                      if (formErrors.equipment_id) {
                        setFormErrors({
                          ...formErrors,
                          equipment_id: undefined,
                        });
                      }
                    }}
                    disabled={submitting}
                    equipmentOptions={selectedEmployeeEquipment}
                    loadingOptions={loadingEquipment}
                    optionsError={equipmentError}
                    hasError={Boolean(formErrors.equipment_id)}
                  />
                </>
              )}
              <FieldError message={formErrors.equipment_id} />
            </div>
            {/* Issue Description */}
            <div className="mb-4">
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-600">
                อาการที่พบ
                <span className="text-red-600">*</span>
              </label>
              <textarea
                value={form.issue_description}
                onChange={(event) => {
                  setForm({
                    ...form,
                    issue_description: event.target.value,
                  });
                  if (formErrors.issue_description) {
                    setFormErrors({
                      ...formErrors,
                      issue_description: undefined,
                    });
                  }
                }}
                placeholder="อาการที่พบ"
                rows={4}
                disabled={submitting}
                className={[
                  'w-full resize-none rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-red-100',
                  formErrors.issue_description
                    ? 'border-red-400'
                    : 'border-zinc-200 focus:border-red-500',
                ].join(' ')}
              />
              <FieldError message={formErrors.issue_description} />
            </div>
            {/* Urgency */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                ความเร่งด่วน
              </label>
              <select
                value={form.urgency}
                onChange={(event) => {
                  setForm({
                    ...form,
                    urgency: event.target.value,
                  });
                }}
                disabled={submitting}
                className="h-10 w-full rounded-lg border border-zinc-200 px-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100 disabled:bg-zinc-50"
              >
                <option value="normal">ปกติ</option>
                <option value="high">เร่งด่วน</option>
                <option value="critical">วิกฤต</option>
              </select>
            </div>
          </div>
          {/* Modal Footer */}
          <div className="flex flex-shrink-0 justify-end gap-2 border-t border-zinc-100 px-6 py-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={submitting}
              className="h-9 rounded-lg border border-zinc-200 bg-white px-4 text-sm text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-60"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-red-600 px-4 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-white/50 border-t-white" />
                  กำลังบันทึก...
                </>
              ) : (
                'ส่งเรื่องแจ้งซ่อม'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
/*
 * =========================================================
 * View Dialog (mode = "view") — ทุก role เปิดดูได้
 * =========================================================
 */
function ViewRepairDialog({ request, equipment, canManageRepair, actionMode = false, onUpdateStatus, onClose }) {
  const canAct = actionMode && canManageRepair;
  const needsInspection = request.status === 'ส่งซ่อม' || (request.status === 'กำลังซ่อม' && !request.warranty_status);
  const transition = needsInspection ? {next:'กำลังซ่อม',actionLabel:'ยืนยันและเริ่มซ่อม'} : NEXT_STATUS[request.status];
  const [warranty,setWarranty] = useState(request.warranty_status || '');
  const [provider,setProvider] = useState(request.repair_provider || '');
  const [note,setNote] = useState(request.repair_note || '');
  const [busy,setBusy] = useState(false);
  const [statusError,setStatusError] = useState('');
  async function submitStatus(status) {if(busy || !canAct || !onUpdateStatus)return;setBusy(true);setStatusError('');try {const ok = await onUpdateStatus(request.id,{status,repair_note:note,...(needsInspection?{warranty_status:warranty,repair_type:warranty==='อยู่ในประกัน'?'ภายนอก':'ภายใน',repair_provider:provider}:{})});if(ok===false)setStatusError('ไม่สามารถเปลี่ยนสถานะได้ กรุณาตรวจสอบรายการเบิกหรือสถานะปัจจุบัน');}finally{setBusy(false);}}
  const meta = statusMeta(request.status);
  const readOnlyInput = `${inputClass(false)} cursor-default bg-zinc-50 text-zinc-500`;
  const employeeName = request.borrower_name || request.reported_by || request.reporter_name || request.created_by_name || '-';
  const issue = request.issue_description || request.issue || '';
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/45 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="repair-view-title" className="flex h-[90vh] max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Same header layout as the create repair form */}
        <div className="flex flex-shrink-0 items-start justify-between border-b border-zinc-100 px-6 py-5">
          <div>
            <h3 id="repair-view-title" className="text-base font-semibold text-zinc-800">{canAct ? (needsInspection ? 'เริ่มตรวจสอบ' : transition?.actionLabel || 'ดำเนินการแจ้งซ่อม') : 'รายละเอียดการแจ้งซ่อม'}</h3>
            <p className="mt-1 text-xs text-zinc-400">ข้อมูลใบแจ้งซ่อมอุปกรณ์</p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${meta.badge}`}>{meta.label}</span>
            <button type="button" onClick={onClose} className="rounded-md p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-600" aria-label="ปิด">
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
        {/* Display the selected record in the same field positions and styles as CreateRepairDialog */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5">
          <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600">วันที่แจ้ง</label>
              <input type="text" value={formatThaiDateTime(request.reported_at || request.created_at)} readOnly className={readOnlyInput} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600">รหัสรายการแจ้งซ่อม</label>
              <input type="text" value={formatRepairTicketCode(request.id)} readOnly className={readOnlyInput} />
            </div>
            {request.status === 'ส่งคืนแล้ว' && (
              <div>
                <label htmlFor="repair-returned-at" className="mb-1.5 block text-xs font-medium text-zinc-600">
                  วันที่ส่งคืน
                </label>
                <input
                  id="repair-returned-at"
                  type="text"
                  value={formatThaiDateTime(request.returned_at, '-')}
                  readOnly
                  className={readOnlyInput}
                />
              </div>
            )}
          </div>
          <div className="mb-4">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-600">ผู้แจ้ง / ผู้ใช้งานอุปกรณ์</label>
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md bg-white text-emerald-600 ring-1 ring-emerald-100"><CheckCircleIcon className="h-5 w-5" /></div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-zinc-800">{employeeName}</p>
                  <p className="mt-0.5 truncate text-xs text-zinc-500">Emp.ID: {request.emp_id || '-'}{request.department ? ` · ${request.department}` : ''}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="mb-4">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-600">อุปกรณ์ที่ผู้ใช้งานถืออยู่</label>
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md bg-white text-emerald-600 ring-1 ring-emerald-100"><CheckCircleIcon className="h-5 w-5" /></div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-zinc-800">{equipment?.product_name || equipment?.asset_name || `อุปกรณ์รหัส ${request.equipment_id}`}</p>
                  <p className="truncate text-xs text-zinc-500">{equipment?.asset_name || '-'}{equipment?.asset_tag ? ` · ${equipment.asset_tag}` : ''}</p>
                </div>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-zinc-200 pt-2.5">
                <div><p className="text-[10px] text-zinc-400">Asset No.</p><p className="mt-0.5 truncate text-xs font-medium text-zinc-600">{equipment?.asset_tag || equipment?.asset_no || '-'}</p></div>
                <div><p className="text-[10px] text-zinc-400">Serial No.</p><p className="mt-0.5 truncate text-xs font-medium text-zinc-600">{equipment?.asset_serial_no || '-'}</p></div>
              </div>
            </div>
          </div>
          <div className="mb-4">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-600">อาการที่พบ</label>
            <textarea value={issue} rows={4} readOnly className="w-full resize-none rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-500 outline-none" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600">ความเร่งด่วน</label>
            <select value={request.urgency || 'normal'} disabled className="h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-500 outline-none">
              <option value="normal">ปกติ</option><option value="high">เร่งด่วน</option><option value="critical">วิกฤต</option>
            </select>
          </div>
          {(canAct || (!needsInspection && (request.warranty_status || request.repair_type || request.repair_provider || request.repair_note))) && (
          <section className="mt-6 border-t border-zinc-200 pt-5">
            <h4 className="text-sm font-semibold text-zinc-800">การตรวจสอบประกันและการซ่อม</h4>
            <p className="mb-4 mt-1 text-xs text-zinc-400">รายละเอียดการดำเนินงานของผู้ดูแลระบบ</p>
            {statusError && (
              <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{statusError}</div>
            )}
            {canAct && transition && needsInspection ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label htmlFor="repair-warranty" className="mb-1.5 block text-xs font-medium text-zinc-600">ผลตรวจสอบประกัน <span className="text-red-600">*</span></label>
                    <select id="repair-warranty" className={`${inputClass(false)} bg-white text-zinc-800`} value={warranty} onChange={e => setWarranty(e.target.value)} disabled={busy}>
                      <option value="">เลือกผลตรวจสอบ</option>
                      <option>อยู่ในประกัน</option>
                      <option>หมดประกัน</option>
                    </select>
                  </div>
                  <div className="min-w-0">
                    <label htmlFor="repair-type" className="mb-1.5 block text-xs font-medium text-zinc-600">ประเภทการซ่อม</label>
                    <input id="repair-type" readOnly className={readOnlyInput} value={warranty ? (warranty === 'อยู่ในประกัน' ? 'ภายนอก' : 'ภายใน') : '-'} />
                  </div>
                </div>
                <div>
                  <label htmlFor="repair-provider" className="mb-1.5 block text-xs font-medium text-zinc-600">ผู้ให้บริการ</label>
                  <input id="repair-provider" className={inputClass(false)} value={provider} onChange={e => setProvider(e.target.value)} disabled={busy} placeholder="ระบุศูนย์บริการหรือหน่วยงานที่ซ่อม" />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div><label className="mb-1.5 block text-xs font-medium text-zinc-600">ผลตรวจสอบประกัน</label><input readOnly className={readOnlyInput} value={request.warranty_status || 'ยังไม่ตรวจสอบ'} /></div>
                  <div><label className="mb-1.5 block text-xs font-medium text-zinc-600">ประเภทการซ่อม</label><input readOnly className={readOnlyInput} value={request.repair_type || '-'} /></div>
                </div>
                {request.repair_provider && <div><label className="mb-1.5 block text-xs font-medium text-zinc-600">ผู้ให้บริการ</label><input readOnly className={readOnlyInput} value={request.repair_provider} /></div>}
              </div>
            )}
            {canAct && transition ? (
              <div className="mt-4 space-y-4">
                <div>
                  <label htmlFor="repair-note" className="mb-1.5 block text-xs font-medium text-zinc-600">หมายเหตุการซ่อม</label>
                  <textarea id="repair-note" rows={3} className="w-full resize-none rounded-lg border border-zinc-200 px-3 py-2.5 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100" value={note} onChange={e => setNote(e.target.value)} disabled={busy} placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับการซ่อม" />
                </div>
                {request.status === 'กำลังซ่อม' && !needsInspection && <button type="button" disabled={busy} className="h-9 rounded-lg border border-red-200 bg-white px-4 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-60" onClick={() => submitStatus('รอพิจารณาเลิกใช้งาน')}>ซ่อมไม่ได้</button>}
              </div>
            ) : request.repair_note ? (
              <div className="mt-4"><label className="mb-1.5 block text-xs font-medium text-zinc-600">หมายเหตุการซ่อม</label><textarea readOnly rows={3} className="w-full resize-none rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-500 outline-none" value={request.repair_note} /></div>
            ) : null}
          </section>
          )}
        </div>
        <div className="flex flex-shrink-0 justify-end gap-2 border-t border-zinc-100 px-6 py-4">
          <button type="button" onClick={onClose} className="h-9 rounded-lg border border-zinc-200 bg-white px-4 text-sm text-zinc-700 transition hover:bg-zinc-50">ปิด</button>
          {canAct && transition && onUpdateStatus ? (
            <button type="button" disabled={busy || (needsInspection && !warranty)} onClick={() => submitStatus(transition.next)} className="h-9 rounded-lg bg-red-600 px-4 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60">{transition.actionLabel}</button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
function RepairTicketFormDialog({ mode = 'add', ...props }) {
  if (mode === 'view' || mode === 'action') {
    return <ViewRepairDialog {...props} actionMode={mode === 'action'} />;
  }
  return <CreateRepairDialog {...props} />;
}
export default RepairTicketFormDialog;
