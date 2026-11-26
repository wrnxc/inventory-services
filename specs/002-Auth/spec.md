# Feature: เข้าสู่ระบบและออกจากระบบ (002-Authentication)
Spec ID: SPEC-EASYBUY-002 | Source: Proposal UC-001; `docs/SPEC.md`; `docs/openapi.yaml`; `AGENTS.md` | Status: __________ (รอผู้พัฒนาระบุ) | Updated: 2569-10-14
Depends on: Authentication และสิทธิ์ที่เกี่ยวข้อง | Reviewed by: __________

## Goal
สนับสนุนการทำงานด้านเข้าสู่ระบบและออกจากระบบของระบบจัดการสต็อกอุปกรณ์สำหรับแผนกเซอร์วิส EasyBuy ซึ่งเป็นระบบใช้ภายในองค์กร ไม่ใช่ระบบขายสินค้า

## Scope

### In scope
- ตรวจสอบบัญชีผู้ใช้ก่อนเข้าสู่ระบบ
- ปฏิเสธชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง
- ควบคุมการเข้าถึง API ตามสิทธิ์
- ออกจากระบบ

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
- **FR-AUTHENTICATION-001** ระบบต้องตรวจสอบบัญชีผู้ใช้ก่อนเข้าสู่ระบบ
- **FR-AUTHENTICATION-002** ระบบต้องปฏิเสธชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง
- **FR-AUTHENTICATION-003** ระบบต้องควบคุมการเข้าถึง API ตามสิทธิ์
- **FR-AUTHENTICATION-004** ระบบต้องออกจากระบบ

### Alternative Flow Requirement
- ผู้ใช้ค้นหา กรอง ยกเลิก หรือเปลี่ยนตัวเลือกก่อนยืนยันได้เฉพาะขั้นตอนที่ API/Use Case รองรับ
- กรณีไม่มีข้อมูล ระบบต้องแสดงผลว่างหรือข้อความตามสัญญาที่กำหนด โดยไม่สร้างข้อมูลใหม่

### Exception Flow Requirement
- ไม่มีการยืนยันตัวตนหรือไม่มีสิทธิ์: ปฏิเสธการเข้าถึงตาม API contract
- ข้อมูลไม่ถูกต้องหรือขัดกับ business constraint: ปฏิเสธและไม่บันทึกข้อมูลที่ผิดกฎ
- การเชื่อมต่อฐานข้อมูลหรือบริการล้มเหลว: ไม่แสดงว่าทำรายการสำเร็จ

## Quality Requirements
- NFR-SEC-002: ตรวจสอบ Authentication และ Authorization ก่อนเปิดเผยหรือเปลี่ยนข้อมูล
- NFR-DATA-002: รักษาความถูกต้องของข้อมูลด้วย validation และ database constraints ที่เกี่ยวข้อง
- NFR-TRACE-002: ตรวจสอบย้อนกลับได้ด้วยเอกสารและ test evidence; ไม่อ้างว่า tests ผ่านหากยังไม่ได้รัน

## Acceptance Criteria
- [ ] **AC-AUTHENTICATION-001 (FR-AUTHENTICATION-001)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ เข้าสู่ระบบและออกจากระบบ
  When ดำเนินการตามข้อกำหนด FR-AUTHENTICATION-001
  Then ข้อมูลเข้าสู่ระบบถูกต้องต้องผ่านการตรวจสอบ
- [ ] **AC-AUTHENTICATION-002 (FR-AUTHENTICATION-002)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ เข้าสู่ระบบและออกจากระบบ
  When ดำเนินการตามข้อกำหนด FR-AUTHENTICATION-002
  Then ข้อมูลไม่ถูกต้องต้องไม่เข้าสู่ระบบ
- [ ] **AC-AUTHENTICATION-003 (FR-AUTHENTICATION-003)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ เข้าสู่ระบบและออกจากระบบ
  When ดำเนินการตามข้อกำหนด FR-AUTHENTICATION-003
  Then ผู้ใช้ที่ไม่ได้ยืนยันตัวตนต้องไม่อ่านข้อมูลที่ป้องกัน
- [ ] **AC-AUTHENTICATION-004 (FR-AUTHENTICATION-004)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ เข้าสู่ระบบและออกจากระบบ
  When ดำเนินการตามข้อกำหนด FR-AUTHENTICATION-004
  Then ผู้ใช้เรียก logout แล้วต้องสิ้นสุดการใช้งานตาม contract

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
| Proposal UC-001 | FR-AUTHENTICATION-001 | AC-AUTHENTICATION-001 | TC-AUTHENTICATION-001 (proposed; not executed) |
| Proposal UC-001 | FR-AUTHENTICATION-002 | AC-AUTHENTICATION-002 | TC-AUTHENTICATION-002 (proposed; not executed) |
| Proposal UC-001 | FR-AUTHENTICATION-003 | AC-AUTHENTICATION-003 | TC-AUTHENTICATION-003 (proposed; not executed) |
| Proposal UC-001 | FR-AUTHENTICATION-004 | AC-AUTHENTICATION-004 | TC-AUTHENTICATION-004 (proposed; not executed) |

**API จาก OpenAPI:** `/api/v1/login`, `/api/v1/logout`, `/api/v1/me`

**ไฟล์ Backend ที่ตรวจพบ:** `backend/internal/handler/auth.go`, `backend/internal/handler/auth_test.go`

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
