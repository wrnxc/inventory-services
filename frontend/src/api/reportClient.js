const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080/api/v1';

async function request(path) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error?.message || 'ไม่สามารถโหลดรายงานได้');
  }

  return response.json();
}

export function getReport({ type = 'stock', from = '', to = '' } = {}) {
  const query = new URLSearchParams({ type });

  // รายงานสต็อกเป็นภาพรวมอุปกรณ์ทั้งหมด ไม่กรองตามวันที่
  // รายงานเบิก คืน และซ่อม ยังคงกรองตามช่วงวันที่
  if (type !== 'stock') {
    if (from) query.set('from', from);
    if (to) query.set('to', to);
  }

  return request(`/reports?${query.toString()}`);
}
