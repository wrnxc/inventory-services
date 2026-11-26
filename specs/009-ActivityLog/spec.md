# Feature: ประวัติการใช้งานระบบ (009-ActivityLogs)
Spec ID: SPEC-EASYBUY-009 | Source: Proposal ขอบเขต System Admin/Admin; `docs/SPEC.md`; `docs/openapi.yaml`; `AGENTS.md` | Status: __________ (รอผู้พัฒนาระบุ) | Updated: 2569-10-14
Depends on: Authentication และสิทธิ์ที่เกี่ยวข้อง | Reviewed by: __________

## Goal
สนับสนุนการทำงานด้านประวัติการใช้งานระบบของระบบจัดการสต็อกอุปกรณ์สำหรับแผนกเซอร์วิส EasyBuy ซึ่งเป็นระบบใช้ภายในองค์กร ไม่ใช่ระบบขายสินค้า

## Scope

### In scope
- บันทึกกิจกรรมพร้อมผู้ใช้ action และทรัพยากร
- จัดเก็บ metadata ของกิจกรรมเป็น JSON
- ให้ผู้มีสิทธิ์เรียกดูประวัติการใช้งาน
- คงประวัติสำหรับตรวจสอบย้อนหลัง

### Out of scope
- ฟังก์ชันที่ไม่มีหลักฐานจาก Proposal, docs, Backend หรือภาพ Frontend
- การรับรองผลทดสอบจริงโดยไม่มีผลการรัน

## Constraints
- ผู้ใช้งาน 3 บทบาท: System Admin, Admin และ User; ต้องตรวจสิทธิ์ตามเอกสารและ Backend
- `docs/openapi.yaml` เป็นสัญญา API หลัก; ห้ามสมมติ Endpoint ที่ไม่มีอยู่
- Error response กลาง `{"error":{"code":"...","message":"..."}}`
- PostgreSQL เป็นฐานข้อมูลหลัก และสถานะในฐานข้อมูลใช้ภาษาไทยตาม `AGENTS.md`
- ตรวจสอบว่า workflow ใดเรียก RecordActivityLog จริง; การมี service ไม่ยืนยัน coverage ทุก action

## Requirements
- **FR-ACTIVITYLOGS-001** ระบบต้องบันทึกกิจกรรมพร้อมผู้ใช้ action และทรัพยากร
- **FR-ACTIVITYLOGS-002** ระบบต้องจัดเก็บ metadata ของกิจกรรมเป็น JSON
- **FR-ACTIVITYLOGS-003** ระบบต้องให้ผู้มีสิทธิ์เรียกดูประวัติการใช้งาน
- **FR-ACTIVITYLOGS-004** ระบบต้องคงประวัติสำหรับตรวจสอบย้อนหลัง

### Alternative Flow Requirement
- ผู้ใช้ค้นหา กรอง ยกเลิก หรือเปลี่ยนตัวเลือกก่อนยืนยันได้เฉพาะขั้นตอนที่ API/Use Case รองรับ
- กรณีไม่มีข้อมูล ระบบต้องแสดงผลว่างหรือข้อความตามสัญญาที่กำหนด โดยไม่สร้างข้อมูลใหม่

### Exception Flow Requirement
- ไม่มีการยืนยันตัวตนหรือไม่มีสิทธิ์: ปฏิเสธการเข้าถึงตาม API contract
- ข้อมูลไม่ถูกต้องหรือขัดกับ business constraint: ปฏิเสธและไม่บันทึกข้อมูลที่ผิดกฎ
- การเชื่อมต่อฐานข้อมูลหรือบริการล้มเหลว: ไม่แสดงว่าทำรายการสำเร็จ

## Quality Requirements
- NFR-SEC-009: ตรวจสอบ Authentication และ Authorization ก่อนเปิดเผยหรือเปลี่ยนข้อมูล
- NFR-DATA-009: รักษาความถูกต้องของข้อมูลด้วย validation และ database constraints ที่เกี่ยวข้อง
- NFR-TRACE-009: ตรวจสอบย้อนกลับได้ด้วยเอกสารและ test evidence; ไม่อ้างว่า tests ผ่านหากยังไม่ได้รัน

