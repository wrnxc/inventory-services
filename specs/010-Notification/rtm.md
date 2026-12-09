# RTM: แจ้งเตือนภายในระบบ (011-Notification)

## 1. ตามรอยไปข้างหน้า (requirement ไป โค้ด ไป test)

| ID | AC | task | โค้ด (ไฟล์: ฟังก์ชัน) | test (ผล) | สถานะ |
|---|---|---|---|---|---|
| FR-NOTIFICATION-001 | AC-NOTIFICATION-001 | T-01 | Notification API/service/persistence Not Found; no route in backend/internal/handler/router.go | __ | __ |
| FR-NOTIFICATION-002 | AC-NOTIFICATION-002 | T-02 | Notification scheduler/service Not Found | __ | __ |
| FR-NOTIFICATION-003 | AC-NOTIFICATION-003 | T-03 | Repair notification integration Not Found | __ | __ |
| FR-NOTIFICATION-004 | AC-NOTIFICATION-004 | T-04 | Low-stock notification integration Not Found | __ | __ |
| FR-NOTIFICATION-005 | AC-NOTIFICATION-005 | T-05 | frontend/src/components/containers/Navbar.jsx (bell without onClick); notification API/service Not Found | __ | __ |

หลักฐานไฟล์ทดสอบที่พบใน Feature (ไม่ยืนยันว่าครอบคลุมทุก AC): ไม่พบไฟล์เฉพาะ

## 2. ตามรอยย้อนกลับ (โค้ด ไป requirement)

| โค้ด (ไฟล์: ฟังก์ชัน หรือ endpoint) | อ้าง ID | ตรงกับข้อความใน spec ไหม | หมายเหตุ |
|---|---|---|---|
| frontend/src/components/containers/Navbar.jsx | FR-NOTIFICATION-001, FR-NOTIFICATION-002, FR-NOTIFICATION-003, FR-NOTIFICATION-004, FR-NOTIFICATION-005 | __ | __ |
| frontend/src/layouts/AppLayout.jsx | FR-NOTIFICATION-001, FR-NOTIFICATION-002, FR-NOTIFICATION-003, FR-NOTIFICATION-004, FR-NOTIFICATION-005 | __ | __ |

## 3. ข้อค้นพบ

| F-ID | ชนิด | อยู่ที่ | ขัดกับ | รายละเอียด | ทีมตัดสิน |
|---|---|---|---|---|---|
