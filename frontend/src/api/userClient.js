const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080/api/v1';

async function request(path, { method = 'GET', body } = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const code = data?.error?.code;
    const messages = {
      UNAUTHORIZED: 'กรุณาเข้าสู่ระบบใหม่อีกครั้ง',
      FORBIDDEN: 'คุณไม่มีสิทธิ์จัดการผู้ใช้งาน',
      USERNAME_DUPLICATED: 'ชื่อผู้ใช้นี้มีอยู่ในระบบแล้ว',
      USER_NOT_FOUND: 'ไม่พบผู้ใช้งานที่เลือก',
      SELF_ROLE_CHANGE_NOT_ALLOWED: 'ไม่สามารถเปลี่ยนสิทธิ์บัญชีของตนเองได้',
      SELF_DISABLE_NOT_ALLOWED: 'ไม่สามารถระงับบัญชีของตนเองได้',
      LAST_SYSTEM_ADMIN_NOT_ALLOWED: 'ต้องมี System Admin ที่ใช้งานได้อย่างน้อยหนึ่งบัญชี',
      VALIDATION_ERROR: 'กรุณาตรวจสอบข้อมูลที่กรอก',
    };
    throw new Error(messages[code] || data?.error?.message || `เกิดข้อผิดพลาด (${response.status})`);
  }
  return data;
}

export function listUsers() { return request('/users'); }
export function createUser(payload) { return request('/users', { method: 'POST', body: payload }); }
export function updateUser(id, payload) { return request(`/users/${id}`, { method: 'PUT', body: payload }); }
export function updateUserStatus(id, is_active) { return request(`/users/${id}/status`, { method: 'PUT', body: { is_active } }); }
export function resetUserPassword(id, password) { return request(`/users/${id}/password`, { method: 'PUT', body: { password } }); }
