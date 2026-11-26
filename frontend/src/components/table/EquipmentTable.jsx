import React from 'react';

import {
  ArchiveBoxIcon,
  ComputerDesktopIcon,
  IdentificationIcon,
  MagnifyingGlassIcon,
  PhoneIcon,
  PrinterIcon,
  ServerStackIcon,
  TvIcon,
  WifiIcon,
} from '@heroicons/react/24/outline';

import ActionMenu from '../action/ActionMenu';

const STATUS_STYLE = {
  'ในคลัง': { badge: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200', dot: 'bg-sky-500' },
  'กำลังใช้งาน': { badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200', dot: 'bg-emerald-500' },
  'เสียหาย': { badge: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-200', dot: 'bg-red-500' },
  'เลิกใช้งาน': { badge: 'bg-zinc-100 text-zinc-500 ring-1 ring-inset ring-zinc-200', dot: 'bg-zinc-400' },
};

// heroicons ไม่มีไอคอน laptop จึงวาดเอง
function LaptopIcon({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className={className}
      aria-hidden="true"
    >
      <rect x="5" y="5" width="14" height="10" rx="1.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.5 18.5h19" />
    </svg>
  );
}

// เลือกไอคอนตามชื่อประเภท (ไม่สนตัวพิมพ์เล็ก/ใหญ่) สีพื้นหลังใช้สีเดียวกันทุกประเภท
const TYPE_VISUALS = [
  { match: ['notebook', 'laptop'], Icon: LaptopIcon },
  { match: ['wifi', 'wi-fi'], Icon: WifiIcon },
  { match: ['phone'], Icon: PhoneIcon },
  { match: ['monitor', 'lcd', 'screen'], Icon: TvIcon },
  { match: ['card reader', 'reader'], Icon: IdentificationIcon },
  { match: ['network', 'switch', 'router'], Icon: ServerStackIcon },
  { match: ['printer'], Icon: PrinterIcon },
  { match: ['thin client', 'desktop', 'pc'], Icon: ComputerDesktopIcon },
];

const DEFAULT_TYPE_VISUAL = { Icon: ArchiveBoxIcon };

function getTypeVisual(typeName) {
  const name = String(typeName || '').toLowerCase();
  return (
    TYPE_VISUALS.find((visual) => visual.match.some((key) => name.includes(key))) ||
    DEFAULT_TYPE_VISUAL
  );
}

const DEFAULT_STATUS_STYLE = { badge: 'bg-zinc-100 text-zinc-600', dot: 'bg-zinc-400' };

function EquipmentTable({
  items,
  canManage,
  onView,
  onEdit,
  onDelete,
}) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-zinc-100 text-zinc-400">
          <MagnifyingGlassIcon className="h-5 w-5" />
        </div>
        <p className="text-sm font-medium text-zinc-700">ไม่พบอุปกรณ์</p>
        <p className="mt-1 text-xs text-zinc-400">ลองเปลี่ยนคำค้นหาหรือตัวกรอง</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto rounded-lg border border-zinc-100">
      <table className="w-full min-w-[920px] table-fixed border-collapse text-sm">
        <thead>
          <tr className="border-b border-zinc-200 bg-zinc-50/60 text-center text-xs font-semibold text-zinc-500">
            <th className="w-[6%] px-3 py-3">ลำดับ</th>
            <th className="w-[12%] px-3 py-3">Asset Name</th>
            <th className="w-[22%] px-3 py-3 text-left">Product Name</th>
            <th className="w-[14%] px-3 py-3">Serial Number</th>
            <th className="w-[11%] px-3 py-3">ประเภท</th>
            <th className="w-[12%] px-3 py-3">สถานะ</th>
            <th className="w-[16%] px-3 py-3 text-left">ผู้ถือครอง</th>
            <th className="w-[7%] px-3 py-3">จัดการ</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-zinc-100">
          {items.map((item, index) => {
            const statusStyle = STATUS_STYLE[item.status] || DEFAULT_STATUS_STYLE;

            const { Icon: TypeIcon } = getTypeVisual(item.type_name);

            // บรรทัดรองใต้ชื่อสินค้า (ฟอร์มไม่มีช่อง Model จึงใช้ Asset Tag)
            const model = item.model || item.asset_tag || '';
            const holder = item.username || '';
            const location = [item.location, item.site].filter(Boolean).join(' · ');

            return (
              <tr
                key={item.id}
                className="group text-center align-middle transition-colors hover:bg-zinc-50/70"
              >
                {/* ลำดับ */}
                <td className="px-3 py-3.5 align-middle text-xs font-medium text-zinc-400">
                  {String(index + 1)}
                </td>

                {/* Asset Name (เหมือนเดิม) */}
                <td className="px-3 py-3.5 align-middle text-zinc-500">
                  <span className="block truncate" title={item.asset_name || ''}>
                    {item.asset_name || '-'}
                  </span>
                </td>

                {/* Product Name & Model */}
                <td className="px-3 py-3.5 text-left align-middle">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-500">
                      <TypeIcon className="h-5 w-5" />
                    </div>

                    <div className="min-w-0">
                      <p
                        className="truncate text-sm font-semibold text-zinc-800"
                        title={item.product_name || ''}
                      >
                        {item.product_name || '-'}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Serial Number */}
                <td className="px-3 py-3.5 align-middle">
                  <span
                    className="block truncate font-mono text-xs text-zinc-500"
                    title={item.asset_serial_no || ''}
                  >
                    {item.asset_serial_no || '-'}
                  </span>
                </td>

                {/* ประเภท (เหมือนเดิม) */}
                <td className="px-3 py-3.5 align-middle text-zinc-500">
                  <span className="block truncate" title={item.type_name || ''}>
                    {item.type_name || '-'}
                  </span>
                </td>

                {/* สถานะ */}
                <td className="px-3 py-3.5 align-middle">
                  <span
                    className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle.badge}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} />
                    {item.status || '-'}
                  </span>
                </td>

                {/* ผู้ถือครอง / สถานที่ */}
                <td className="px-3 py-3.5 text-left align-middle">
                  <p className="truncate text-xs font-semibold text-zinc-800" title={holder}>
                    {holder || '-'}
                  </p>
                </td>

                {/* จัดการ (เหมือนเดิม) */}
                <td className="px-3 py-3.5 align-middle">
                  <div className="flex justify-center opacity-70 transition-opacity group-hover:opacity-100">
                    <ActionMenu
                      label={item.asset_name}
                      canManage={canManage}
                      onView={() => onView(item)}
                      onEdit={() => onEdit(item)}
                      onDelete={() => onDelete(item)}
                    />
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

export default EquipmentTable;
