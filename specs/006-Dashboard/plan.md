# แผนงานสำหรับ Feature: แดชบอร์ด (006-Dashboard)

## 1. สรุปแนวทาง

- ดูภาพรวมสต็อก: เห็นจำนวนอุปกรณ์และตัวชี้วัดที่เกี่ยวข้อง (FR-DASHBOARD-001, AC-DASHBOARD-001)
- แสดงข้อมูลตามบทบาท: แสดงตัวชี้วัดคำขอของผู้ใช้ตามข้อมูลที่ API คืน (FR-DASHBOARD-002, AC-DASHBOARD-002)
- แจ้งเมื่อโหลดไม่สำเร็จ: แสดงข้อผิดพลาด ไม่ถือว่าข้อมูลที่โหลดล้มเหลวเป็นผลสำเร็จ (FR-DASHBOARD-003, AC-DASHBOARD-003)

## 2. เทคโนโลยีที่ใช้

| สิ่งที่เลือก | มาจาก | หมายเหตุ |
|---|---|---|
| React / JavaScript | src.zip | ส่วนติดต่อผู้ใช้ |
| Go / Gin | backend.zip | API ที่เปิดจริง |
| PostgreSQL | migration.go | ข้อมูลระบบหลัก |

## 3. โมเดลข้อมูล

| Entity | ฟิลด์หลัก | รองรับ FR / NFR |
|---|---|---|
| Dashboard | Dashboard: total_equipment, equipment_in_use, equipment_under_repair, equipment_below_minimum, pending_borrow_requests, pending_return_confirmations, pending_repair_tickets, successful_borrows, in_progress_requests | FR-DASHBOARD-001, FR-DASHBOARD-002, FR-DASHBOARD-003 |

## 4. API / หน้าจอ

- `GET /api/v1/dashboard`
- `frontend/src/pages/DashboardPage.jsx`
- `frontend/src/api/dashboardClient.js`
- `backend/internal/handler/dashboard.go`

## 5. ตารางตรวจ Constraints

| ข้อกำหนดใน Constraints ของ spec (ไม่มี Constraint ID ระบุไว้) | ถูกนำไปใช้ที่ไหนใน plan | สถานะ |
|---|---|---|
| ข้อมูลสรุปขึ้นกับบทบาท | โมเดลข้อมูล / หน้าจอ / API ข้างต้น | พบโค้ดที่เกี่ยวข้อง / ยังไม่รันทดสอบ |
| User ใช้ user ID ในการคำนวณ ไม่ใช่สาขา | โมเดลข้อมูล / หน้าจอ / API ข้างต้น | พบโค้ดที่เกี่ยวข้อง / ยังไม่รันทดสอบ |

## 6. แผนทดสอบจาก Acceptance Criteria

| AC ID | ชื่อ test | ทดสอบอย่างไร |
|---|---|---|
| AC-DASHBOARD-001 | TC-DASHBOARD-001 (กรณีทดสอบที่เสนอ) | มีข้อมูลอุปกรณ์และคำขอ; ผู้ดูแลเปิดแดชบอร์ด; ตรวจว่าเห็นจำนวนอุปกรณ์และตัวชี้วัดที่เกี่ยวข้อง |
| AC-DASHBOARD-002 | TC-DASHBOARD-002 (กรณีทดสอบที่เสนอ) | เข้าสู่ระบบด้วย User; เปิดแดชบอร์ด; ตรวจว่าแสดงตัวชี้วัดคำขอของผู้ใช้ตามข้อมูลที่ API คืน |
| AC-DASHBOARD-003 | TC-DASHBOARD-003 (กรณีทดสอบที่เสนอ) | บริการข้อมูลไม่ตอบสนอง; เปิดแดชบอร์ด; ตรวจว่าแสดงข้อผิดพลาด ไม่ถือว่าข้อมูลที่โหลดล้มเหลวเป็นผลสำเร็จ |

## 7. ลำดับงาน

1. ดูภาพรวมสต็อก และตรวจ AC-DASHBOARD-001
2. แสดงข้อมูลตามบทบาท และตรวจ AC-DASHBOARD-002
3. แจ้งเมื่อโหลดไม่สำเร็จ และตรวจ AC-DASHBOARD-003

## 8. สิ่งที่ยังไม่ทำ

- Proposal ต้องการแยกสาขา HQ/โคราช/ระยอง แต่ users ไม่มีฟิลด์สาขาและ service กรองด้วย user ID
- ผลจริงของ Automated Tests แสดงใน test-cases.md; Testcontainers ถูกบล็อกบน Windows; ไม่ได้ใช้ฐานข้อมูลจริง


## Current implementation and verification snapshot

Admin/System Admin receive global metrics; user metrics use authenticated user ID. No branch field/scope was found. UI loading/error tests fail because expected English text is absent; backend role/date/report tests are blocked.

Gap/future work (ยังไม่ถือว่า implement แล้ว): No evidence for HQ/Korat/Rayong branch filtering; keep that as an open requirement, not implemented behavior.

Actual test outcomes are in [test-cases.md](./test-cases.md); test status is independent of implementation status.
