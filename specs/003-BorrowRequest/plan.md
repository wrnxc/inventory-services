# แผนงานสำหรับ Feature: เบิกและคืนอุปกรณ์ (003-BorrowRequest)

## 1. สรุปแนวทาง

- สร้างคำขอเบิก: สร้างคำขอหนึ่งชิ้น จากนั้นสถานะจะเป็นรออนุมัติ; กรณีเบิกชั่วคราวจะมีวันคืนที่ต้องระบุ (FR-BORROWREQUEST-001, AC-BORROWREQUEST-001)
- ป้องกันคำขอซ้ำ: ปฏิเสธคำขอซ้ำ (FR-BORROWREQUEST-002, AC-BORROWREQUEST-002)
- พิจารณาคำขอ: สถานะเปลี่ยนตามผลการพิจารณา (FR-BORROWREQUEST-003, AC-BORROWREQUEST-003)
- แจ้งคืนและตรวจรับ: สถานะเปลี่ยนเป็นรอตรวจรับคืน เมื่อผ่านสถานะจะเป็นคืนแล้ว พร้อมอัปเดตสถานะอุปกรณ์ (FR-BORROWREQUEST-004, AC-BORROWREQUEST-004)
- ติดตามกำหนดคืน: สามารถดูวันคืนและสถานะเกินกำหนดคืนแจ้งเตือนที่รายการคำขอเบิก(FR-BORROWREQUEST-005, AC-BORROWREQUEST-005)

## 2. เทคโนโลยีที่ใช้

| สิ่งที่เลือก | มาจาก | หมายเหตุ |
|---|---|---|
| React สำหรับหน้าเบิก คืนอุปกรณ์ | ทีมเลือก | ใช้แสดงรายการเบิก และฟอร์มสร้างคำขอเบิก |
| Go / Gin สำหรับดึงข้อมูลรายการเบิก และสร้างคำขอเบิก| ทีมเลือก | ใช้คืนข้อมูลรายการเบิก และสร้างคำขอเบิก พร้อมอัปเดตสถานะ |
| PostgreSQL | ทีมเลือก | ใช้เก็บข้อมูลรายการคำขอเบิก |

## 3. โมเดลข้อมูล

| Entity | ฟิลด์หลัก | รองรับ FR / NFR |
|---|---|---|
| borrow_records | borrow_records: equipment_id, created_by_user_id, borrower_name, emp_id, department, it_request_no, borrow_type, return_date, status, approved_by, return_submitted_at, returned_at | FR-BORROWREQUEST-001, FR-BORROWREQUEST-002, FR-BORROWREQUEST-003, FR-BORROWREQUEST-004, FR-BORROWREQUEST-005 |

## 4. API / หน้าจอ

- `GET /api/v1/borrow-requests`
- `GET /api/v1/borrow-requests/next-request-no`
- `GET /api/v1/borrow-requests/:id`
- `POST /api/v1/borrow-requests`
- `PUT /api/v1/borrow-requests/:id/approve`
- `PUT /api/v1/borrow-requests/:id/reject`
- `POST /api/v1/borrow-requests/:id/return`
- `PUT /api/v1/borrow-requests/:id/confirm-return`
- `frontend/src/pages/BorrowRequestPage.jsx`
- `frontend/src/pages/BorrowRequestFormDialog.jsx`
- `frontend/src/api/borrowClient.js`
- `backend/internal/handler/borrow.go`

## 5. ตารางตรวจ Constraints

| ข้อกำหนดใน Constraints ของ spec (ไม่มี Constraint ID ระบุไว้) | ถูกนำไปใช้ที่ไหนใน plan | สถานะ |
|---|---|---|
| User สร้างคำขอและแจ้งคืน | โมเดลข้อมูล / หน้าจอ / API | ใช้แล้ว |
| Admin/System Admin อนุมัติและตรวจรับ | โมเดลข้อมูล / หน้าจอ / API | ใช้แล้ว |
| หนึ่งอุปกรณ์มีคำขอที่ยังดำเนินการได้เพียงหนึ่งรายการ | โมเดลข้อมูล / หน้าจอ / API | ใช้แล้ว |
| เบิกชั่วคราวต้องมีวันคืน | โมเดลข้อมูล / หน้าจอ / API | ใช้แล้ว |

## 6. แผนทดสอบจาก Acceptance Criteria

| AC ID | ชื่อ test | ทดสอบอย่างไร |
|---|---|---|
| AC-BORROWREQUEST-001 | TC-BORROWREQUEST-001 | User เลือกอุปกรณ์ในคลัง; ส่งคำขอพร้อมข้อมูลผู้เบิกและประเภทการเบิก; ตรวจว่าสร้างคำขอหนึ่งชิ้น สถานะรออนุมัติ; เบิกชั่วคราวมีวันคืน |
| AC-BORROWREQUEST-002 | TC-BORROWREQUEST-002 | อุปกรณ์มีคำขอรออนุมัติ อนุมัติ รอตรวจรับคืน หรือเกินกำหนดคืน; ส่งคำขอใหม่สำหรับอุปกรณ์เดิม; ตรวจว่าปฏิเสธคำขอซ้ำ |
| AC-BORROWREQUEST-003 | TC-BORROWREQUEST-003 | มีคำขอรออนุมัติ; ผู้ดูแลอนุมัติหรือไม่อนุมัติ; ตรวจว่าสถานะเปลี่ยนตามผลพิจารณา |
| AC-BORROWREQUEST-004 | TC-BORROWREQUEST-004 | มีคำขอเบิกชั่วคราวที่คืนได้; User แจ้งคืนและผู้ดูแลยืนยันรับคืน; ตรวจว่าสถานะเปลี่ยนเป็นรอตรวจรับคืน แล้วคืนแล้ว พร้อมอัปเดตอุปกรณ์ |
| AC-BORROWREQUEST-005 | TC-BORROWREQUEST-005 | มีรายการเบิกชั่วคราว; เปิดรายการคำขอหลังถึงกำหนดคืน; ตรวจว่าเห็นวันคืนและสถานะแจ้งว่าเกินกำหนดคืน |

## 7. ลำดับงาน

1. สร้างคำขอเบิก และตรวจ AC-BORROWREQUEST-001
2. ป้องกันคำขอซ้ำ และตรวจ AC-BORROWREQUEST-002
3. พิจารณาคำขอ และตรวจ AC-BORROWREQUEST-003
4. แจ้งคืนและตรวจรับ และตรวจ AC-BORROWREQUEST-004
5. ติดตามกำหนดคืน และตรวจ AC-BORROWREQUEST-005

## 8. สิ่งที่ยังไม่ทำ

- ยังไม่ได้ทำ validate field form

