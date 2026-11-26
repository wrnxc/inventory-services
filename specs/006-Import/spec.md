# Feature: นำเข้าข้อมูลอุปกรณ์ (006-Import)
Spec ID: SPEC-EASYBUY-006 | Source: Proposal UC-010; `docs/SPEC.md`; `docs/openapi.yaml`; `AGENTS.md` | Status: __________ (รอผู้พัฒนาระบุ) | Updated: 2569-10-14
Depends on: Authentication และสิทธิ์ที่เกี่ยวข้อง | Reviewed by: __________

## Goal
สนับสนุนการทำงานด้านนำเข้าข้อมูลอุปกรณ์ของระบบจัดการสต็อกอุปกรณ์สำหรับแผนกเซอร์วิส EasyBuy ซึ่งเป็นระบบใช้ภายในองค์กร ไม่ใช่ระบบขายสินค้า

## Scope

### In scope
- รองรับไฟล์นำเข้า `.csv` และ `.xlsx` ตาม Backend Handler และ Service
- ตรวจสอบข้อมูลไฟล์ก่อนนำเข้า
- แสดงผล Preview ก่อนยืนยันนำเข้า
- นำเข้าข้อมูลที่ผ่านการตรวจสอบ
- ตรวจสอบประวัติการนำเข้า

### Out of scope
- ฟังก์ชันที่ไม่มีหลักฐานจาก Proposal, docs, Backend หรือภาพ Frontend
- การรับรองผลทดสอบจริงโดยไม่มีผลการรัน

## Constraints
- ผู้ใช้งาน 3 บทบาท: System Admin, Admin และ User; ต้องตรวจสิทธิ์ตามเอกสารและ Backend
- `docs/openapi.yaml` เป็นสัญญา API หลัก; ห้ามสมมติ Endpoint ที่ไม่มีอยู่
- Error response กลาง `{"error":{"code":"...","message":"..."}}`
- PostgreSQL เป็นฐานข้อมูลหลัก และสถานะในฐานข้อมูลใช้ภาษาไทยตาม `AGENTS.md`
- Backend Import รองรับไฟล์ `.csv` และ `.xlsx` (ตรวจพบใน `handler/import.go` และ `service/import.go`); ตรวจความสอดคล้องของ OpenAPI กับโค้ดแยกต่างหาก

## Requirements
- **FR-IMPORT-001** ระบบต้องรับไฟล์ `.csv` และ `.xlsx` และตรวจสอบประเภทไฟล์และข้อมูลก่อนนำเข้า
- **FR-IMPORT-002** ระบบต้องแสดงผล Preview ก่อนยืนยันนำเข้า
- **FR-IMPORT-003** ระบบต้องนำเข้าข้อมูลที่ผ่านการตรวจสอบ
- **FR-IMPORT-004** ระบบต้องตรวจสอบประวัติการนำเข้า

### Alternative Flow Requirement
- ผู้ใช้ค้นหา กรอง ยกเลิก หรือเปลี่ยนตัวเลือกก่อนยืนยันได้เฉพาะขั้นตอนที่ API/Use Case รองรับ
- กรณีไม่มีข้อมูล ระบบต้องแสดงผลว่างหรือข้อความตามสัญญาที่กำหนด โดยไม่สร้างข้อมูลใหม่

### Exception Flow Requirement
- ไม่มีการยืนยันตัวตนหรือไม่มีสิทธิ์: ปฏิเสธการเข้าถึงตาม API contract
- ข้อมูลไม่ถูกต้องหรือขัดกับ business constraint: ปฏิเสธและไม่บันทึกข้อมูลที่ผิดกฎ
- การเชื่อมต่อฐานข้อมูลหรือบริการล้มเหลว: ไม่แสดงว่าทำรายการสำเร็จ

## Quality Requirements
- NFR-SEC-006: ตรวจสอบ Authentication และ Authorization ก่อนเปิดเผยหรือเปลี่ยนข้อมูล
- NFR-DATA-006: รักษาความถูกต้องของข้อมูลด้วย validation และ database constraints ที่เกี่ยวข้อง
- NFR-TRACE-006: ตรวจสอบย้อนกลับได้ด้วยเอกสารและ test evidence; ไม่อ้างว่า tests ผ่านหากยังไม่ได้รัน

## Acceptance Criteria
- [ ] **AC-IMPORT-001 (FR-IMPORT-001)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ นำเข้าข้อมูลอุปกรณ์
  When ดำเนินการตามข้อกำหนด FR-IMPORT-001
  Then ไฟล์ `.csv` และ `.xlsx` ที่ถูกต้องต้องเข้าสู่ขั้นตอนตรวจสอบข้อมูลได้ และไฟล์ประเภทอื่นต้องได้รับผล validation
- [ ] **AC-IMPORT-002 (FR-IMPORT-002)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ นำเข้าข้อมูลอุปกรณ์
  When ดำเนินการตามข้อกำหนด FR-IMPORT-002
  Then ข้อมูล Preview ต้องแสดงผลก่อนบันทึก
- [ ] **AC-IMPORT-003 (FR-IMPORT-003)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ นำเข้าข้อมูลอุปกรณ์
  When ดำเนินการตามข้อกำหนด FR-IMPORT-003
  Then ข้อมูลถูกต้องต้องถูกบันทึกโดยไม่ละเมิดข้อกำหนด Asset Name
- [ ] **AC-IMPORT-004 (FR-IMPORT-004)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ นำเข้าข้อมูลอุปกรณ์
  When ดำเนินการตามข้อกำหนด FR-IMPORT-004
  Then รายการนำเข้าที่เกิดขึ้นต้องเรียกดูได้

## Assumptions and Open Questions

### Assumptions
- เอกสารนี้ถอดความต้องการจากระบบเดิมและเอกสารโครงงาน ไม่ใช่คำสั่งเพิ่มโค้ดโดยอัตโนมัติ
- Acceptance Criteria ที่ยังไม่ติ๊กหมายถึงยังไม่ได้รับรองด้วยการทดสอบจริง

### Open Questions
- Backend Import รองรับไฟล์ `.csv` และ `.xlsx` (ตรวจพบใน `handler/import.go` และ `service/import.go`); ตรวจความสอดคล้องของ OpenAPI กับโค้ดแยกต่างหาก
- ต้องตรวจสอบ Source Code Frontend และผล Integration Tests ก่อนยืนยันการทำงานแบบ end-to-end

## Traceability
| แหล่งความต้องการ | Requirement | Acceptance Criteria | Test Case |
|---|---|---|---|
| Proposal UC-010 | FR-IMPORT-001 | AC-IMPORT-001 | TC-IMPORT-001 (proposed; ผลรัน: ________) |
| Proposal UC-010 | FR-IMPORT-002 | AC-IMPORT-002 | TC-IMPORT-002 (proposed; not executed) |
| Proposal UC-010 | FR-IMPORT-003 | AC-IMPORT-003 | TC-IMPORT-003 (proposed; not executed) |
| Proposal UC-010 | FR-IMPORT-004 | AC-IMPORT-004 | TC-IMPORT-004 (proposed; not executed) |

**API จาก OpenAPI:** `/api/v1/import`

**ไฟล์ Backend ที่ตรวจพบ:** `backend/internal/handler/import.go`, `backend/internal/service/import.go`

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
