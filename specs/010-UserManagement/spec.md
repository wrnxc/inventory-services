# Feature: จัดการบัญชีผู้ใช้งาน (010-UserManagement)
Spec ID: SPEC-EASYBUY-010 | Source: Proposal 3 บทบาทและ RBAC; `docs/SPEC.md`; `docs/openapi.yaml`; `AGENTS.md` | Status: __________ (รอผู้พัฒนาระบุ) | Updated: 2569-10-14
Depends on: Authentication และสิทธิ์ที่เกี่ยวข้อง | Reviewed by: __________

## Goal
สนับสนุนการทำงานด้านจัดการบัญชีผู้ใช้งานของระบบจัดการสต็อกอุปกรณ์สำหรับแผนกเซอร์วิส EasyBuy ซึ่งเป็นระบบใช้ภายในองค์กร ไม่ใช่ระบบขายสินค้า

## Scope

### In scope
- System Admin เรียกดูบัญชีผู้ใช้
- สร้างและแก้ไขข้อมูลบัญชี
- เปลี่ยนสถานะบัญชีแทนการลบประวัติ
- เปลี่ยนรหัสผ่านผ่าน API ที่กำหนด
- ปฏิเสธ Admin/User ที่ไม่มีสิทธิ์จัดการบัญชี

### Out of scope
- ฟังก์ชันที่ไม่มีหลักฐานจาก Proposal, docs, Backend หรือภาพ Frontend
- การรับรองผลทดสอบจริงโดยไม่มีผลการรัน

## Constraints
- ผู้ใช้งาน 3 บทบาท: System Admin, Admin และ User; ต้องตรวจสิทธิ์ตามเอกสารและ Backend
- `docs/openapi.yaml` เป็นสัญญา API หลัก; ห้ามสมมติ Endpoint ที่ไม่มีอยู่
- Error response กลาง `{"error":{"code":"...","message":"..."}}`
- PostgreSQL เป็นฐานข้อมูลหลัก และสถานะในฐานข้อมูลใช้ภาษาไทยตาม `AGENTS.md`
- ตรวจสอบ router wiring ของ endpoint จัดการผู้ใช้กับ OpenAPI ก่อนอ้างว่าเปิดใช้งานจริง

## Requirements
- **FR-USERMANAGEMENT-001** ระบบต้องSystem Admin เรียกดูบัญชีผู้ใช้
- **FR-USERMANAGEMENT-002** ระบบต้องสร้างและแก้ไขข้อมูลบัญชี
- **FR-USERMANAGEMENT-003** ระบบต้องเปลี่ยนสถานะบัญชีแทนการลบประวัติ
- **FR-USERMANAGEMENT-004** ระบบต้องเปลี่ยนรหัสผ่านผ่าน API ที่กำหนด
- **FR-USERMANAGEMENT-005** ระบบต้องปฏิเสธ Admin/User ที่ไม่มีสิทธิ์จัดการบัญชี

### Alternative Flow Requirement
- ผู้ใช้ค้นหา กรอง ยกเลิก หรือเปลี่ยนตัวเลือกก่อนยืนยันได้เฉพาะขั้นตอนที่ API/Use Case รองรับ
- กรณีไม่มีข้อมูล ระบบต้องแสดงผลว่างหรือข้อความตามสัญญาที่กำหนด โดยไม่สร้างข้อมูลใหม่

### Exception Flow Requirement
- ไม่มีการยืนยันตัวตนหรือไม่มีสิทธิ์: ปฏิเสธการเข้าถึงตาม API contract
- ข้อมูลไม่ถูกต้องหรือขัดกับ business constraint: ปฏิเสธและไม่บันทึกข้อมูลที่ผิดกฎ
- การเชื่อมต่อฐานข้อมูลหรือบริการล้มเหลว: ไม่แสดงว่าทำรายการสำเร็จ

## Quality Requirements
- NFR-SEC-010: ตรวจสอบ Authentication และ Authorization ก่อนเปิดเผยหรือเปลี่ยนข้อมูล
- NFR-DATA-010: รักษาความถูกต้องของข้อมูลด้วย validation และ database constraints ที่เกี่ยวข้อง
- NFR-TRACE-010: ตรวจสอบย้อนกลับได้ด้วยเอกสารและ test evidence; ไม่อ้างว่า tests ผ่านหากยังไม่ได้รัน

