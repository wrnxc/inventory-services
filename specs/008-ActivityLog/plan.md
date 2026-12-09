# แผนงานสำหรับ Feature: ประวัติการใช้งาน (008-ActivityLog)

## 1. สรุปแนวทาง

- บันทึกกิจกรรมที่เกิดขึ้นในระบบ: บันทึกผู้กระทำ การกระทำ และเวลา (FR-ACTIVITYLOGS-001, AC-ACTIVITYLOGS-001)
- บันทึกรายละเอียดเพิ่มเติม: รายละเอียดถูกจัดเก็บเป็น JSON (FR-ACTIVITYLOGS-002, AC-ACTIVITYLOGS-002)
- ดูประวัติ: เห็นรายการกิจกรรมและรายละเอียด (FR-ACTIVITYLOGS-003, AC-ACTIVITYLOGS-003)
- ตรวจสอบย้อนหลัง: ยังตรวจสอบผู้กระทำและรายการเดิมได้ (FR-ACTIVITYLOGS-004, AC-ACTIVITYLOGS-004)

## 2. เทคโนโลยีที่ใช้

| สิ่งที่เลือก | มาจาก | หมายเหตุ |
|---|---|---|
| React สำหรับส่วนของการแสดง activity log ในหน้า dashboard | ทีมเลือก | ใช้แสดงส่วนของ activity log |
| Go / Gin ใช้ดึงข้อมูลการกระทำในระบบ | ทีมเลือก | ใช้คืนข้อมูลการบันทึกกิจกรรมในระบบ |
| PostgreSQL | ทีมเลือก | เก็บบันทึกกิจกรรมที่เกิดขึ้นในระบบ |

## 3. โมเดลข้อมูล

| Entity | ฟิลด์หลัก | รองรับ FR / NFR |
|---|---|---|
| activity_logs | activity_logs: user_id, action, resource_type, resource_id, metadata, created_at | FR-ACTIVITYLOGS-001, FR-ACTIVITYLOGS-002, FR-ACTIVITYLOGS-003, FR-ACTIVITYLOGS-004 |

## 4. API / หน้าจอ

- `GET /api/v1/activity-logs`
- `frontend/src/pages/ActivityLogPage.jsx`
- `frontend/src/api/activityLogClient.js`
- `frontend/src/api/activityFormatter.js`
- `backend/internal/handler/repair_ticket.go`

## 5. ตารางตรวจ Constraints

| ข้อกำหนดใน Constraints ของ spec (ไม่มี Constraint ID ระบุไว้) | ถูกนำไปใช้ที่ไหนใน plan | สถานะ |
|---|---|---|
| ประวัติอ้างถึงบัญชีในระบบ | โมเดลข้อมูล / หน้าจอ / API | ใช้แล้ว |

## 6. แผนทดสอบจาก Acceptance Criteria

| AC ID | ชื่อ test | ทดสอบอย่างไร |
|---|---|---|
| AC-ACTIVITYLOGS-001 | TC-ACTIVITYLOGS-001 | มีการทำรายการที่เรียก RecordActivityLog; ดำเนินรายการสำเร็จ; ตรวจว่าบันทึกผู้กระทำ การกระทำและเวลา |
| AC-ACTIVITYLOGS-002 | TC-ACTIVITYLOGS-002 | มีกิจกรรมเกิดขึ้น; บันทึกกิจกรรม; ตรวจว่ารายละเอียดถูกจัดเก็บเป็น JSON |
| AC-ACTIVITYLOGS-003 | TC-ACTIVITYLOGS-003 | มีรายการกิจกรรม; ผู้ดูแลเปิดหน้า dashboard ในส่วนของประวัติการกระทำ; ตรวจว่าเห็นรายการกิจกรรมและรายละเอียด |
| AC-ACTIVITYLOGS-004 | TC-ACTIVITYLOGS-004 | มีประวัติกิจกรรมเดิม; เปิดดูอีกครั้ง; ตรวจว่ายังตรวจสอบผู้กระทำและรายการเดิมได้ |

## 7. ลำดับงาน

1. บันทึกกิจกรรม และตรวจ AC-ACTIVITYLOGS-001
2. บันทึกรายละเอียดเพิ่มเติม และตรวจ AC-ACTIVITYLOGS-002
3. ดูประวัติ และตรวจ AC-ACTIVITYLOGS-003
4. ตรวจสอบย้อนหลัง และตรวจ AC-ACTIVITYLOGS-004

## 8. สิ่งที่ยังไม่ทำ

- ไม่มีการกำหนดระยะเวลาที่เก็บประวัติ
