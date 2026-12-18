import { formatThaiDateTime } from '../utils/dateFormatter';
import { listBorrowRequests } from './borrowClient';

const resources = { equipment: 'อุปกรณ์', equipment_type: 'ประเภทอุปกรณ์', borrow_request: 'คำขอเบิก', repair_ticket: 'รายการแจ้งซ่อม', user: 'บัญชีผู้ใช้', session: 'เซสชัน' };
const verbs = { create: 'เพิ่ม', update: 'แก้ไข', delete: 'ลบ', approve: 'อนุมัติ', reject: 'ปฏิเสธ', return: 'แจ้งคืน', confirm_return: 'ยืนยันการคืน', update_status: 'เปลี่ยนสถานะ', import: 'นำเข้า', reset_password: 'รีเซ็ตรหัสผ่าน' };
const roles = { user: 'User', admin: 'Admin', system_admin: 'System Admin' };
const norm = value => String(value ?? '').trim().toLowerCase().replace(/[\s.-]+/g, '_');
export function formatActivity(log, users = [], borrows = []) {
  const rawResource = norm(log.resource_type).replace(/s$/, '');
  const resource = ({ borrow: 'borrow_request', repair: 'repair_ticket' })[rawResource] || rawResource;
  const label = resources[resource] || `รายการ (${log.resource_type || 'ไม่ระบุประเภท'})`;
  const rawAction = norm(log.action);
  const action = ({ created: 'create', approved: 'approve', rejected: 'reject', updated: 'update', deleted: 'delete', imported: 'import', returned: 'return', return_confirmed: 'confirm_return', status_updated: 'update_status' })[rawAction] || rawAction;
  const candidates = [action, action.replace(new RegExp(`^${resource}_`), ''), action.replace(new RegExp(`_${resource}$`), '')];
  const verb = candidates.map(key => verbs[key]).find(Boolean);
  const repairTitle = resource === "repair_ticket" && action === "update_status" ? ({"กำลังซ่อม":`เริ่มซ่อม${log.metadata?.repair_type || ""}`,"รอส่งคืน":"ซ่อมสำเร็จ รอส่งคืน","ส่งคืนแล้ว":"ยืนยันส่งคืนอุปกรณ์","รอพิจารณาเลิกใช้งาน":"ซ่อมไม่ได้ รอพิจารณา","ซ่อมไม่ได้":"ยืนยันเลิกใช้งาน"})[log.metadata?.status] : undefined;
  const specificTitle = repairTitle || ({ 'borrow_request:create': 'สร้างคำขอเบิก', 'repair_ticket:create': 'สร้างรายการแจ้งซ่อม', 'equipment:import': 'นำเข้าข้อมูลอุปกรณ์' })[`${resource}:${action}`];
  const title = specificTitle || (action === 'login' ? 'เข้าสู่ระบบ' : action === 'logout' ? 'ออกจากระบบ' : verb ? `${verb}${label}` : /[ก-๙]/.test(log.action || '') ? log.action : `กิจกรรม: ${log.action || 'ไม่ระบุ'}`);
  const actor = users.find(u => u?.id != null && String(u.id) === String(log.user_id));
  const username = log.username || actor?.username;
  const role = roles[log.role || actor?.role];
  const ts = Date.parse(log.created_at);
  const borrow = resource === 'borrow_request' ? borrows.find(b => String(b.id) === String(log.resource_id)) : null;
  const requestNo = borrow?.it_request_no;
  const resourceText = resource === 'borrow_request'
    ? (requestNo != null && String(requestNo).trim() ? `เลขที่คำขอเบิก: ${requestNo} · ` : Number(log.resource_id) > 0 ? `เลขที่คำขอเบิก: ไม่พบข้อมูล (รหัสภายใน: ${log.resource_id}) · ` : '')
    : Number(log.resource_id) > 0 ? `รหัส${label}: ${log.resource_id} · ` : '';
  return { id: log.id, ts, title, sub: `${resourceText}ผู้ดำเนินการ: ${username || `รหัสผู้ใช้: ${log.user_id ?? '-'}`}${role ? ` (${role})` : ''}`, time: Number.isFinite(ts) ? formatThaiDateTime(ts, 'ไม่ระบุเวลา') : 'ไม่ระบุเวลา' };
}
export function formatActivities(logs, users = [], borrows = []) {
  return logs.map(log => formatActivity(log, users, borrows)).sort((a,b) => (Number.isFinite(b.ts) ? b.ts : -Infinity) - (Number.isFinite(a.ts) ? a.ts : -Infinity) || Number(b.id)-Number(a.id));
}
// Existing /users endpoint is restricted to System Admin. Never call it for Admin.
export async function loadActivityUsers(user) {
  const current = user?.id != null ? [user] : [];
  if (user?.role !== 'system_admin') return current;
  try {
    const base = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080/api/v1';
    const response = await fetch(`${base}/users`, { credentials: 'include' });
    if (!response.ok) return current;
    const users = await response.json();
    return Array.isArray(users) ? [...current, ...users] : current;
  } catch { return current; }
}

export async function loadActivityBorrows() {
  try {
    const items = await listBorrowRequests();
    return Array.isArray(items) ? items : [];
  } catch (error) {
    console.error('Unable to load borrow request numbers:', error);
    return [];
  }
}