## Acceptance Criteria
- [ ] **AC-ACTIVITYLOGS-001 (FR-ACTIVITYLOGS-001)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ ประวัติการใช้งานระบบ
  When ดำเนินการตามข้อกำหนด FR-ACTIVITYLOGS-001
  Then การบันทึกกิจกรรมต้องสร้างแถวพร้อม user_id/action/resource_type/resource_id
- [ ] **AC-ACTIVITYLOGS-002 (FR-ACTIVITYLOGS-002)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ ประวัติการใช้งานระบบ
  When ดำเนินการตามข้อกำหนด FR-ACTIVITYLOGS-002
  Then metadata ที่บันทึกต้องเป็น JSON ที่ถูกต้อง
- [ ] **AC-ACTIVITYLOGS-003 (FR-ACTIVITYLOGS-003)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ ประวัติการใช้งานระบบ
  When ดำเนินการตามข้อกำหนด FR-ACTIVITYLOGS-003
  Then GET activity-logs ต้องคืนข้อมูลตามสิทธิ์
- [ ] **AC-ACTIVITYLOGS-004 (FR-ACTIVITYLOGS-004)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ ประวัติการใช้งานระบบ
  When ดำเนินการตามข้อกำหนด FR-ACTIVITYLOGS-004
  Then การจัดการข้อมูลผู้ใช้ไม่ควรทำให้ประวัติที่เกี่ยวข้องสูญหาย

## Assumptions and Open Questions

### Assumptions
- เอกสารนี้ถอดความต้องการจากระบบเดิมและเอกสารโครงงาน ไม่ใช่คำสั่งเพิ่มโค้ดโดยอัตโนมัติ
- Acceptance Criteria ที่ยังไม่ติ๊กหมายถึงยังไม่ได้รับรองด้วยการทดสอบจริง

### Open Questions
- ตรวจสอบว่า workflow ใดเรียก RecordActivityLog จริง; การมี service ไม่ยืนยัน coverage ทุก action
- ต้องตรวจสอบ Source Code Frontend และผล Integration Tests ก่อนยืนยันการทำงานแบบ end-to-end

## Traceability
| แหล่งความต้องการ | Requirement | Acceptance Criteria | Test Case |
|---|---|---|---|
| Proposal ขอบเขต System Admin/Admin | FR-ACTIVITYLOGS-001 | AC-ACTIVITYLOGS-001 | TC-ACTIVITYLOGS-001 (proposed; not executed) |
| Proposal ขอบเขต System Admin/Admin | FR-ACTIVITYLOGS-002 | AC-ACTIVITYLOGS-002 | TC-ACTIVITYLOGS-002 (proposed; not executed) |
| Proposal ขอบเขต System Admin/Admin | FR-ACTIVITYLOGS-003 | AC-ACTIVITYLOGS-003 | TC-ACTIVITYLOGS-003 (proposed; not executed) |
| Proposal ขอบเขต System Admin/Admin | FR-ACTIVITYLOGS-004 | AC-ACTIVITYLOGS-004 | TC-ACTIVITYLOGS-004 (proposed; not executed) |

**API จาก OpenAPI:** `/api/v1/activity-logs`

**ไฟล์ Backend ที่ตรวจพบ:** `backend/internal/service/activity_log.go`, `backend/internal/service/activity_log_test.go`

## Changelog
- 2569-10-14: ตรวจเทียบ Proposal, Backend, Docs และ AGENTS.md; จัด Requirements/AC/Traceability ใหม่โดยคงหัวข้อตามอาจารย์

## สถานะการพัฒนาและการทดสอบ (กรอกภายหลัง)

| รายการ | สถานะ / ผลตรวจ | หลักฐานหรือวันที่ |
|---|---|---|
| Backend Implementation | __________ | __________ |
| Frontend Implementation | __________ | __________ |
| Frontend Mockup / UI Checklist | __________ | __________ |
| Backend Automated Tests | __________ | __________ |
| Frontend Automated Tests | __________ | __________ |
| Integration / E2E Tests | __________ | __________ |
| Acceptance Criteria ผ่านจริง | __________ | __________ |

> ช่องว่างสำหรับผู้พัฒนายืนยันภายหลัง ไม่อนุมานว่าเสร็จหรือยังไม่เสร็จจากภาพหน้าจอหรือชื่อไฟล์ Test เพียงอย่างเดียว
