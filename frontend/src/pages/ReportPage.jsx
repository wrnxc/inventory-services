import React, { useCallback, useEffect, useMemo, useState } from 'react';
import ExcelJS from 'exceljs';
import { getReport } from '../api/reportClient';
import { listEquipmentTypes } from '../api/equipmentTypesClient';
import { listBorrowRequests } from '../api/borrowClient';
import { listRepairTickets } from '../api/repairClient';
import { formatThaiDateTime } from '../utils/dateFormatter';

const REPORT_TABS = [{ type: 'stock', label: 'สต็อก' }, { type: 'borrow', label: 'เบิก' }, { type: 'return', label: 'คืน' }, { type: 'repair', label: 'ซ่อม' }];
const STOCK_STATUS_OPTIONS = [{ value: 'all', label: 'ทั้งหมด (All)' }, { value: 'low', label: 'ต่ำกว่าเกณฑ์ / วิกฤต (Low)' }, { value: 'normal', label: 'ปกติ (Normal)' }];
const ALL_CATEGORIES = 'all';
const STATUS_IN_STOCK = 'ในคลัง';
const ACTIVE_BORROW_STATUSES = new Set(['กำลังเบิกอยู่', 'กำลังยืม', 'เบิกอยู่', 'ถูกเบิก', 'เบิกใช้', 'borrowed', 'borrowing', 'checked_out', 'checkedout', 'issued']);
const ACTIVE_REPAIR_STATUSES = new Set(['กำลังซ่อม', 'อยู่ระหว่างซ่อม', 'ส่งซ่อม', 'in_progress', 'in_repair', 'repairing', 'under_repair']);
function extractList(r) { return [r, r?.items, r?.data?.items, r?.data, r?.borrow_requests, r?.repair_tickets, r?.data?.borrow_requests, r?.data?.repair_tickets, r?.results, r?.data?.results, r?.types, r?.data?.types, r?.equipment_types, r?.data?.equipment_types].find(Array.isArray) || null; }
function normalizedStatus(r) { return String(r?.status ?? r?.request_status ?? r?.ticket_status ?? '').trim().toLowerCase().replace(/[\s-]+/g, '_'); }
function readTypeName(v) { if (typeof v === 'string' && v.trim()) return v.trim(); if (v && typeof v === 'object') return readTypeName(v.type_name) || readTypeName(v.name) || readTypeName(v.category_name) || readTypeName(v.label); return null; }
function buildTypeNames(...lists) { const names = new Map(); lists.forEach(list => (extractList(list) || []).forEach(e => { const id = e?.type_id ?? e?.id ?? e?.equipment_type_id ?? e?.category_id; const name = readTypeName(e?.type_name) || readTypeName(e?.name) || readTypeName(e?.category_name) || readTypeName(e?.label) || readTypeName(e?.equipment_type_name); if (id != null && name) names.set(String(id), name); })); return names; }
function normalizeAsset(raw, names) { const id = raw?.type_id ?? raw?.equipment_type_id ?? raw?.category_id ?? raw?.type?.id ?? null; return { id: raw?.id, name: raw?.asset_name ?? '-', type: readTypeName(raw?.type_name) || readTypeName(raw?.category_name) || readTypeName(raw?.equipment_type_name) || readTypeName(raw?.type) || readTypeName(raw?.category) || (id != null ? names.get(String(id)) : null) || (id != null ? `ไม่พบชื่อประเภท (ID ${id})` : 'ไม่ระบุประเภท'), status: raw?.status ?? '', minStock: raw?.min_stock != null && Number.isFinite(Number(raw.min_stock)) ? Number(raw.min_stock) : null }; }
function toInputDate(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function formatDateForInput(value) {
  if (!value) return '';
  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
}
function formatDateRangeLabel(value) {
  if (!value) return '';
  const [year, month, day] = value.split('-').map(Number);
  return `${day}/${month}/${year + 543}`;
}

function DateRangeFilterInput({ from, to, onChange }) {
  const [open, setOpen] = useState(false);
  const [selectingEnd, setSelectingEnd] = useState(false);
  const initialDate = from ? new Date(`${from}T00:00:00`) : new Date();
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  useEffect(() => {
    const dateValue = selectingEnd ? from : (from || to);
    if (dateValue) {
      const [year, month] = dateValue.split('-').map(Number);
      setViewYear(year);
      setViewMonth(month - 1);
    }
  }, [from, to, selectingEnd]);

  const monthNames = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const calendarCells = Array.from({ length: 42 }, (_, index) => {
    const day = index - firstDay + 1;
    return day >= 1 && day <= daysInMonth ? day : null;
  });

  function changeMonth(offset) {
    const next = new Date(viewYear, viewMonth + offset, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  }

  function selectDay(day) {
    const date = toInputDate(new Date(viewYear, viewMonth, day));
    if (!selectingEnd || !from) {
      onChange({ from: date, to: '' });
      setSelectingEnd(true);
      return;
    }
    if (date < from) return;
    onChange({ from, to: date });
    setSelectingEnd(false);
    setOpen(false);
  }

  const today = toInputDate(new Date());
  const selectedStart = from ? new Date(`${from}T00:00:00`) : null;
  const selectedEnd = to ? new Date(`${to}T00:00:00`) : null;
  const rangeComplete = Boolean(from && to);
  const label = rangeComplete
    ? `${formatDateRangeLabel(from)} - ${formatDateRangeLabel(to)}`
    : from
      ? `${formatDateRangeLabel(from)} - เลือกวันสิ้นสุด`
      : 'เลือกช่วงวันที่';

  return (
    <div className="relative w-full">
      <div className="flex h-9 w-full items-center rounded-lg border border-zinc-200 bg-white focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-100">
        <input
          type="text"
          value={label}
          readOnly
          placeholder="เลือกช่วงวันที่"
          aria-label="ช่วงวันที่เริ่มต้นถึงวันที่สิ้นสุด"
          className="h-full min-w-0 flex-1 rounded-l-lg bg-transparent px-3 text-sm text-zinc-700 outline-none"
        />
        <button
          type="button"
          onClick={() => {
            if (!open) setSelectingEnd(Boolean(from && !to));
            setOpen(current => !current);
          }}
          aria-label="เปิดปฏิทินเลือกช่วงวันที่"
          aria-expanded={open}
          className="flex h-full w-10 items-center justify-center rounded-r-lg text-zinc-500 hover:bg-zinc-50 hover:text-red-600"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
        </button>
      </div>

      {open && (
        <div className="absolute left-0 top-11 z-50 w-[290px] rounded-xl border border-zinc-200 bg-white p-3 shadow-xl">
          <div className="mb-2 text-center text-xs text-zinc-500">
            {selectingEnd && from ? 'เลือกวันที่สิ้นสุด (ต้องไม่ก่อนวันเริ่มต้น)' : 'เลือกวันที่เริ่มต้น'}
          </div>
          <div className="mb-3 flex items-center justify-between">
            <button type="button" onClick={() => changeMonth(-1)} aria-label="เดือนก่อนหน้า" className="rounded-lg px-3 py-1.5 text-lg text-zinc-600 hover:bg-zinc-100">‹</button>
            <div className="text-sm font-semibold text-zinc-800">{monthNames[viewMonth]} {viewYear + 543}</div>
            <button type="button" onClick={() => changeMonth(1)} aria-label="เดือนถัดไป" className="rounded-lg px-3 py-1.5 text-lg text-zinc-600 hover:bg-zinc-100">›</button>
          </div>
          <div className="mb-1 grid grid-cols-7 text-center text-xs font-medium text-zinc-500">
            {['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map(day => <div key={day} className="py-2">{day}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-y-1 text-center">
            {calendarCells.map((day, index) => {
              if (!day) return <span key={index} className="h-8" />;
              const date = toInputDate(new Date(viewYear, viewMonth, day));
              const disabled = selectingEnd && from && date < from;
              const inRange = from && to && date >= from && date <= to;
              const isStart = date === from;
              const isEnd = date === to;
              const isToday = date === today;
              const isOnlyDay = isStart && isEnd;
              const rangeBandClass = inRange
                ? `absolute inset-y-0 bg-red-100 ${isOnlyDay ? 'left-1/2 right-1/2' : isStart ? 'left-1/2 right-0' : isEnd ? 'left-0 right-1/2' : 'inset-x-0'}`
                : '';
              return (
                <div key={index} className="relative flex h-8 items-center justify-center">
                  {inRange && <span aria-hidden="true" className={rangeBandClass} />}
                  <button
                    type="button"
                    disabled={Boolean(disabled)}
                    onClick={() => selectDay(day)}
                    className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-xs transition ${
                      isStart || isEnd ? 'bg-red-600 font-semibold text-white'
                        : inRange ? 'bg-transparent text-red-700'
                        : disabled ? 'cursor-not-allowed text-zinc-300'
                        : isToday ? 'border border-red-300 text-red-600'
                        : 'text-zinc-700 hover:bg-red-50 hover:text-red-700'
                    }`}
                  >
                    {day}
                  </button>
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-zinc-100 pt-2">
            <button type="button" onClick={() => { onChange({ from: '', to: '' }); setSelectingEnd(false); }} className="text-xs text-zinc-500 hover:text-red-600">ล้างช่วงวันที่</button>
            <button type="button" onClick={() => { onChange({ from: today, to: today }); setSelectingEnd(false); setOpen(false); }} className="text-xs font-medium text-red-600 hover:text-red-700">วันนี้</button>
            {rangeComplete && <button type="button" onClick={() => setOpen(false)} className="text-xs text-zinc-600 hover:text-zinc-900">เสร็จสิ้น</button>}
          </div>
        </div>
      )}
    </div>
  );
}
function defaultFilters() { const now = new Date(); return { from: toInputDate(new Date(now.getFullYear(), now.getMonth(), 1)), to: toInputDate(now), category: ALL_CATEGORIES, stockStatus: 'all' }; }
const CARD_CLASS = 'rounded-xl border border-zinc-200 bg-white shadow-sm';
const OUTLINE_BTN = 'inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 text-sm text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50';
const FIELD_CLASS = 'h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-700 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100';
function FilterField({ label, children }) { return <label className="flex min-w-[160px] flex-1 flex-col gap-2 text-xs font-medium text-zinc-500">{label}{children}</label>; }
const TILE_TONES = { sky: ['border-sky-200 bg-sky-50/60', 'text-sky-700', 'text-sky-800'], emerald: ['border-emerald-200 bg-emerald-50/60', 'text-emerald-700', 'text-emerald-800'], red: ['border-red-200 bg-red-50/60', 'text-red-700', 'text-red-700'], amber: ['border-amber-200 bg-amber-50/60', 'text-amber-700', 'text-amber-800'] };
function StatTile({ tone = 'sky', label, value, children }) { const t = TILE_TONES[tone]; return <div className={`rounded-xl border p-4 ${t[0]}`}><p className={`text-[13px] font-medium ${t[1]}`}>{label}</p><p className={`mt-3 text-3xl font-bold ${t[2]}`}>{value}</p><div className="mt-3 text-xs text-zinc-500">{children}</div></div>; }
function ReportTable({ headers, rows, loading }) { if (loading) return <div className="py-14 text-center text-sm text-zinc-500">กำลังโหลดรายงาน...</div>; if (!rows.length) return <div className="py-12 text-center text-sm text-zinc-400">ไม่พบข้อมูลในช่วงเวลาที่เลือก</div>; return <div className="overflow-x-auto"><table className="w-full min-w-[520px] border-collapse text-left"><thead><tr className="border-b border-zinc-200 bg-zinc-50">{headers.map(h => <th key={h} className="px-5 py-3 text-[12px] font-medium text-zinc-500">{h}</th>)}</tr></thead><tbody className="divide-y divide-zinc-100">{rows.map((r, i) => <tr key={i} className="hover:bg-zinc-50/60">{r.map((v, j) => <td key={j} className={`px-5 py-3 text-[13px] ${v === 'ต่ำกว่ากำหนด' ? 'font-medium text-red-600' : 'text-zinc-700'}`}>{String(v ?? '-')}</td>)}</tr>)}</tbody></table></div>; }
function stockLabel(r) { return r.minStock == null ? 'ไม่ระบุเกณฑ์' : r.isLow ? 'ต่ำกว่าเกณฑ์' : 'ปกติ'; }
function formatDate(v) {
  if (!v) return '-';
  const [year, month, day] = v.split('-');
  return `${day}/${month}/${year}`;
}
// แสดงวันที่ + เวลาแบบ DD/MM/YYYY HH:mm (ค.ศ. เหมือนช่องกรองวันที่) ตามเวลาไทย
function formatDateTime(v) {
  return formatThaiDateTime(v);
}
const PRIORITY_LABELS = { critical: 'วิกฤต', high: 'สูง', normal: 'ปกติ', low: 'ต่ำ' };
function priorityLabel(v) { return PRIORITY_LABELS[String(v ?? '').trim().toLowerCase()] ?? (v || '-'); }
// รายงานเบิก / คืน / ซ่อม: หัวตาราง ความกว้างคอลัมน์ (Excel) และวิธีแปลงข้อมูลแต่ละแถว
// leftCols = คอลัมน์ที่จัดชิดซ้าย (นับจาก 1)
const ACTIVITY_REPORTS = {
  borrow: {
    title: 'รายงานการเบิกอุปกรณ์', sheet: 'รายงานเบิก', file: 'Borrow', detailTitle: 'รายการเบิกอุปกรณ์',
    headers: ['ลำดับ', 'อุปกรณ์', 'ผู้เบิก', 'วันที่เบิก', 'สถานะ'], widths: [10, 26, 26, 24, 20], leftCols: [2, 3], landscape: false,
    row: (r, i, equip) => [i + 1, equip(r.equipment_id), r.borrower_name || '-', formatDateTime(r.requested_at), r.status || '-'],
  },
  return: {
    title: 'รายงานการคืนอุปกรณ์', sheet: 'รายงานคืน', file: 'Return', detailTitle: 'รายการคืนอุปกรณ์',
    headers: ['ลำดับ', 'อุปกรณ์', 'ผู้คืน', 'วันที่คืน', 'สถานะ'], widths: [10, 26, 26, 24, 20], leftCols: [2, 3], landscape: false,
    row: (r, i, equip) => [i + 1, equip(r.equipment_id), r.borrower_name || '-', formatDateTime(r.returned_at), r.status || '-'],
  },
  repair: {
    title: 'รายงานการแจ้งซ่อมอุปกรณ์', sheet: 'รายงานซ่อม', file: 'Repair', detailTitle: 'รายการแจ้งซ่อมอุปกรณ์',
    headers: ['ลำดับ', 'อุปกรณ์', 'อาการ / ปัญหา', 'ความสำคัญ', 'ผู้แจ้ง', 'วันที่แจ้ง', 'อัปเดตล่าสุด', 'สถานะ'], widths: [10, 24, 40, 16, 14, 22, 22, 20], leftCols: [2, 3], landscape: true,
    row: (r, i, equip) => [i + 1, equip(r.equipment_id), r.issue || '-', priorityLabel(r.remark), r.reporter_id != null ? `ID ${r.reporter_id}` : '-', formatDateTime(r.created_at), formatDateTime(r.updated_at), r.status || '-'],
  },
};
function escapeHtml(v) { return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function downloadBlob(blob, name) { const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
function ReportPage({ user, initialState = 'loading', onCreatePurchaseRequest, equipmentTypes = [] }) {
  const canViewReports = user?.role === 'admin' || user?.role === 'system_admin';
  const [status, setStatus] = useState(initialState), [type, setType] = useState('stock');
  const [filters, setFilters] = useState(defaultFilters), [applied, setApplied] = useState(defaultFilters);
  const [report, setReport] = useState({ items: [] }), [fetchedEquipmentTypes, setFetchedEquipmentTypes] = useState([]), [lastUpdated, setLastUpdated] = useState(null);
  const [assetNames, setAssetNames] = useState(() => new Map());
  const [activityCounts, setActivityCounts] = useState({ borrowed: null, inRepair: null, loading: true, error: null });
  const loadReport = useCallback(async () => { try { setStatus('loading'); const data = await getReport(type === 'stock' ? { type } : { type, from: applied.from, to: applied.to }); setReport(data || { items: [] }); setLastUpdated(data?.generated_at ? new Date(data.generated_at) : new Date()); setStatus('success'); } catch (e) { console.error(e); setStatus('error'); } }, [type, applied.from, applied.to]);
  useEffect(() => { if (canViewReports && initialState !== 'error') loadReport(); }, [canViewReports, initialState, loadReport]);
  useEffect(() => { if (!canViewReports || type !== 'stock') return; let cancelled = false; listEquipmentTypes().then(d => { if (!cancelled && d) setFetchedEquipmentTypes(d); }).catch(console.error); return () => { cancelled = true; }; }, [canViewReports, type]);
  // แท็บ เบิก/คืน/ซ่อม ส่งมาแค่ equipment_id จึงโหลดรายการอุปกรณ์ (รายงานสต็อก) มาแปลงเป็น asset_name
  useEffect(() => {
    if (!canViewReports || type === 'stock') return undefined;
    let cancelled = false;
    getReport({ type: 'stock' }).then(d => {
      if (cancelled) return;
      const map = new Map();
      (Array.isArray(d?.items) ? d.items : []).forEach(a => { if (a?.id != null && a?.asset_name) map.set(String(a.id), a.asset_name); });
      setAssetNames(map);
    }).catch(console.error);
    return () => { cancelled = true; };
  }, [canViewReports, type]);
  const loadActivityCounts = useCallback(async () => { setActivityCounts(p => ({ ...p, loading: true, error: null })); const [b, r] = await Promise.allSettled([listBorrowRequests(), listRepairTickets()]); const bl = b.status === 'fulfilled' ? extractList(b.value) : null, rl = r.status === 'fulfilled' ? extractList(r.value) : null; setActivityCounts({ borrowed: bl ? bl.filter(i => ACTIVE_BORROW_STATUSES.has(normalizedStatus(i))).length : null, inRepair: rl ? rl.filter(i => ACTIVE_REPAIR_STATUSES.has(normalizedStatus(i))).length : null, loading: false, error: !bl || !rl ? 'โหลดรายการเบิกหรือรายการซ่อมไม่สำเร็จ' : null }); }, []);
  useEffect(() => { if (canViewReports && type === 'stock') loadActivityCounts(); }, [canViewReports, type, loadActivityCounts]);
  // กันข้อมูลของแท็บเก่าค้างมาแสดงตอนสลับแท็บ
  const rawItems = report?.type && report.type !== type ? [] : (Array.isArray(report?.items) ? report.items : []);
  const typeNames = useMemo(() => buildTypeNames(equipmentTypes, fetchedEquipmentTypes, report?.types, report?.categories, report?.equipment_types, report?.summary?.types), [equipmentTypes, fetchedEquipmentTypes, report]);
  const assets = useMemo(() => rawItems.map(i => normalizeAsset(i, typeNames)), [rawItems, typeNames]);
  const typeRows = useMemo(() => { const map = new Map(); assets.forEach(a => { const r = map.get(a.type) || { type: a.type, total: 0, available: 0, minStock: null, isLow: false }; r.total++; if (a.status === STATUS_IN_STOCK) r.available++; if (a.minStock != null) r.minStock = Math.max(r.minStock ?? 0, a.minStock); map.set(a.type, r); }); return Array.from(map.values()).map(r => ({ ...r, isLow: r.minStock != null && r.available < r.minStock })); }, [assets]);
  const typeSummary = typeRows.filter(r => (applied.category === ALL_CATEGORIES || r.type === applied.category) && (applied.stockStatus !== 'low' || r.isLow) && (applied.stockStatus !== 'normal' || !r.isLow));
  const stats = { total: assets.length, available: assets.filter(a => a.status === STATUS_IN_STOCK).length, lowCount: typeRows.filter(r => r.isLow).length }; stats.rate = stats.total ? stats.available / stats.total * 100 : 0;
  function handleApply() { if (!filters.from || !filters.to || filters.from > filters.to) { alert('กรุณาเลือกวันที่เริ่มต้นและวันที่สิ้นสุดให้ครบถ้วน'); return; } setApplied({ ...filters }); }
  function handleReset() { const next = defaultFilters(); setFilters(next); setApplied(next); }
  function showLowStock() { setFilters(p => ({ ...p, stockStatus: 'low' })); setApplied(p => ({ ...p, stockStatus: 'low' })); }
  function handleOrder() { onCreatePurchaseRequest?.(typeRows.filter(r => r.isLow)); }
  function equipmentLabel(id) { return id == null ? '-' : (assetNames.get(String(id)) ?? `ID ${id}`); }

  // ข้อมูลสำหรับตาราง / Excel / PDF ของทุกแท็บ ใช้ชุดเดียวกันตามตัวกรองที่กดใช้งานแล้ว
  function getReportData() {
    const generatedAt = formatThaiDateTime(new Date());
    const createdBy = user?.name ?? user?.username ?? '-';

    if (type === 'stock') {
      const total = typeSummary.reduce((s, r) => s + r.total, 0), available = typeSummary.reduce((s, r) => s + r.available, 0);
      return {
        title: 'รายงานสรุปสต็อกอุปกรณ์', sheet: 'รายงานสต็อก', file: 'Stock', detailTitle: 'รายละเอียดสต็อกแยกตามประเภทอุปกรณ์',
        widths: [10, 32, 23, 23, 24, 24], leftCols: [2], landscape: false,
        headers: ['ลำดับ', 'ประเภทอุปกรณ์', 'ทั้งหมด (เครื่อง)', 'คงเหลือ (เครื่อง)', 'เกณฑ์ขั้นต่ำ (เครื่อง)', 'สถานะสต็อก'],
        rows: typeSummary.map((r, i) => [i + 1, r.type, r.total, r.available, r.minStock ?? '-', stockLabel(r)]),
        totalRow: ['', 'รวมทั้งหมด', total, available, '-', '-'],
        meta: [['ข้อมูลสต็อก', 'อุปกรณ์ทั้งหมดในระบบ (สถานะปัจจุบัน)'], ['ประเภทอุปกรณ์', applied.category === ALL_CATEGORIES ? 'ทั้งหมด' : applied.category], ['สถานะสต็อก', STOCK_STATUS_OPTIONS.find(o => o.value === applied.stockStatus)?.label ?? 'ทั้งหมด'], ['วันที่ออกรายงาน', generatedAt], ['จัดทำโดย', createdBy]],
        summary: [['อุปกรณ์ทั้งหมด (เครื่อง)', total], ['คงเหลือพร้อมใช้งาน (เครื่อง)', available], ['ต่ำกว่าเกณฑ์ (ประเภท)', typeSummary.filter(r => r.isLow).length], ['อัตราความพร้อมใช้งาน (%)', total ? Number((available / total * 100).toFixed(1)) : 0]],
      };
    }

    const cfg = ACTIVITY_REPORTS[type];
    const rows = rawItems.map((r, i) => cfg.row(r, i, equipmentLabel));
    const statusCounts = new Map();
    rawItems.forEach(r => { const s = r?.status || 'ไม่ระบุสถานะ'; statusCounts.set(s, (statusCounts.get(s) || 0) + 1); });
    return {
      ...cfg, rows, totalRow: null,
      meta: [['ประเภทรายงาน', cfg.title], ['ช่วงวันที่', `${formatDate(applied.from)} - ${formatDate(applied.to)}`], ['วันที่ออกรายงาน', generatedAt], ['จัดทำโดย', createdBy]],
      summary: [['จำนวนรายการทั้งหมด', rows.length], ...Array.from(statusCounts, ([s, c]) => [`สถานะ: ${s}`, c])],
    };
  }

  async function handleExportExcel() {
    try {
      const d = getReportData();
      const last = String.fromCharCode(64 + d.headers.length);
      const wb = new ExcelJS.Workbook();
      wb.creator = 'EasyBuy';
      const s = wb.addWorksheet(d.sheet);
      s.columns = d.widths.map(width => ({ width }));

      s.mergeCells(`A1:${last}1`);
      s.getCell('A1').value = 'EasyBuy';
      s.getCell('A1').font = { name: 'Tahoma', size: 22, bold: true, color: { argb: 'FFB91C1C' } };
      s.mergeCells(`A2:${last}2`);
      s.getCell('A2').value = `${d.title} แผนกเซอร์วิส`;
      s.getCell('A2').font = { name: 'Tahoma', size: 16, bold: true };
      [1, 2].forEach(n => {
        s.getRow(n).height = 32;
        s.getCell(`A${n}`).alignment = { horizontal: 'center', vertical: 'middle' };
      });
      s.addRow([]);

      [...d.meta, ...d.summary].forEach(([k, v]) => {
        const r = s.addRow([k, null, v]);
        s.mergeCells(`A${r.number}:B${r.number}`);
        s.mergeCells(`C${r.number}:${last}${r.number}`);
        r.height = 24;
        r.font = { name: 'Tahoma', size: 11 };
        r.getCell(3).alignment = { horizontal: 'left', vertical: 'middle' };
      });
      s.addRow([]);

      const h = s.addRow(d.headers);
      h.height = 34;
      h.eachCell(c => {
        c.font = { name: 'Tahoma', bold: true, color: { argb: 'FFFFFFFF' } };
        c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFB91C1C' } };
        c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      });

      const bodyRows = d.totalRow ? [...d.rows, d.totalRow] : d.rows;
      bodyRows.forEach(values => {
        const r = s.addRow(values);
        r.height = 28;
        r.eachCell({ includeEmpty: true }, (c, j) => {
          const isLow = values[j - 1] === 'ต่ำกว่าเกณฑ์';
          c.font = { name: 'Tahoma', size: 11, bold: values[1] === 'รวมทั้งหมด' || isLow, color: { argb: isLow ? 'FFB91C1C' : 'FF27272A' } };
          c.alignment = { horizontal: d.leftCols.includes(j) ? 'left' : 'center', vertical: 'middle', wrapText: true };
          c.border = Object.fromEntries(['top', 'bottom', 'left', 'right'].map(k => [k, { style: 'thin', color: { argb: 'FFD4D4D4' } }]));
        });
      });

      s.pageSetup = { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: `${h.number}:${h.number}` };
      downloadBlob(new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `EasyBuy-${d.file}-Report-${applied.to}.xlsx`);
    } catch (e) { console.error(e); alert('ไม่สามารถส่งออก Excel ได้'); }
  }

  function handleExportPdf() {
    const d = getReportData();
    const w = window.open('', '_blank', 'width=900,height=1000');
    if (!w) { alert('กรุณาอนุญาตหน้าต่าง Pop-up'); return; }
    const e = escapeHtml;
    const leftCss = d.leftCols.map(c => `td:nth-child(${c})`).join(',');
    const totalHtml = d.totalRow ? `<tr class="total">${d.totalRow.map(v => `<td>${e(v)}</td>`).join('')}</tr>` : '';
    w.document.write(`<!doctype html><html lang="th"><head><meta charset="utf-8"><title>EasyBuy - ${e(d.title)}</title><style>@page{size:A4 ${d.landscape ? 'landscape' : 'portrait'};margin:15mm}*{box-sizing:border-box}body{font:12px Tahoma,Arial,sans-serif;color:#27272a;margin:0;print-color-adjust:exact;-webkit-print-color-adjust:exact}header{text-align:center;border-bottom:3px solid #b91c1c;padding-bottom:12px;margin-bottom:18px}h1{color:#b91c1c;font-size:28px;margin:0}h2{font-size:18px}h3{font-size:14px;margin-top:22px}.meta{line-height:1.9}.summary{display:grid;grid-template-columns:1fr 1fr;gap:10px}.tile{border:1px solid #ddd;border-radius:6px;padding:12px;break-inside:avoid}.tile strong{display:block;font-size:23px;margin-top:8px}table{width:100%;border-collapse:collapse;font-size:11px}thead{display:table-header-group}th,td{border:1px solid #ccc;padding:9px 5px;text-align:center;overflow-wrap:anywhere}th{background:#b91c1c;color:white}${leftCss}{text-align:left}tr{break-inside:avoid}.low{color:#b91c1c;font-weight:bold}.total{background:#f4f4f5;font-weight:bold}footer{margin-top:24px;border-top:1px solid #ddd;padding-top:12px;break-inside:avoid}@media screen{body{max-width:${d.landscape ? '297mm' : '210mm'};margin:20px auto;padding:15mm}}</style></head><body><header><h1>EasyBuy</h1><h2>${e(d.title)}</h2>แผนกเซอร์วิส</header><div class="meta">${d.meta.map(([k, v]) => `<div><b>${e(k)}:</b> ${e(v)}</div>`).join('')}</div><h3>1. สรุปภาพรวม</h3><div class="summary">${d.summary.map(([k, v]) => `<div class="tile">${e(k)}<strong>${e(v)}</strong></div>`).join('')}</div><h3>2. ${e(d.detailTitle)}</h3><table><thead><tr>${d.headers.map(h => `<th>${e(h)}</th>`).join('')}</tr></thead><tbody>${d.rows.map(r => `<tr>${r.map(v => `<td class="${v === 'ต่ำกว่าเกณฑ์' ? 'low' : ''}">${e(v)}</td>`).join('')}</tr>`).join('')}${totalHtml}</tbody></table><footer>เอกสารจากระบบจัดการสต็อกอุปกรณ์ สำหรับแผนกเซอร์วิสของบริษัท EasyBuy</footer></body></html>`);
    w.document.close();
    (w.document.fonts?.ready ?? Promise.resolve()).then(() => { w.focus(); w.print(); });
  }

  if (!canViewReports) return <div className="p-4 sm:p-6"><div className={`${CARD_CLASS} p-8 text-sm text-zinc-500`}>หน้านี้สำหรับ Admin และ System Admin</div></div>;
  const isStock = type === 'stock', loading = status === 'loading';
  const activityData = isStock ? null : getReportData();
  const exportCount = isStock ? typeSummary.length : activityData.rows.length;
  const disabled = status !== 'success' || !exportCount;
  const updatedTime = lastUpdated ? new Intl.DateTimeFormat('th-TH', { timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit', hour12: false }).format(lastUpdated) : '';
  return <div className="p-4 sm:p-6"><main><section className={`${CARD_CLASS} p-4 sm:p-5`}>
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-sm font-semibold text-zinc-800">{isStock ? 'รายงาน' : `รายงาน${REPORT_TABS.find(t => t.type === type)?.label || ''}`}</h2></div><div className="flex flex-wrap items-center gap-2"><button type="button" onClick={handleExportExcel} disabled={disabled} className={OUTLINE_BTN}>ส่งออก Excel</button><button type="button" onClick={handleExportPdf} disabled={disabled} className={OUTLINE_BTN}>ส่งออก PDF</button></div></div>
    <div className="mt-4 flex gap-1 overflow-x-auto border-b border-zinc-200">{REPORT_TABS.map(t => <button key={t.type} type="button" onClick={() => { if (t.type !== type) { setStatus('loading'); setReport({ items: [] }); setType(t.type); } }} className={`-mb-px flex flex-shrink-0 items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-[13px] transition-colors ${t.type === type ? 'border-red-600 font-medium text-zinc-800' : 'border-transparent text-zinc-500 hover:text-zinc-700'}`}>{t.label}</button>)}</div>
    <div className="mt-4 flex w-full flex-wrap items-end gap-4"><FilterField label="ช่วงวันที่"><DateRangeFilterInput from={filters.from} to={filters.to} onChange={({ from, to }) => setFilters(p => ({ ...p, from, to }))} /></FilterField>{isStock && <><FilterField label="ประเภทอุปกรณ์"><select value={filters.category} onChange={e => setFilters({ ...filters, category: e.target.value })} className={FIELD_CLASS}><option value={ALL_CATEGORIES}>ทั้งหมด (All Categories)</option>{typeRows.map(r => <option key={r.type} value={r.type}>{r.type}</option>)}</select></FilterField><FilterField label="สถานะความพร้อมสต็อก"><select value={filters.stockStatus} onChange={e => setFilters({ ...filters, stockStatus: e.target.value })} className={FIELD_CLASS}>{STOCK_STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select></FilterField></>}<div className="flex items-center gap-2"><button type="button" onClick={handleApply} className="h-9 rounded-lg bg-red-600 px-4 text-sm font-medium text-white hover:bg-red-700">ดูรายงาน</button><button type="button" onClick={handleReset} className={OUTLINE_BTN}>ล้างค่า</button></div></div>
    {status === 'error' ? <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4"><p className="text-sm font-medium text-red-700">ไม่สามารถโหลดรายงานได้</p><button type="button" onClick={loadReport} className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm text-white">ลองใหม่</button></div> : <>{isStock && <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatTile tone="sky" label="อุปกรณ์ทั้งหมดในระบบ" value={stats.total}>{report?.summary?.new_this_month != null ? `+${report.summary.new_this_month} รายการ เพิ่มเข้าคลังเดือนนี้` : 'ข้อมูลอุปกรณ์ทั้งหมดในระบบ'}</StatTile><StatTile tone="emerald" label="คงเหลือพร้อมใช้งาน" value={stats.available}><span className="mr-1.5 rounded bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">{stats.rate.toFixed(1)}%</span>อัตราความพร้อมใช้งาน</StatTile><StatTile tone="red" label="สต็อกต่ำกว่าเกณฑ์" value={stats.lowCount}><button type="button" onClick={showLowStock} className="font-medium text-red-600 hover:underline">ดูรายการ →</button></StatTile><StatTile tone="amber" label="ถูกเบิกใช้ / ส่งซ่อม" value={activityCounts.loading ? '...' : activityCounts.borrowed == null || activityCounts.inRepair == null ? '—' : activityCounts.borrowed + activityCounts.inRepair}><p>เบิกใช้ {activityCounts.borrowed ?? '—'} | ส่งซ่อม {activityCounts.inRepair ?? '—'} รายการ</p>{activityCounts.error && <p className="mt-1 text-red-600">โหลดข้อมูลบางส่วนไม่สำเร็จ <button type="button" onClick={loadActivityCounts} className="underline">ลองใหม่</button></p>}</StatTile></div>}{isStock && !loading && stats.lowCount > 0 && <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-2.5 text-xs text-red-700"><p><b>ข้อแนะนำ:</b> พบอุปกรณ์ต่ำกว่าเกณฑ์ความปลอดภัย {stats.lowCount} ประเภท แนะนำให้เปิดใบขอจัดซื้อล่วงหน้า</p><button type="button" onClick={handleOrder} className="font-semibold text-red-600 hover:underline">สร้างใบขอซื้อทันที →</button></div>}<div className="mt-4 overflow-hidden rounded-xl border border-zinc-200">{isStock ? <ReportTable headers={['ประเภท', 'ทั้งหมด', 'คงเหลือ', 'ต่ำกว่ากำหนด']} rows={typeSummary.map(r => [r.type, r.total, r.available, r.isLow ? 'ต่ำกว่ากำหนด' : '-'])} loading={loading} /> : <ReportTable headers={activityData.headers} rows={activityData.rows} loading={loading} />}</div></>}
  </section></main></div>;
}
export default ReportPage; 