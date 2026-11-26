# Feature: จัดการอุปกรณ์และประเภทอุปกรณ์ (003-Equipment)
Spec ID: SPEC-EASYBUY-003 | Source: Proposal UC-004, UC-006, UC-011; `docs/SPEC.md`; `docs/openapi.yaml`; `AGENTS.md` | Status: __________ (รอผู้พัฒนาระบุ) | Updated: 2569-10-14
Depends on: Authentication และสิทธิ์ที่เกี่ยวข้อง | Reviewed by: __________

## Goal
สนับสนุนการทำงานด้านจัดการอุปกรณ์และประเภทอุปกรณ์ของระบบจัดการสต็อกอุปกรณ์สำหรับแผนกเซอร์วิส EasyBuy ซึ่งเป็นระบบใช้ภายในองค์กร ไม่ใช่ระบบขายสินค้า

## Scope

### In scope
- แสดงรายการและค้นหาข้อมูลอุปกรณ์
- เพิ่มอุปกรณ์โดยใช้ Asset Name ไม่ซ้ำ
- แก้ไขข้อมูลและสถานะอุปกรณ์ตามสิทธิ์
- ลบอุปกรณ์ตามเงื่อนไขและสิทธิ์
- อ่านประเภทอุปกรณ์และข้อมูลการรับประกันที่มีอยู่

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
- **FR-EQUIPMENT-001** ระบบต้องแสดงรายการและค้นหาข้อมูลอุปกรณ์
- **FR-EQUIPMENT-002** ระบบต้องเพิ่มอุปกรณ์โดยใช้ Asset Name ไม่ซ้ำ
- **FR-EQUIPMENT-003** ระบบต้องแก้ไขข้อมูลและสถานะอุปกรณ์ตามสิทธิ์
- **FR-EQUIPMENT-004** ระบบต้องลบอุปกรณ์ตามเงื่อนไขและสิทธิ์
- **FR-EQUIPMENT-005** ระบบต้องอ่านประเภทอุปกรณ์และข้อมูลการรับประกันที่มีอยู่

### Alternative Flow Requirement
- ผู้ใช้ค้นหา กรอง ยกเลิก หรือเปลี่ยนตัวเลือกก่อนยืนยันได้เฉพาะขั้นตอนที่ API/Use Case รองรับ
- กรณีไม่มีข้อมูล ระบบต้องแสดงผลว่างหรือข้อความตามสัญญาที่กำหนด โดยไม่สร้างข้อมูลใหม่

### Exception Flow Requirement
- ไม่มีการยืนยันตัวตนหรือไม่มีสิทธิ์: ปฏิเสธการเข้าถึงตาม API contract
- ข้อมูลไม่ถูกต้องหรือขัดกับ business constraint: ปฏิเสธและไม่บันทึกข้อมูลที่ผิดกฎ
- การเชื่อมต่อฐานข้อมูลหรือบริการล้มเหลว: ไม่แสดงว่าทำรายการสำเร็จ

## Quality Requirements
- NFR-SEC-003: ตรวจสอบ Authentication และ Authorization ก่อนเปิดเผยหรือเปลี่ยนข้อมูล
- NFR-DATA-003: รักษาความถูกต้องของข้อมูลด้วย validation และ database constraints ที่เกี่ยวข้อง
- NFR-TRACE-003: ตรวจสอบย้อนกลับได้ด้วยเอกสารและ test evidence; ไม่อ้างว่า tests ผ่านหากยังไม่ได้รัน

## Acceptance Criteria
- [ ] **AC-EQUIPMENT-001 (FR-EQUIPMENT-001)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ จัดการอุปกรณ์และประเภทอุปกรณ์
  When ดำเนินการตามข้อกำหนด FR-EQUIPMENT-001
  Then รายการอุปกรณ์ต้องแสดงตามเงื่อนไขที่รองรับ
- [ ] **AC-EQUIPMENT-002 (FR-EQUIPMENT-002)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ จัดการอุปกรณ์และประเภทอุปกรณ์
  When ดำเนินการตามข้อกำหนด FR-EQUIPMENT-002
  Then Asset Name ซ้ำต้องไม่สามารถบันทึกซ้ำ
- [ ] **AC-EQUIPMENT-003 (FR-EQUIPMENT-003)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ จัดการอุปกรณ์และประเภทอุปกรณ์
  When ดำเนินการตามข้อกำหนด FR-EQUIPMENT-003
  Then ผู้มีสิทธิ์แก้ไขแล้วข้อมูลต้องอัปเดต
- [ ] **AC-EQUIPMENT-004 (FR-EQUIPMENT-004)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ จัดการอุปกรณ์และประเภทอุปกรณ์
  When ดำเนินการตามข้อกำหนด FR-EQUIPMENT-004
  Then การลบต้องผ่าน validation และข้อจำกัดข้อมูล
- [ ] **AC-EQUIPMENT-005 (FR-EQUIPMENT-005)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ จัดการอุปกรณ์และประเภทอุปกรณ์
  When ดำเนินการตามข้อกำหนด FR-EQUIPMENT-005
  Then แสดงข้อมูลประเภทและสถานะรับประกันที่จัดเก็บ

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
| Proposal UC-004, UC-006, UC-011 | FR-EQUIPMENT-001 | AC-EQUIPMENT-001 | TC-EQUIPMENT-001 (proposed; not executed) |
| Proposal UC-004, UC-006, UC-011 | FR-EQUIPMENT-002 | AC-EQUIPMENT-002 | TC-EQUIPMENT-002 (proposed; not executed) |
| Proposal UC-004, UC-006, UC-011 | FR-EQUIPMENT-003 | AC-EQUIPMENT-003 | TC-EQUIPMENT-003 (proposed; not executed) |
| Proposal UC-004, UC-006, UC-011 | FR-EQUIPMENT-004 | AC-EQUIPMENT-004 | TC-EQUIPMENT-004 (proposed; not executed) |
| Proposal UC-004, UC-006, UC-011 | FR-EQUIPMENT-005 | AC-EQUIPMENT-005 | TC-EQUIPMENT-005 (proposed; not executed) |

**API จาก OpenAPI:** `/api/v1/equipment`, `/api/v1/equipment-types`, `/api/v1/equipment/{id}`

**ไฟล์ Backend ที่ตรวจพบ:** `backend/internal/handler/equipment.go`, `backend/internal/service/equipment.go`, `backend/internal/repo/equipment.go`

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
