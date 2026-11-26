import React, { useEffect, useState } from 'react';
import { ClipboardDocumentListIcon } from '@heroicons/react/24/outline';
import { listActivityLogs } from '../api/activityLogClient';
import { formatActivities, loadActivityUsers, loadActivityBorrows } from '../api/activityFormatter';

export default function ActivityLogPage({ initialState = 'loading', user }) {
  const [state, setState] = useState(initialState);
  const [logs, setLogs] = useState([]);
  useEffect(() => {
    if (initialState === 'error') return undefined;
    let cancelled = false;
    setState('loading');
    Promise.all([listActivityLogs(), loadActivityUsers(user), loadActivityBorrows()])
      .then(([items, users, borrows]) => {
        if (!Array.isArray(items)) throw new Error('Invalid activity response');
        if (!cancelled) { setLogs(formatActivities(items, users, borrows)); setState('success'); }
      }).catch(() => { if (!cancelled) setState('error'); });
    return () => { cancelled = true; };
  }, [initialState, user?.id, user?.role, user?.username]);
  if (state === 'loading') return <div className="p-6 text-sm text-zinc-500">กำลังโหลดประวัติการใช้งาน...</div>;
  if (state === 'error') return <div className="p-6 text-sm text-red-700">โหลดประวัติการใช้งานไม่สำเร็จ</div>;
  return <div className="p-6">
    <div className="mb-5 flex items-center gap-3"><ClipboardDocumentListIcon className="h-6 w-6 text-red-600" /><h2 className="text-xl font-semibold text-zinc-800">ประวัติการใช้งาน</h2></div>
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
      {logs.length === 0 ? <p className="p-5 text-sm text-zinc-500">ไม่มีประวัติการใช้งาน</p> : logs.map(log => <div key={log.id} className="border-b border-zinc-100 px-5 py-3 last:border-b-0"><p className="text-sm font-medium text-zinc-800">{log.title}</p><p className="mt-1 text-xs text-zinc-500">{log.sub}</p><p className="mt-1 text-xs text-zinc-500">{log.time}</p></div>)}
    </div>
  </div>;
}
