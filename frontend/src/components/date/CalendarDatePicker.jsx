import React, { useEffect, useMemo, useState } from 'react';

const MONTHS = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
const WEEKDAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
const pad = (n) => String(n).padStart(2, '0');
const toISO = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const parseISO = (value) => value ? new Date(`${value}T00:00:00`) : null;
const todayISO = () => {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const p = Object.fromEntries(parts.filter(x => x.type !== 'literal').map(x => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
};
const displayThai = (value) => {
  if (!value) return '';
  const [y, m, d] = value.split('-').map(Number);
  return `${d}/${m}/${y + 543}`;
};

/** Shared calendar. mode="single": value/onChange string. mode="range": from/to/onChange({from,to}). */
export default function CalendarDatePicker({
  mode = 'single', value = '', from = '', to = '', onChange,
  minDate, maxDate, placeholder, disabled = false, className = '',
  allowClear = true, todayButton = true, ariaLabel, controlHeight = 'h-9',
}) {
  const isRange = mode === 'range';
  const [open, setOpen] = useState(false);
  const [selectingEnd, setSelectingEnd] = useState(false);
  const initial = parseISO(isRange ? (from || to) : value) || new Date();
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());
  const effectiveMin = isRange && selectingEnd && from ? from : minDate;
  const effectiveMax = isRange && selectingEnd && from ? maxDate : maxDate;

  useEffect(() => {
    const v = isRange ? (selectingEnd ? from : (from || to)) : value;
    const d = parseISO(v);
    if (d) { setViewYear(d.getFullYear()); setViewMonth(d.getMonth()); }
  }, [value, from, to, selectingEnd, isRange]);

  const cells = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1).getDay();
    const count = new Date(viewYear, viewMonth + 1, 0).getDate();
    return Array.from({ length: 42 }, (_, i) => { const day = i - first + 1; return day > 0 && day <= count ? day : null; });
  }, [viewYear, viewMonth]);
  const today = todayISO();
  const label = isRange
    ? (from && to ? `${displayThai(from)} - ${displayThai(to)}` : from ? `${displayThai(from)} - เลือกวันสิ้นสุด` : placeholder || 'เลือกช่วงวันที่')
    : (displayThai(value) || placeholder || 'เลือกวันที่');

  const monthAllowed = (year, month) => {
    const first = toISO(new Date(year, month, 1));
    const last = toISO(new Date(year, month + 1, 0));
    return !(effectiveMin && last < effectiveMin) && !(effectiveMax && first > effectiveMax);
  };
  const moveMonth = (offset) => {
    const next = new Date(viewYear, viewMonth + offset, 1);
    if (monthAllowed(next.getFullYear(), next.getMonth())) { setViewYear(next.getFullYear()); setViewMonth(next.getMonth()); }
  };
  const choose = (day) => {
    const date = toISO(new Date(viewYear, viewMonth, day));
    if ((effectiveMin && date < effectiveMin) || (effectiveMax && date > effectiveMax)) return;
    if (!isRange) { onChange?.(date); setOpen(false); return; }
    if (!selectingEnd || !from) { onChange?.({ from: date, to: '' }); setSelectingEnd(true); return; }
    if (date < from) return;
    onChange?.({ from, to: date }); setSelectingEnd(false); setOpen(false);
  };
  const clear = () => { if (isRange) { onChange?.({ from: '', to: '' }); setSelectingEnd(false); } else onChange?.(''); };

  return <div className={`relative w-full ${className}`}>
    <div className={`flex ${controlHeight} w-full items-center rounded-lg border border-zinc-200 bg-white ${open ? 'border-red-500 ring-2 ring-red-100' : ''}`}>
      <input type="text" readOnly value={label} placeholder={placeholder || (isRange ? 'เลือกช่วงวันที่' : 'เลือกวันที่')} aria-label={ariaLabel || (isRange ? 'ช่วงวันที่' : 'วันที่')} className="h-full min-w-0 flex-1 rounded-l-lg bg-transparent px-3 text-sm text-zinc-700 outline-none" />
      <button type="button" disabled={disabled} onClick={() => { if (!open && isRange) setSelectingEnd(Boolean(from && !to)); setOpen(v => !v); }} aria-label="เปิดปฏิทิน" aria-expanded={open} className="flex h-full w-10 items-center justify-center rounded-r-lg text-zinc-500 hover:bg-zinc-50 hover:text-red-600 disabled:opacity-50">
        <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
      </button>
    </div>
    {open && !disabled && <div className="absolute left-0 top-11 z-50 w-[290px] rounded-xl border border-zinc-200 bg-white p-3 shadow-xl">
      <div className="mb-2 text-center text-xs text-zinc-500">{isRange ? (selectingEnd && from ? 'เลือกวันที่สิ้นสุด (ต้องไม่ก่อนวันเริ่มต้น)' : 'เลือกวันที่เริ่มต้น') : 'เลือกวันที่'}</div>
      <div className="mb-3 flex items-center justify-between">
        <button type="button" disabled={!monthAllowed(new Date(viewYear, viewMonth - 1, 1).getFullYear(), new Date(viewYear, viewMonth - 1, 1).getMonth())} onClick={() => moveMonth(-1)} className="rounded-lg px-3 py-1.5 text-lg text-zinc-600 hover:bg-zinc-100 disabled:opacity-30">‹</button>
        <div className="text-sm font-semibold text-zinc-800">{MONTHS[viewMonth]} {viewYear + 543}</div>
        <button type="button" disabled={!monthAllowed(new Date(viewYear, viewMonth + 1, 1).getFullYear(), new Date(viewYear, viewMonth + 1, 1).getMonth())} onClick={() => moveMonth(1)} className="rounded-lg px-3 py-1.5 text-lg text-zinc-600 hover:bg-zinc-100 disabled:opacity-30">›</button>
      </div>
      <div className="mb-1 grid grid-cols-7 text-center text-xs font-medium text-zinc-500">{WEEKDAYS.map(d => <div key={d} className="py-2">{d}</div>)}</div>
      <div className="grid grid-cols-7 gap-y-1 text-center">{cells.map((day, i) => {
        if (!day) return <span key={i} className="h-8"/>;
        const date = toISO(new Date(viewYear, viewMonth, day));
        const isDisabled = Boolean((effectiveMin && date < effectiveMin) || (effectiveMax && date > effectiveMax));
        const start = isRange ? date === from : date === value;
        const end = isRange && date === to;
        const inRange = isRange && from && to && date >= from && date <= to;
        const singleRange = start && end;
        const band = inRange ? `absolute inset-y-0 bg-red-100 ${singleRange ? 'left-1/2 right-1/2' : start ? 'left-1/2 right-0' : end ? 'left-0 right-1/2' : 'inset-x-0'}` : '';
        return <div key={i} className="relative flex h-8 items-center justify-center">{inRange && <span aria-hidden="true" className={band}/>}<button type="button" disabled={isDisabled} onClick={() => choose(day)} className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-xs transition ${start || end ? 'bg-red-600 font-semibold text-white' : inRange ? 'bg-transparent text-red-700' : isDisabled ? 'cursor-not-allowed text-zinc-300' : date === today ? 'border border-red-300 text-red-600' : 'text-zinc-700 hover:bg-red-50 hover:text-red-700'}`}>{day}</button></div>;
      })}</div>
      <div className="mt-2 flex items-center justify-between border-t border-zinc-100 pt-2">
        {allowClear && <button type="button" onClick={clear} className="text-xs text-zinc-500 hover:text-red-600">{isRange ? 'ล้างช่วงวันที่' : 'ล้างวันที่'}</button>}
        {todayButton && <button type="button" disabled={(effectiveMin && today < effectiveMin) || (effectiveMax && today > effectiveMax)} onClick={() => { if (isRange) { onChange?.({ from: today, to: today }); setSelectingEnd(false); } else onChange?.(today); setOpen(false); }} className="text-xs font-medium text-red-600 hover:text-red-700 disabled:opacity-30">วันนี้</button>}
        {isRange && from && to && <button type="button" onClick={() => setOpen(false)} className="text-xs text-zinc-600 hover:text-zinc-900">เสร็จสิ้น</button>}
      </div>
    </div>}
  </div>;
}
