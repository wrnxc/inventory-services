# แผนงานสำหรับ Feature: แจ้งซ่อมและจัดการการซ่อม (004-Repair)

## 1. สรุปแนวทาง

- แจ้งซ่อม: สร้างรายการส่งซ่อม (FR-REPAIRTICKET-001, AC-REPAIRTICKET-001)
- ดูรายการซ่อม: เห็นอุปกรณ์ อาการเสีย และสถานะ (FR-REPAIRTICKET-002, AC-REPAIRTICKET-002)
- อัปเดตสถานะซ่อม: สถานะเปลี่ยนตามขั้นตอนการซ่อม(FR-REPAIRTICKET-003, AC-REPAIRTICKET-003)
- ระบุประเภทการส่งซ่อม: บันทึกข้อมูลการส่งซ่อม หลังจากเช็คประกันแล้ว (FR-REPAIRTICKET-004, AC-REPAIRTICKET-004)

## 2. เทคโนโลยีที่ใช้

| สิ่งที่เลือก | มาจาก | หมายเหตุ |
|---|---|---|
| React สำหรับหน้าการแจ้งซ่อม และรายการแจ้งซ่อม | ทีมเลือก | ใช้แสดงรายการแจ้งซ่อมที่มี และฟอร์มการสร้างรายการแจ้งซ่อม |
| Go / Gin สำหรับดึงรายการแจ้งซ่อม และสร้างรายการแจ้งซ่อม| ทีมเลือก | ใช้คืนข้อมูลการแจ้งซ่อมและสร้างรายการแจ้งซ่อม |
| PostgreSQL | ทีมเลือก | ใช้เก็บข้อมูลรายการแจ้งซ่อม |

## 3. โมเดลข้อมูล

| Entity | ฟิลด์หลัก | รองรับ FR / NFR |
|---|---|---|
| repair_records | repair_records: equipment_id, reporter_id, issue, status, warranty_status, repair_type, repair_provider, repair_note, borrow_record_id | FR-REPAIRTICKET-001, FR-REPAIRTICKET-002, FR-REPAIRTICKET-003, FR-REPAIRTICKET-004 |

## 4. API / หน้าจอ

- `GET /api/v1/repair-tickets`
- `POST /api/v1/repair-tickets`
- `GET /api/v1/repair-tickets/:id`
- `PUT /api/v1/repair-tickets/:id/status`
- `frontend/src/pages/RepairTicketPage.jsx`
- `frontend/src/pages/RepairTicketFormDialog.jsx`
- `frontend/src/api/repairClient.js`
- `backend/internal/handler/repair_ticket.go`

## 5. ตารางตรวจ Constraints

| ข้อกำหนดใน Constraints ของ spec (ไม่มี Constraint ID ระบุไว้) | ถูกนำไปใช้ที่ไหนใน plan | สถานะ |
|---|---|---|
| User แจ้งซ่อม | โมเดลข้อมูล / หน้าจอ / API | ใช้แล้ว |
| Admin/System Admin เปลี่ยนสถานะ | โมเดลข้อมูล / หน้าจอ / API | ใช้แล้ว |
| ไม่เปิดงานซ่อมซ้ำที่ยังซ่อมอยู่ | โมเดลข้อมูล / หน้าจอ / API | ใช้แล้ว |
| อยู่ในประกันคู่กับซ่อมภายนอก หมดประกันคู่กับซ่อมภายใน | โมเดลข้อมูล / หน้าจอ / API | ใช้แล้ว |

## 6. แผนทดสอบจาก Acceptance Criteria

| AC ID | ชื่อ test | ทดสอบอย่างไร |
|---|---|---|
| AC-REPAIRTICKET-001 | TC-REPAIRTICKET-001 | User พบอุปกรณ์มีปัญหา; เลือกอุปกรณ์และระบุอาการเสียแล้วส่ง; ตรวจว่าสร้างรายการสถานะส่งซ่อม |
| AC-REPAIRTICKET-002 | TC-REPAIRTICKET-002 | มีรายการแจ้งซ่อม; เปิดรายการและเลือกรายละเอียด; ตรวจว่าเห็นอุปกรณ์ อาการเสีย และสถานะ |
| AC-REPAIRTICKET-003 | TC-REPAIRTICKET-003 | มีรายการส่งซ่อม; ผู้ดูแลดำเนินการตามขั้นตอนและบันทึกสถานะ; ตรวจว่าสถานะเปลี่ยนตามเส้นทางที่อนุญาต |
| AC-REPAIRTICKET-004 | TC-REPAIRTICKET-004 | ผู้ดูแลตรวจสอบประกันแล้ว; เลือกสถานะประกันและประเภทซ่อม; ตรวจว่าบันทึกข้อมูลที่ถูกต้อง |

## 7. ลำดับงาน

1. แจ้งซ่อม และตรวจ AC-REPAIRTICKET-001
2. ดูรายการซ่อม และตรวจ AC-REPAIRTICKET-002
3. อัปเดตสถานะซ่อม และตรวจ AC-REPAIRTICKET-003
4. ระบุการรับประกัน และตรวจ AC-REPAIRTICKET-004

## 8. สิ่งที่ยังไม่ทำ

- ยังไม่มีข้อมูลจากในไฟล์ที่ import เข้าไป ในส่วนของวันหมดประกัน


