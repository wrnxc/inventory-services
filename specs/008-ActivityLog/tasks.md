# งานย่อยสำหรับ Feature: ประวัติการใช้งาน (008-ActivityLog)

- Feature: ประวัติการใช้งาน
- Spec ID: SPEC-ACTIVITY-001
- อ้างอิง: spec.md, plan.md
- วันที่: 2569-12-09

## สรุป

- มี 4 เฟส รวม 4 tasks ตรวจรับตาม Acceptance Criteria

## เฟส 0: 

- ตรวจสอบโมเดลข้อมูลและสิทธิ์ตาม plan.md

## เฟส 1: บันทึกกิจกรรม (AC-ACTIVITYLOGS-001)

### T-01 บันทึกกิจกรรม
- รองรับ: FR-ACTIVITYLOGS-001
- ตรวจด้วย: AC-ACTIVITYLOGS-001, TC-ACTIVITYLOGS-001
- ไฟล์ที่แตะ: `frontend/src/pages/ActivityLogPage.jsx`, `frontend/src/api/activityLogClient.js`, `frontend/src/api/activityFormatter.js`, `backend/internal/handler/repair_ticket.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: บันทึกผู้กระทำ การกระทำ ทรัพยากรและเวลา
- สถานะ: เสร็จ

#### จุดตรวจเฟส 1
- test ที่ต้องผ่านทั้งหมด: TC-ACTIVITYLOGS-001
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีการทำรายการที่เรียก RecordActivityLog; When ดำเนินรายการสำเร็จ; Then บันทึกผู้กระทำ การกระทำ ทรัพยากรและเวลา
- ยังขาด: ไม่มี

## เฟส 2: บันทึกรายละเอียดเพิ่มเติม (AC-ACTIVITYLOGS-002)

### T-02 บันทึกรายละเอียดเพิ่มเติม
- รองรับ: FR-ACTIVITYLOGS-002
- ตรวจด้วย: AC-ACTIVITYLOGS-002, TC-ACTIVITYLOGS-002
- ไฟล์ที่แตะ: `frontend/src/pages/ActivityLogPage.jsx`, `frontend/src/api/activityLogClient.js`, `frontend/src/api/activityFormatter.js`, `backend/internal/handler/repair_ticket.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: รายละเอียดถูกจัดเก็บเป็น JSON
- สถานะ: เสร็จ

#### จุดตรวจเฟส 2
- test ที่ต้องผ่านทั้งหมด: TC-ACTIVITYLOGS-002
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given กิจกรรมมี metadata; When บันทึกกิจกรรม; Then รายละเอียดถูกจัดเก็บเป็น JSON
- ยังขาด: ไม่มี

## เฟส 3: ดูประวัติ (AC-ACTIVITYLOGS-003)

### T-03 ดูประวัติ
- รองรับ: FR-ACTIVITYLOGS-003
- ตรวจด้วย: AC-ACTIVITYLOGS-003, TC-ACTIVITYLOGS-003
- ไฟล์ที่แตะ: `frontend/src/pages/ActivityLogPage.jsx`, `frontend/src/api/activityLogClient.js`, `frontend/src/api/activityFormatter.js`, `backend/internal/handler/repair_ticket.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: เห็นรายการกิจกรรมและรายละเอียด
- สถานะ: Partial — จาก Source Code; ผลทดสอบแยกใน test-cases.md

#### จุดตรวจเฟส 3
- test ที่ต้องผ่านทั้งหมด: TC-ACTIVITYLOGS-003
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีรายการกิจกรรม; When ผู้ดูแลเปิดหน้าประวัติ; Then เห็นรายการกิจกรรมและรายละเอียด
- ยังขาด: ไม่มี

## เฟส 4: ตรวจสอบย้อนหลัง (AC-ACTIVITYLOGS-004)

### T-04 ตรวจสอบย้อนหลัง
- รองรับ: FR-ACTIVITYLOGS-004
- ตรวจด้วย: AC-ACTIVITYLOGS-004, TC-ACTIVITYLOGS-004
- ไฟล์ที่แตะ: `frontend/src/pages/ActivityLogPage.jsx`, `frontend/src/api/activityLogClient.js`, `frontend/src/api/activityFormatter.js`, `backend/internal/handler/repair_ticket.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: ยังตรวจสอบผู้กระทำและรายการเดิมได้
- สถานะ: เสร็จ

#### จุดตรวจเฟส 4
- test ที่ต้องผ่านทั้งหมด: TC-ACTIVITYLOGS-004
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีประวัติกิจกรรมเดิม; When เปิดดูอีกครั้ง; Then ยังตรวจสอบผู้กระทำและรายการเดิมได้
- ยังขาด: ไม่มี

## เฟสสุดท้าย: รอคำตอบ

- เหลือทำหน้าจอรวมประวัติ