## Acceptance Criteria
- [ ] **AC-USERMANAGEMENT-001 (FR-USERMANAGEMENT-001)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ จัดการบัญชีผู้ใช้งาน
  When ดำเนินการตามข้อกำหนด FR-USERMANAGEMENT-001
  Then เฉพาะบทบาทที่ได้รับอนุญาตเรียกข้อมูลบัญชีได้
- [ ] **AC-USERMANAGEMENT-002 (FR-USERMANAGEMENT-002)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ จัดการบัญชีผู้ใช้งาน
  When ดำเนินการตามข้อกำหนด FR-USERMANAGEMENT-002
  Then ข้อมูลถูกต้องและมีสิทธิ์ต้องสร้างหรือแก้ไขได้
- [ ] **AC-USERMANAGEMENT-003 (FR-USERMANAGEMENT-003)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ จัดการบัญชีผู้ใช้งาน
  When ดำเนินการตามข้อกำหนด FR-USERMANAGEMENT-003
  Then การปิดบัญชีต้องไม่ทำลายข้อมูลประวัติ
- [ ] **AC-USERMANAGEMENT-004 (FR-USERMANAGEMENT-004)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ จัดการบัญชีผู้ใช้งาน
  When ดำเนินการตามข้อกำหนด FR-USERMANAGEMENT-004
  Then ผู้มีสิทธิ์ต้องเปลี่ยนรหัสผ่านตาม validation
- [ ] **AC-USERMANAGEMENT-005 (FR-USERMANAGEMENT-005)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ จัดการบัญชีผู้ใช้งาน
  When ดำเนินการตามข้อกำหนด FR-USERMANAGEMENT-005
  Then ผู้ไม่มีสิทธิ์ต้องได้รับ 403

## Assumptions and Open Questions

### Assumptions
- เอกสารนี้ถอดความต้องการจากระบบเดิมและเอกสารโครงงาน ไม่ใช่คำสั่งเพิ่มโค้ดโดยอัตโนมัติ
- Acceptance Criteria ที่ยังไม่ติ๊กหมายถึงยังไม่ได้รับรองด้วยการทดสอบจริง

### Open Questions
- ตรวจสอบ router wiring ของ endpoint จัดการผู้ใช้กับ OpenAPI ก่อนอ้างว่าเปิดใช้งานจริง
- ต้องตรวจสอบ Source Code Frontend และผล Integration Tests ก่อนยืนยันการทำงานแบบ end-to-end

## Traceability
| แหล่งความต้องการ | Requirement | Acceptance Criteria | Test Case |
|---|---|---|---|
| Proposal 3 บทบาทและ RBAC | FR-USERMANAGEMENT-001 | AC-USERMANAGEMENT-001 | TC-USERMANAGEMENT-001 (proposed; not executed) |
| Proposal 3 บทบาทและ RBAC | FR-USERMANAGEMENT-002 | AC-USERMANAGEMENT-002 | TC-USERMANAGEMENT-002 (proposed; not executed) |
| Proposal 3 บทบาทและ RBAC | FR-USERMANAGEMENT-003 | AC-USERMANAGEMENT-003 | TC-USERMANAGEMENT-003 (proposed; not executed) |
| Proposal 3 บทบาทและ RBAC | FR-USERMANAGEMENT-004 | AC-USERMANAGEMENT-004 | TC-USERMANAGEMENT-004 (proposed; not executed) |
| Proposal 3 บทบาทและ RBAC | FR-USERMANAGEMENT-005 | AC-USERMANAGEMENT-005 | TC-USERMANAGEMENT-005 (proposed; not executed) |

**API จาก OpenAPI:** `/api/v1/users`, `/api/v1/users/{id}`, `/api/v1/users/{id}/password`, `/api/v1/users/{id}/status`

**ไฟล์ Backend ที่ตรวจพบ:** `backend/internal/handler/user_management_test.go`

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
