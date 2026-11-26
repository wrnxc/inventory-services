import React, { useEffect, useState, useCallback } from 'react';
import { getDashboard } from '../api/dashboardClient';
import { listEquipment } from '../api/equipmentClient';
import { listEquipmentTypes } from '../api/equipmentTypesClient';
import { listBorrowRequests } from '../api/borrowClient';
import { listRepairTickets } from '../api/repairClient';
import { listActivityLogs } from '../api/activityLogClient';
import { formatActivities, loadActivityUsers, loadActivityBorrows } from '../api/activityFormatter';

const iconProps = (className) => ({
  className,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': 'true',
});

const BarChartIcon = ({ className }) => (
  <svg {...iconProps(className)}>
    <line x1="12" y1="20" x2="12" y2="10" />
    <line x1="18" y1="20" x2="18" y2="4" />
    <line x1="6" y1="20" x2="6" y2="16" />
  </svg>
);

const PieChartIcon = ({ className }) => (
  <svg {...iconProps(className)}>
    <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
    <path d="M22 12A10 10 0 0 0 12 2v10z" />
  </svg>
);

const ActivityIcon = ({ className }) => (
  <svg {...iconProps(className)}>
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
  </svg>
);

const ClockIcon = ({ className }) => (
  <svg {...iconProps(className)}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const RefreshIcon = ({ className }) => (
  <svg {...iconProps(className)}>
    <polyline points="23 4 23 10 17 10" />
    <polyline points="1 20 1 14 7 14" />
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
  </svg>
);

const COLORS = {
  bg: '#F4F4F5',
  surface: '#FFFFFF',
  surfaceAlt: '#FAFAFA',
  border: '#E4E4E7',
  text: '#27272A',
  text2: '#71717A',
  textMuted: '#A1A1AA',
  red: '#D6272C',
  redDark: '#B0181D',
  redBg: '#FDEBEC',
  bar: '#F25C6E',
  yellow: '#F5A623',
  yellowDark: '#92600A',
  yellowBg: '#FDF3E0',
  grayBadgeBg: '#F0F0F1',
  grayBadgeText: '#52525B',
  green: '#1F8A4C',
  greenBg: '#E9F6EE',
};

// top = colour of the card's top bar, num = number colour
const ACCENTS = {
  red: { top: COLORS.red, num: COLORS.red },
  yellow: { top: COLORS.yellow, num: '#D98B0B' },
  green: { top: COLORS.green, num: COLORS.green },
  gray: { top: '#A1A1AA', num: COLORS.text },
};

// small status chip shown in the top-right corner of each KPI card
const BADGE_STYLES = {
  red: { background: COLORS.redBg, color: COLORS.redDark, border: '#F8C9CB' },
  yellow: { background: COLORS.yellowBg, color: COLORS.yellowDark, border: '#F6DDA8' },
  green: { background: COLORS.greenBg, color: COLORS.green, border: '#BFE3CD' },
  gray: { background: COLORS.grayBadgeBg, color: COLORS.grayBadgeText, border: COLORS.border },
};

const warn = (v, label, ok = 'ปกติ') => (v > 0 ? [label, 'yellow'] : [ok, 'green']);

// key, label, accent, page, unit, badge(value) -> [text, tone]
const KPI_FIELDS = [
  ['pending_borrow_requests', 'คำขอเบิกรออนุมัติ', 'yellow', 'borrow', 'รายการ', (v) => warn(v, 'รอตรวจ', 'เรียบร้อย')],
  ['pending_return_confirmations', 'รายการคืนรอยืนยัน', 'yellow', 'borrow', 'รายการ', (v) => warn(v, 'รอตรวจ', 'เรียบร้อย')],
  ['pending_repair_tickets', 'แจ้งซ่อมรอดำเนินการ', 'yellow', 'repair', 'รายการ', (v) => warn(v, 'รอดำเนินการ')],
  ['equipment_below_minimum', 'อุปกรณ์ต่ำกว่าระดับขั้นต่ำ', 'red', 'reports', 'รายการ', (v) => (v > 0 ? ['แจ้งเตือน', 'red'] : ['ปกติ', 'green'])],
  ['total_equipment', 'อุปกรณ์ทั้งหมด', 'red', 'equipment', 'รายการ', () => ['ในคลัง', 'gray']],
  ['equipment_in_use', 'อุปกรณ์ที่ถูกเบิก', 'gray', 'borrow', 'รายการ', () => ['ใช้งานอยู่', 'gray']],
  ['equipment_under_repair', 'อุปกรณ์อยู่ระหว่างซ่อม', 'yellow', 'repair', 'รายการ', (v) => warn(v, 'กำลังซ่อม')],
  ['successful_borrows', 'รายการเบิกสำเร็จ', 'green', 'borrow', 'รายการ', () => ['สำเร็จ', 'green']],
  ['under_repair', 'รายการซ่อมของฉัน', 'yellow', 'repair', 'รายการ', (v) => warn(v, 'กำลังซ่อม')],
  ['in_progress_requests', 'คำขอที่กำลังดำเนินการ', 'yellow', 'borrow', 'รายการ', (v) => warn(v, 'กำลังดำเนินการ')],
];

const ROLE_KEYS = {
  user: ['pending_borrow_requests', 'successful_borrows', 'under_repair', 'in_progress_requests'],
  system_admin: ['total_equipment', 'equipment_in_use', 'equipment_under_repair', 'equipment_below_minimum'],
  admin: ['total_equipment', 'pending_borrow_requests', 'pending_return_confirmations', 'pending_repair_tickets', 'equipment_below_minimum'],
};

// ---------------------------------------------------------------------------
// Real chart / activity data. Built from the same list APIs the other pages
// already use (equipment, equipment types, borrow requests, repair tickets),
// so no extra backend endpoint is needed.
// ---------------------------------------------------------------------------
const EQUIPMENT_TABS = [
  { key: 'all', label: 'ทั้งหมด' },
  { key: 'available', label: 'พร้อมใช้งาน' },
  { key: 'borrowed', label: 'ถูกยืม' },
];

const STATUS_IN_STOCK = 'ในคลัง';
// same definition as the "กำลังเบิกอยู่" tab on the borrow page
const ACTIVE_BORROW = ['อนุมัติ', 'เกินกำหนดคืน'];
const ACTIVE_REPAIR = [
  'กำลังซ่อม', 'อยู่ระหว่างซ่อม', 'ส่งซ่อม', 'กำลังดำเนินการ', 'รอส่งคืน', 'รอพิจารณาเลิกใช้งาน',
  'in_progress', 'in_repair', 'repairing', 'under_repair',
];
const DONE_REPAIR = [
  'ส่งคืนแล้ว', 'ซ่อมเสร็จ', 'ซ่อมเสร็จแล้ว', 'เสร็จสิ้น', 'เสร็จ',
  'done', 'completed', 'closed', 'resolved', 'fixed',
];

const norm = (v) => String(v ?? '').trim().toLowerCase().replace(/[\s-]+/g, '_');
const statusOf = (r) => norm(r?.status ?? r?.request_status ?? r?.ticket_status);
const toSet = (list) => new Set(list.map(norm));

function asList(response) {
  if (Array.isArray(response)) return response;
  const candidates = [
    response?.items, response?.data?.items, response?.data,
    response?.results, response?.data?.results,
  ];
  return candidates.find(Array.isArray) || [];
}

function textOf(value) {
  if (typeof value === 'string' && value.trim()) return value.trim();
  if (value && typeof value === 'object') {
    return textOf(value.type_name) || textOf(value.name) || textOf(value.label);
  }
  return null;
}

function formatStamp(ts) {
  const d = new Date(ts);
  const date = d.toLocaleDateString('th-TH', {
    timeZone: 'Asia/Bangkok', day: '2-digit', month: '2-digit', year: 'numeric',
  });
  const time = d.toLocaleTimeString('th-TH', {
    timeZone: 'Asia/Bangkok', hour: '2-digit', minute: '2-digit', hour12: false,
  });
  return `${date} · ${time}`;
}

function splitPct(first, second) {
  const total = first + second;
  if (total === 0) return null;
  const a = Math.round((first / total) * 100);
  return { total, a, b: 100 - a };
}

// Audit logs use the actual event timestamp and actor ID from OpenAPI.
function buildActivity(logs, users, borrows) {
  return formatActivities(logs, users, borrows).slice(0, 5).map(log => ({ ...log, dot: COLORS.grayBadgeText }));
}

function buildInsights({ equipment, types, borrows, repairs, sources }) {
  // --- type id -> name
  const typeNames = new Map();
  types.forEach((t) => {
    const id = t?.type_id ?? t?.id ?? t?.equipment_type_id ?? t?.category_id;
    const name = textOf(t?.type_name) || textOf(t?.name) || textOf(t?.category_name) || textOf(t?.label);
    if (id != null && name) typeNames.set(String(id), name);
  });
  const typeOf = (e) => {
    const id = e?.type_id ?? e?.equipment_type_id ?? e?.category_id ?? e?.type?.id ?? null;
    return (
      textOf(e?.type_name) || textOf(e?.category_name) || textOf(e?.equipment_type_name) ||
      textOf(e?.type) || textOf(e?.category) ||
      (id != null ? typeNames.get(String(id)) : null) ||
      'ไม่ระบุประเภท'
    );
  };

  // --- borrow side
  const activeBorrowSet = toSet(ACTIVE_BORROW);
  const activeBorrows = borrows.filter((b) => activeBorrowSet.has(statusOf(b)));
  const borrowedIds = new Set(activeBorrows.map((b) => b?.equipment_id));

  // --- bar chart: count per equipment type
  const counts = new Map();
  equipment.forEach((e) => {
    const t = typeOf(e);
    const row = counts.get(t) || { label: t, all: 0, available: 0, borrowed: 0 };
    row.all += 1;
    if (e?.status === STATUS_IN_STOCK) row.available += 1;
    if (borrowedIds.has(e?.id)) row.borrowed += 1;
    counts.set(t, row);
  });
  const rows = Array.from(counts.values())
    .sort((x, y) => y.all - x.all)
    .slice(0, 10)
    .sort((x, y) => x.all - y.all);
  const bars = {};
  EQUIPMENT_TABS.forEach(({ key }) => {
    bars[key] = rows.map((r) => ({ label: r.label, count: r[key] }));
  });

  // --- donut: permanent vs temporary among items currently borrowed
  const kindOf = (b) => {
    const text = [b?.borrow_type, b?.borrow_kind, b?.loan_type, b?.request_type, b?.type, b?.category]
      .filter((v) => typeof v === 'string').join(' ').toLowerCase();
    if (text.includes('ถาวร') || text.includes('permanent')) return 'permanent';
    if (text.includes('ชั่วคราว') || text.includes('temp')) return 'temporary';
    return null;
  };
  const permanent = activeBorrows.filter((b) => kindOf(b) === 'permanent').length;
  const temporary = activeBorrows.filter((b) => kindOf(b) === 'temporary').length;
  const bs = splitPct(permanent, temporary);
  const borrowSplit = bs
    ? [
      { label: 'เบิกถาวร', pct: bs.a, count: permanent, color: COLORS.red },
      { label: 'เบิกชั่วคราว', pct: bs.b, count: temporary, color: COLORS.yellow },
    ]
    : [];

  // --- donut: repair progress
  const activeRepairSet = toSet(ACTIVE_REPAIR);
  const doneRepairSet = toSet(DONE_REPAIR);
  const inProgress = repairs.filter((r) => activeRepairSet.has(statusOf(r))).length;
  const done = repairs.filter((r) => doneRepairSet.has(statusOf(r))).length;
  const rs = splitPct(inProgress, done);
  const repairSplit = rs
    ? [
      { label: 'กำลังดำเนินการซ่อม', pct: rs.a, count: inProgress, color: COLORS.yellow },
      { label: 'ซ่อมเสร็จแล้ว', pct: rs.b, count: done, color: COLORS.green },
    ]
    : [];

  return {
    bars,
    borrowSplit,
    borrowTotal: permanent + temporary,
    repairSplit,
    repairTotal: inProgress + done,
    ...sources,
  };
}

// ---------------------------------------------------------------------------
// Small presentational building blocks
// ---------------------------------------------------------------------------
function Card({ children, className = '' }) {
  return (
    <div
      className={`rounded-xl bg-white p-4 shadow-sm sm:p-5 ${className}`}
      style={{ border: `1px solid ${COLORS.border}` }}
    >
      {children}
    </div>
  );
}

// Icon in a soft red square + title (+ optional subtitle), like the mockup
function CardMessage({ status, height = 120 }) {
  const text = status === 'loading'
    ? 'กำลังโหลดข้อมูล...'
    : status === 'error'
      ? 'โหลดข้อมูลไม่สำเร็จ'
      : 'ยังไม่มีข้อมูล';
  return (
    <div
      className="flex items-center justify-center text-xs"
      style={{ minHeight: height, color: COLORS.textMuted }}
    >
      {text}
    </div>
  );
}

function CardHeader({ icon, title, subtitle, right }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg"
          style={{ background: COLORS.redBg, color: COLORS.red }}
        >
          {icon}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold leading-tight" style={{ color: COLORS.text }}>
            {title}
          </p>
          {subtitle && (
            <p className="mt-0.5 text-[11px]" style={{ color: COLORS.textMuted }}>
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {right}
    </div>
  );
}

function KpiCard({ label, value, accent, unit, badge, onClick }) {
  const style = ACCENTS[accent] || ACCENTS.gray;
  const [badgeText, badgeTone] = badge || [];
  const badgeStyle = BADGE_STYLES[badgeTone];
  const interactive = typeof onClick === 'function';

  return (
    <div
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? `ดูรายละเอียด ${label}` : undefined}
      onClick={interactive ? onClick : undefined}
      onKeyDown={
        interactive
          ? (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onClick();
            }
          }
          : undefined
      }
      className={`group flex flex-col rounded-xl bg-white px-4 pb-3 pt-4 shadow-sm transition-all duration-150 ${interactive
        ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300 focus-visible:ring-offset-1'
        : ''
        }`}
      style={{
        border: `1px solid ${COLORS.border}`,
        borderTop: `3px solid ${style.top}`,
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium leading-snug" style={{ color: COLORS.text2 }}>
          {label}
        </p>
        {badgeStyle && (
          <span
            className="flex-shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-medium"
            style={{
              background: badgeStyle.background,
              color: badgeStyle.color,
              border: `1px solid ${badgeStyle.border}`,
            }}
          >
            {badgeText}
          </span>
        )}
      </div>

      <p className="mt-3 flex items-baseline gap-1.5">
        <span className="text-3xl font-bold leading-none" style={{ color: style.num }}>
          {value}
        </span>
        {unit && (
          <span className="text-xs" style={{ color: COLORS.textMuted }}>
            {unit}
          </span>
        )}
      </p>

      {interactive && (
        <p
          className="mt-3 flex items-center justify-between pt-2.5 text-[11px] font-medium"
          style={{ borderTop: `1px solid ${COLORS.border}`, color: style.top === '#A1A1AA' ? COLORS.text : style.num }}
        >
          <span>ดูรายละเอียด</span>
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
        </p>
      )}
    </div>
  );
}

// SVG-based donut so each segment's arc can be "drawn in" on mount by
// animating stroke-dasharray from 0 to its full length (stroke-dashoffset
// stays fixed, so the arc's start position never moves — only its length
// grows). Because this component only exists in the tree while
// `state === 'success'` (see DashboardPage below), it unmounts while
// loading and mounts fresh on every successful load, so the sweep-in
// replays every time the dashboard (re)loads without any extra key/reset
// plumbing.
function Donut({ segments, size = 80, centerLabel, centerValue }) {
  const [progress, setProgress] = useState(false);

  useEffect(() => {
    // Two rAFs: the first lets the browser paint the 0-length state,
    // the second flips the flag so the CSS transition actually animates
    // from that painted 0 state instead of jumping straight to the target.
    let raf2;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setProgress(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, []);

  const strokeWidth = size * 0.175;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativePct = 0;
  const arcs = segments.map((s, i) => {
    const startPct = cumulativePct;
    cumulativePct += s.pct;
    const fullLength = (s.pct / 100) * circumference;
    return {
      ...s,
      dashoffset: -((startPct / 100) * circumference),
      dasharray: progress ? `${fullLength} ${circumference - fullLength}` : `0 ${circumference}`,
      delay: i * 150,
    };
  });

  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={COLORS.border}
          strokeWidth={strokeWidth}
          opacity={0.35}
        />
        {arcs.map((a) => (
          <circle
            key={a.label}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={a.color}
            strokeWidth={strokeWidth}
            strokeDasharray={a.dasharray}
            strokeDashoffset={a.dashoffset}
            style={{
              transition: 'stroke-dasharray 0.9s cubic-bezier(0.34, 1.56, 0.64, 1)',
              transitionDelay: `${a.delay}ms`,
            }}
          />
        ))}
      </svg>
      {centerLabel && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
          <span className="text-[10px]" style={{ color: COLORS.text2 }}>
            {centerLabel}
          </span>
          <span className="text-sm font-bold" style={{ color: COLORS.text }}>
            {centerValue}
          </span>
        </div>
      )}
    </div>
  );
}

function DonutCard({ title, subtitle, centerLabel, segments, total, status }) {
  const hasData = status === 'ok' && segments.length > 0;
  return (
    <Card>
      <CardHeader
        icon={<PieChartIcon className="h-4 w-4" />}
        title={title}
        subtitle={subtitle}
      />
      {!hasData ? (
        <CardMessage status={status === 'ok' ? 'empty' : status} />
      ) : (
        <div className="flex items-center gap-5">
          <Donut segments={segments} size={108} centerLabel={centerLabel} centerValue={total} />
          <div className="flex min-w-0 flex-1 flex-col gap-2 text-xs">
            {segments.map((s) => (
              <div
                key={s.label}
                className="flex items-center justify-between gap-3"
                style={{ color: COLORS.text }}
                title={`${s.label} · ${s.count} รายการ`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="inline-block h-2.5 w-2.5 flex-shrink-0 rounded-full"
                    style={{ background: s.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{s.label}</span>
                </span>
                <span className="font-semibold">{s.pct}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

// Same mount-triggered animation pattern as Donut above: bars start at
// height 0 and transition up to their real percentage right after mount,
// staggered per bar so they visibly rise up from the bottom left-to-right.
// Unmounts/remounts with the rest of the "success" block, so it replays on
// every dashboard load.
function EquipmentBarChart({ className = '', data, status }) {
  const [grown, setGrown] = useState(false);
  const [tab, setTab] = useState('all');
  const bars = (status === 'ok' && data?.[tab]) || [];
  const max = Math.max(1, ...bars.map((b) => b.count));

  useEffect(() => {
    const raf1 = requestAnimationFrame(() => {
      requestAnimationFrame(() => setGrown(true));
    });
    return () => cancelAnimationFrame(raf1);
  }, []);

  return (
    <Card className={`flex h-full flex-col ${className}`}>
      <CardHeader
        icon={<BarChartIcon className="h-4 w-4" />}
        title="จำนวนอุปกรณ์ในแต่ละประเภท"
        subtitle="ปริมาณฮาร์ดแวร์ที่ลงทะเบียนในระบบปัจจุบัน"
        right={(
          <div
            className="flex flex-shrink-0 gap-0.5 rounded-lg p-0.5"
            style={{ background: COLORS.grayBadgeBg }}
            role="tablist"
          >
            {EQUIPMENT_TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className="rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors"
                style={
                  tab === t.key
                    ? { background: '#fff', color: COLORS.text, boxShadow: '0 1px 2px rgba(0,0,0,0.08)' }
                    : { color: COLORS.text2 }
                }
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
      />
      {bars.length === 0 ? (
        <CardMessage status={status === 'ok' ? 'empty' : status} height={240} />
      ) : (
        <div className="flex flex-1 flex-col justify-end overflow-x-auto">
          <div
            className="flex items-end justify-between gap-2 sm:gap-3"
            style={{ minWidth: 380, height: 220, borderBottom: `1px solid ${COLORS.border}` }}
          >
            {bars.map((b, i) => (
              <div key={b.label} className="group flex h-full flex-1 cursor-default flex-col items-center justify-end">
                <span
                  className="mb-1.5 scale-75 rounded-full px-1.5 py-0.5 text-[10px] font-semibold opacity-0 transition-all duration-200 group-hover:scale-100 group-hover:opacity-100"
                  style={{ background: COLORS.redBg, color: COLORS.redDark, transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)' }}
                >
                  {b.count}
                </span>
                <div
                  className="w-full max-w-[34px] origin-bottom rounded-t-md group-hover:shadow-lg sm:max-w-[48px]"
                  style={{
                    height: `${grown ? (b.count / max) * 92 : 0}%`,
                    minHeight: grown && b.count > 0 ? 4 : 0,
                    background: COLORS.bar,
                    transitionProperty: 'height, box-shadow',
                    transitionDuration: '700ms, 300ms',
                    transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
                    transitionDelay: `${i * 60}ms, 0ms`,
                  }}
                  title={`${b.label} · ${b.count} เครื่อง`}
                />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between gap-2 sm:gap-3" style={{ minWidth: 380 }}>
            {bars.map((b) => (
              <span
                key={b.label}
                className="flex-1 truncate text-center text-[10px] sm:text-[11px]"
                style={{ color: COLORS.textMuted }}
                title={b.label}
              >
                {b.label}
              </span>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

function ActivityLogCard({ items, status, onViewAll }) {
  return (
    <Card>
      <CardHeader
        icon={<ActivityIcon className="h-4 w-4" />}
        title="ประวัติการใช้งาน"
        subtitle="บันทึกกิจกรรมล่าสุด"
        right={(
          <button
            type="button"
            onClick={onViewAll}
            className="flex-shrink-0 text-xs font-medium transition-opacity hover:opacity-70"
            style={{ color: COLORS.red }}
          >
            ดูบันทึกประวัติทั้งหมด →
          </button>
        )}
      />
      {status !== 'ok' || items.length === 0 ? (
        <CardMessage status={status === 'ok' ? 'empty' : status} height={80} />
      ) : (
        <ul className="flex flex-col">
          {items.map((item, i) => (
            <li
              key={item.id ?? `${item.ts}-${i}`}
              className="flex items-start gap-3 py-3"
              style={{ borderTop: i === 0 ? 'none' : `1px solid ${COLORS.border}` }}
            >
              <span
                className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full"
                style={{ background: item.dot }}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium" style={{ color: COLORS.text }}>
                  {item.title}
                </p>
                {item.sub && (
                  <p className="mt-0.5 truncate text-xs" style={{ color: COLORS.text2 }}>
                    {item.sub}
                  </p>
                )}
              </div>
              <span
                className="flex-shrink-0 text-[11px]"
                style={{ color: COLORS.textMuted }}
              >
                {item.time}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function KpiSkeleton({ count = 5 }) {
  return (
    <div
      className="grid gap-4"
      style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse rounded-xl bg-white p-4" style={{ border: `1px solid ${COLORS.border}` }}>
          <div className="h-3 w-20 rounded bg-zinc-200" />
          <div className="mt-4 h-7 w-14 rounded bg-zinc-200" />
          <div className="mt-4 h-3 w-24 rounded bg-zinc-200" />
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
function DashboardPage({ user, initialState = 'loading', onNavigate }) {
  const [state, setState] = useState(initialState);
  const [data, setData] = useState({});
  const [updatedAt, setUpdatedAt] = useState(null);
  const [insights, setInsights] = useState({ loading: true, data: null });

  const role = user?.role || 'user';
  const canViewActivity = role === 'admin' || role === 'system_admin';
  const [activity, setActivity] = useState({ status: 'loading', items: [] });
  const [activityRefresh, setActivityRefresh] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setActivity({ status: 'loading', items: [] });
    if (!canViewActivity || initialState === 'error') return undefined;
    Promise.all([listActivityLogs(), loadActivityUsers(user), loadActivityBorrows()])
      .then(([logs, users, borrows]) => {
        if (!Array.isArray(logs)) throw new Error('Invalid activity log response');
        if (!cancelled) setActivity({ status: 'ok', items: buildActivity(logs, users, borrows) });
      })
      .catch((error) => {
        console.error('Unable to load activity logs:', error);
        if (!cancelled) setActivity({ status: 'error', items: [] });
      });
    return () => { cancelled = true; };
  }, [canViewActivity, initialState, user?.id, activityRefresh]);

  const load = useCallback(() => {
    let cancelled = false;
    setState('loading');
    getDashboard()
      .then((result) => {
        if (cancelled) return;
        setData(result || {});
        setUpdatedAt(new Date());
        setState('success');
      })
      .catch(() => {
        if (!cancelled) setState('error');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const loadInsights = useCallback(() => {
    let cancelled = false;
    setInsights((prev) => ({ ...prev, loading: true }));
    Promise.allSettled([
      listEquipment(),
      listEquipmentTypes(),
      listBorrowRequests(),
      listRepairTickets(),
    ]).then(([eq, ty, bo, re]) => {
      if (cancelled) return;
      const ok = (r) => r.status === 'fulfilled';
      [eq, ty, bo, re].forEach((r) => {
        if (!ok(r)) console.error('Dashboard insight source failed:', r.reason);
      });
      setInsights({
        loading: false,
        data: buildInsights({
          equipment: ok(eq) ? asList(eq.value) : [],
          types: ok(ty) ? asList(ty.value) : [],
          borrows: ok(bo) ? asList(bo.value) : [],
          repairs: ok(re) ? asList(re.value) : [],
          sources: { equipmentOk: ok(eq), borrowOk: ok(bo), repairOk: ok(re) },
        }),
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (initialState === 'error') return undefined;
    const stopMain = load();
    const stopInsights = loadInsights();
    return () => {
      stopMain();
      stopInsights();
    };
  }, [initialState, load, loadInsights]);

  const refresh = () => {
    load();
    loadInsights();
    setActivityRefresh((value) => value + 1);
  };

  const sourceStatus = (ok) => {
    if (insights.loading) return 'loading';
    return insights.data && ok ? 'ok' : 'error';
  };
  const insightData = insights.data;

  const roleKeys = ROLE_KEYS[role] || ROLE_KEYS.user;
  const fields = KPI_FIELDS.filter(([key]) => roleKeys.includes(key));

  const goTo = (page) => {
    if (typeof onNavigate === 'function') onNavigate(page);
  };

  if (state === 'error') {
    return (
      <div className="min-h-screen w-full p-4 sm:p-6" style={{ background: COLORS.bg }}>
        <div className="w-full">
          <div
            className="rounded-xl bg-white p-6 sm:p-8"
            style={{ border: `1px solid ${COLORS.redBg}` }}
          >
            <p className="text-sm font-medium" style={{ color: COLORS.redDark }}>
              โหลดข้อมูลแดชบอร์ดไม่สำเร็จ
            </p>
            <p className="mt-1 text-xs" style={{ color: COLORS.text2 }}>
              ตรวจสอบการเชื่อมต่อของคุณแล้วลองอีกครั้ง
            </p>
            <button
              type="button"
              onClick={load}
              className="mt-4 rounded-lg px-4 py-2 text-sm font-medium text-white"
              style={{ background: COLORS.red }}
            >
              ลองอีกครั้ง
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full p-4 sm:p-6" style={{ background: COLORS.bg, color: COLORS.text }}>
      <main className="w-full">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs" style={{ color: COLORS.textMuted }}>
              Portal · สวัสดี, {user?.username || 'ผู้ใช้งาน'}
              {user?.org ? ` · ${user.org}` : ''}
            </p>
          </div>
          {updatedAt && state === 'success' && (
            <span className="flex items-center gap-1 text-[11px]" style={{ color: COLORS.textMuted }}>
              <ClockIcon className="h-3 w-3" />
              อัปเดตล่าสุด {updatedAt.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
        </div>

        {state === 'loading' ? (
          <KpiSkeleton count={fields.length || 5} />
        ) : fields.length === 0 ? (
          <div className="rounded-xl bg-white p-6 text-center" style={{ border: `1px solid ${COLORS.border}` }}>
            <p className="text-sm" style={{ color: COLORS.text2 }}>
              ไม่มีข้อมูลสรุปสำหรับบทบาทของคุณ
            </p>
          </div>
        ) : (
          <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
            {fields.map(([key, label, accent, page, unit, badgeFn]) => {
              const value = data[key] ?? 0;
              return (
                <KpiCard
                  key={key}
                  label={label}
                  value={value}
                  accent={accent}
                  unit={unit}
                  badge={badgeFn(Number(value) || 0)}
                  onClick={() => goTo(page)}
                />
              );
            })}
          </div>
        )}

        {state === 'success' && (
          <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[2.6fr_1fr] xl:items-stretch">
            <EquipmentBarChart data={insightData?.bars} status={sourceStatus(insightData?.equipmentOk)} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-1">
              <DonutCard
                title="อุปกรณ์ถูกยืม"
                subtitle="สัดส่วนตามประเภทสัญญา"
                centerLabel="รวมยืม"
                segments={insightData?.borrowSplit || []}
                total={insightData?.borrowTotal}
                status={sourceStatus(insightData?.borrowOk)}
              />
              <DonutCard
                title="อุปกรณ์ส่งซ่อม"
                subtitle="สถานะงานซ่อม"
                centerLabel="งานซ่อม"
                segments={insightData?.repairSplit || []}
                total={insightData?.repairTotal}
                status={sourceStatus(insightData?.repairOk)}
              />
            </div>
            {canViewActivity && (
              <div className="xl:col-span-2">
                <ActivityLogCard
                  items={activity.items}
                  status={activity.status}
                  onViewAll={() => goTo('activity')}
                />
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default DashboardPage;
