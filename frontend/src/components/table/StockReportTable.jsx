import React from 'react';
import {
  ClipboardDocumentListIcon,
  ClockIcon,
  CubeIcon,
  ExclamationCircleIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';

/*
 * =========================================================
 * Helpers (ใช้ร่วมกับ ReportPage)
 * =========================================================
 */

function toNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/*
 * แปลงข้อมูลจาก API ให้เป็นรูปแบบเดียวกัน
 *
 * ถ้า field ใน backend ชื่อไม่ตรง ให้แก้ที่ฟังก์ชันนี้ที่เดียว
 */
export function normalizeStockItem(raw, index = 0) {
  return {
    id: raw.id ?? raw.item_id ?? index,
    name:
      raw.name ??
      raw.item_name ??
      raw.product_name ??
      raw.category_name ??
      '-',
    description: raw.description ?? raw.detail ?? '',
    type: raw.type ?? raw.category ?? raw.equipment_type ?? '',
    total: toNumber(
      raw.total ?? raw.total_qty ?? raw.quantity,
    ),
    available: toNumber(
      raw.available ??
      raw.available_qty ??
      raw.in_stock ??
      raw.remaining,
    ),
    minStock: toNumber(
      raw.min_stock ?? raw.min_qty ?? raw.reorder_level,
    ),
    borrowed: toNumber(raw.borrowed ?? raw.borrowed_qty),
    inRepair: toNumber(raw.in_repair ?? raw.repair_qty),
    unit: raw.unit ?? 'เครื่อง',
  };
}

/*
 * ระดับสต็อก
 *
 * normal   — เท่ากับหรือสูงกว่าเกณฑ์ขั้นต่ำ
 * warning  — ต่ำกว่าเกณฑ์ แต่ยังเกิน 75% ของเกณฑ์ (ใกล้หมด)
 * critical — ต่ำกว่าเกณฑ์มาก หรือหมดสต็อก
 */
export function getStockLevel(item) {
  if (item.total > 0 && item.available <= 0) {
    return 'critical';
  }
  if (item.minStock > 0 && item.available < item.minStock) {
    return item.available / item.minStock <= 0.75
      ? 'critical'
      : 'warning';
  }
  return 'normal';
}

const LEVEL_STYLE = {
  normal: {
    row: 'bg-white hover:bg-zinc-50/60',
    iconBox: 'bg-indigo-50 text-indigo-500',
    bar: 'bg-emerald-500',
    pct: 'text-zinc-400',
    count: 'text-zinc-700',
    status:
      'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200',
    statusLabel: 'ปกติ',
    tag: null,
  },
  warning: {
    row: 'bg-amber-50/50 hover:bg-amber-50',
    iconBox: 'bg-amber-100 text-amber-600',
    bar: 'bg-amber-500',
    pct: 'text-amber-600',
    count: 'text-amber-600',
    status:
      'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-300',
    statusLabel: 'ต่ำกว่าเกณฑ์',
    tag: {
      label: 'ใกล้หมด',
      className: 'bg-amber-500 text-white',
    },
  },
  critical: {
    row: 'bg-red-50/60 hover:bg-red-50',
    iconBox: 'bg-red-100 text-red-500',
    bar: 'bg-red-500',
    pct: 'text-red-600',
    count: 'text-red-600',
    status:
      'bg-red-50 text-red-700 ring-1 ring-inset ring-red-300',
    statusLabel: 'ต่ำกว่าเกณฑ์',
    tag: {
      label: 'ต่ำกว่าเกณฑ์',
      className: 'bg-red-600 text-white',
    },
  },
};

function ListSkeleton() {
  return (
    <div className="space-y-2 p-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="flex animate-pulse items-center gap-3 rounded-lg border border-zinc-100 px-3.5 py-4"
        >
          <div className="h-9 w-9 flex-shrink-0 rounded-lg bg-zinc-100" />
          <div className="flex-1 space-y-1.5">
            <div className="h-3 w-40 rounded bg-zinc-100" />
            <div className="h-2.5 w-56 rounded bg-zinc-100" />
          </div>
          <div className="h-6 w-20 rounded-full bg-zinc-100" />
        </div>
      ))}
    </div>
  );
}

const HEAD_CELL =
  'whitespace-nowrap px-4 py-3 text-[11.5px] font-semibold text-zinc-600';

/*
 * =========================================================
 * Stock Report Table
 * =========================================================
 */
