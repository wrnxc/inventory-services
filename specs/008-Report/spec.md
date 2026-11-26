# Feature: รายงานสรุปสต็อก เบิก–คืน และซ่อม (008-Reports)
Spec ID: SPEC-EASYBUY-008 | Source: Proposal UC-009; `docs/SPEC.md`; `docs/openapi.yaml`; `AGENTS.md` | Status: __________ (รอผู้พัฒนาระบุ) | Updated: 2569-10-14
Depends on: Authentication และสิทธิ์ที่เกี่ยวข้อง | Reviewed by: __________

## Goal
สนับสนุนการทำงานด้านรายงานสรุปสต็อก เบิก–คืน และซ่อมของระบบจัดการสต็อกอุปกรณ์สำหรับแผนกเซอร์วิส EasyBuy ซึ่งเป็นระบบใช้ภายในองค์กร ไม่ใช่ระบบขายสินค้า

## Scope

### In scope
- เรียกข้อมูลรายงานสรุป
- กรองข้อมูลตามเงื่อนไขที่ API รองรับ
- จำกัดการเข้าถึงรายงานตามบทบาท

### Out of scope
- ฟังก์ชันที่ไม่มีหลักฐานจาก Proposal, docs, Backend หรือภาพ Frontend
- การรับรองผลทดสอบจริงโดยไม่มีผลการรัน

## Constraints
- ผู้ใช้งาน 3 บทบาท: System Admin, Admin และ User; ต้องตรวจสิทธิ์ตามเอกสารและ Backend
- `docs/openapi.yaml` เป็นสัญญา API หลัก; ห้ามสมมติ Endpoint ที่ไม่มีอยู่
- Error response กลาง `{"error":{"code":"...","message":"..."}}`
- PostgreSQL เป็นฐานข้อมูลหลัก และสถานะในฐานข้อมูลใช้ภาษาไทยตาม `AGENTS.md`
- ยืนยันรายละเอียดระดับ field และ business constraint กับโค้ดก่อนแก้ระบบ

## Requirements
- **FR-REPORTS-001** ระบบต้องเรียกข้อมูลรายงานสรุป
- **FR-REPORTS-002** ระบบต้องกรองข้อมูลตามเงื่อนไขที่ API รองรับ
- **FR-REPORTS-003** ระบบต้องจำกัดการเข้าถึงรายงานตามบทบาท

### Alternative Flow Requirement
- ผู้ใช้ค้นหา กรอง ยกเลิก หรือเปลี่ยนตัวเลือกก่อนยืนยันได้เฉพาะขั้นตอนที่ API/Use Case รองรับ
- กรณีไม่มีข้อมูล ระบบต้องแสดงผลว่างหรือข้อความตามสัญญาที่กำหนด โดยไม่สร้างข้อมูลใหม่

### Exception Flow Requirement
- ไม่มีการยืนยันตัวตนหรือไม่มีสิทธิ์: ปฏิเสธการเข้าถึงตาม API contract
- ข้อมูลไม่ถูกต้องหรือขัดกับ business constraint: ปฏิเสธและไม่บันทึกข้อมูลที่ผิดกฎ
- การเชื่อมต่อฐานข้อมูลหรือบริการล้มเหลว: ไม่แสดงว่าทำรายการสำเร็จ

## Quality Requirements
- NFR-SEC-008: ตรวจสอบ Authentication และ Authorization ก่อนเปิดเผยหรือเปลี่ยนข้อมูล
- NFR-DATA-008: รักษาความถูกต้องของข้อมูลด้วย validation และ database constraints ที่เกี่ยวข้อง
- NFR-TRACE-008: ตรวจสอบย้อนกลับได้ด้วยเอกสารและ test evidence; ไม่อ้างว่า tests ผ่านหากยังไม่ได้รัน

## Acceptance Criteria
- [ ] **AC-REPORTS-001 (FR-REPORTS-001)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ รายงานสรุปสต็อก เบิก–คืน และซ่อม
  When ดำเนินการตามข้อกำหนด FR-REPORTS-001
  Then ผู้มีสิทธิ์ต้องเรียกผลรายงานได้
- [ ] **AC-REPORTS-002 (FR-REPORTS-002)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ รายงานสรุปสต็อก เบิก–คืน และซ่อม
  When ดำเนินการตามข้อกำหนด FR-REPORTS-002
  Then เงื่อนไขที่ถูกต้องต้องส่งผลต่อข้อมูลรายงาน
- [ ] **AC-REPORTS-003 (FR-REPORTS-003)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ รายงานสรุปสต็อก เบิก–คืน และซ่อม
  When ดำเนินการตามข้อกำหนด FR-REPORTS-003
  Then ผู้ไม่มีสิทธิ์ต้องถูกปฏิเสธ

## Assumptions and Open Questions

### Assumptions
- เอกสารนี้ถอดความต้องการจากระบบเดิมและเอกสารโครงงาน ไม่ใช่คำสั่งเพิ่มโค้ดโดยอัตโนมัติ
- Acceptance Criteria ที่ยังไม่ติ๊กหมายถึงยังไม่ได้รับรองด้วยการทดสอบจริง

### Open Questions
- ตรวจสอบการทำงานจริงกับ Frontend และผลการรันทดสอบก่อนยืนยันว่า implemented ครบ
- ต้องตรวจสอบ Source Code Frontend และผล Integration Tests ก่อนยืนยันการทำงานแบบ end-to-end

## Traceability
| แหล่งความต้องการ | Requirement | Acceptance Criteria | Test Case |
|---|---|---|---|
| Proposal UC-009 | FR-REPORTS-001 | AC-REPORTS-001 | TC-REPORTS-001 (proposed; not executed) |
| Proposal UC-009 | FR-REPORTS-002 | AC-REPORTS-002 | TC-REPORTS-002 (proposed; not executed) |
| Proposal UC-009 | FR-REPORTS-003 | AC-REPORTS-003 | TC-REPORTS-003 (proposed; not executed) |

**API จาก OpenAPI:** `/api/v1/reports`

**ไฟล์ Backend ที่ตรวจพบ:** `backend/internal/handler/report.go`, `backend/internal/service/report.go`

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