function StockReportTable({
  items,
  loading,
  onView,
  onHistory,
  onOrder,
}) {
  if (loading) {
    return <ListSkeleton />;
  }

  if (items.length === 0) {
    return (
      <div className="py-12 text-center">
        <ClipboardDocumentListIcon className="mx-auto mb-2.5 h-8 w-8 text-zinc-300" />
        <p className="text-[13.5px] font-medium text-zinc-700">
          ไม่พบรายการสต็อก
        </p>
        <span className="text-xs text-zinc-400">
          ลองเปลี่ยนช่วงวันที่หรือตัวกรอง
        </span>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[860px] border-collapse text-left">
        <thead>
          <tr className="border-y border-zinc-200 bg-zinc-50">
            <th className={HEAD_CELL}>
              หมวดหมู่ / รายการอุปกรณ์
            </th>
            <th className={`${HEAD_CELL} text-center`}>
              ประเภท
            </th>
            <th className={`${HEAD_CELL} text-center`}>
              จำนวน
              <br />
              ทั้งหมด
            </th>
            <th className={`${HEAD_CELL} text-center`}>
              คงเหลือ
              <br />
              ในคลัง
            </th>
            <th className={`${HEAD_CELL} text-center`}>
              ระดับสต็อก
            </th>
            <th className={`${HEAD_CELL} text-center`}>
              เกณฑ์ขั้นต่ำ
              <br />
              (MIN)
            </th>
            <th className={`${HEAD_CELL} text-center`}>
              สถานะความ
              <br />
              พร้อม
            </th>
            <th className={`${HEAD_CELL} text-center`}>
              การจัดการ
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-zinc-100">
          {items.map((item) => {
            const level = getStockLevel(item);
            const style = LEVEL_STYLE[level];
            const isLow = level !== 'normal';
            const pct =
              item.total > 0
                ? Math.min(
                  100,
                  (item.available / item.total) * 100,
                )
                : 0;

            return (
              <tr
                key={item.id}
                className={`transition-colors ${style.row}`}
              >
                {/* ชื่อรายการ */}
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg ${style.iconBox}`}
                    >
                      <CubeIcon className="h-[18px] w-[18px]" />
                    </div>
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px] font-semibold text-zinc-900">
                        {item.name}
                        {style.tag ? (
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-semibold leading-tight ${style.tag.className}`}
                          >
                            {style.tag.label}
                          </span>
                        ) : null}
                      </p>
                      {item.description ? (
                        <p className="mt-0.5 max-w-[240px] text-[11px] leading-snug text-zinc-400">
                          {item.description}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </td>

                {/* ประเภท */}
                <td className="px-4 py-3.5 text-center">
                  {item.type ? (
                    <span className="inline-block rounded bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-600 ring-1 ring-inset ring-zinc-200">
                      {item.type}
                    </span>
                  ) : (
                    '-'
                  )}
                </td>

                {/* จำนวนทั้งหมด */}
                <td className="px-4 py-3.5 text-center text-sm font-semibold text-zinc-800">
                  {item.total}
                </td>

                {/* คงเหลือ */}
                <td
                  className={`px-4 py-3.5 text-center text-sm font-semibold ${style.count}`}
                >
                  {item.available}
                </td>

                {/* ระดับสต็อก */}
                <td className="px-4 py-3.5">
                  <div className="mx-auto w-[120px]">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200">
                      <div
                        className={`h-full rounded-full ${style.bar}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p
                      className={`mt-1 text-right text-[10.5px] font-medium ${style.pct}`}
                    >
                      {pct.toFixed(1)}%
                    </p>
                  </div>
                </td>

                {/* เกณฑ์ขั้นต่ำ */}
                <td className="px-4 py-3.5 text-center text-[12.5px] text-zinc-600">
                  <span className="font-semibold text-zinc-800">
                    {item.minStock}
                  </span>{' '}
                  {item.unit}
                </td>

                {/* สถานะ */}
                <td className="px-4 py-3.5 text-center">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ${style.status}`}
                  >
                    {isLow ? (
                      <ExclamationCircleIcon className="h-3.5 w-3.5" />
                    ) : (
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    )}
                    {style.statusLabel}
                  </span>
                </td>

                {/* การจัดการ */}
                <td className="px-4 py-3.5">
                  <div className="flex items-center justify-center gap-2">
                    {isLow ? (
                      <button
                        type="button"
                        onClick={() => onOrder?.(item)}
                        className={`h-7 rounded px-2.5 text-[11px] font-semibold leading-tight text-white transition ${level === 'critical'
                          ? 'bg-red-600 hover:bg-red-700'
                          : 'bg-amber-500 hover:bg-amber-600'
                          }`}
                      >
                        แจ้ง
                        <br />
                        สั่งซื้อ
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => onView?.(item)}
                      className="rounded-md p-1.5 text-zinc-400 transition hover:bg-zinc-200/60 hover:text-zinc-600"
                      aria-label="ดูรายละเอียด"
                    >
                      <EyeIcon className="h-4 w-4" />
                    </button>
                    {!isLow ? (
                      <button
                        type="button"
                        onClick={() => onHistory?.(item)}
                        className="rounded-md p-1.5 text-zinc-400 transition hover:bg-zinc-200/60 hover:text-zinc-600"
                        aria-label="ดูประวัติ"
                      >
                        <ClockIcon className="h-4 w-4" />
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default StockReportTable;
