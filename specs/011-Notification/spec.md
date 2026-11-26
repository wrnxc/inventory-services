# Feature: แจ้งเตือนภายในระบบ (011-Notification)
Spec ID: SPEC-EASYBUY-011 | Source: Proposal บทที่ 5.1 Notification Service; `docs/SPEC.md`; `docs/openapi.yaml`; `AGENTS.md` | Status: Requirement documented; implementation not confirmed | Updated: 2569-10-14
Depends on: Authentication และสิทธิ์ที่เกี่ยวข้อง | Reviewed by: __________

## Goal
สนับสนุนการทำงานด้านแจ้งเตือนภายในระบบของระบบจัดการสต็อกอุปกรณ์สำหรับแผนกเซอร์วิส EasyBuy ซึ่งเป็นระบบใช้ภายในองค์กร ไม่ใช่ระบบขายสินค้า

## Scope

### In scope
- แจ้งสถานะคำขอเบิกหรือผลอนุมัติแก่ผู้เกี่ยวข้อง
- แจ้งเหตุการณ์การคืนและใกล้ถึงกำหนดคืน
- แจ้งสถานะการซ่อม
- แจ้งเตือนสต็อกต่ำกว่าขั้นต่ำแก่ผู้ดูแล
- แสดงรายการแจ้งเตือนภายในระบบ

### Out of scope
- ฟังก์ชันที่ไม่มีหลักฐานจาก Proposal, docs, Backend หรือภาพ Frontend
- การรับรองผลทดสอบจริงโดยไม่มีผลการรัน

## Constraints
- ผู้ใช้งาน 3 บทบาท: System Admin, Admin และ User; ต้องตรวจสิทธิ์ตามเอกสารและ Backend
- `docs/openapi.yaml` เป็นสัญญา API หลัก; ห้ามสมมติ Endpoint ที่ไม่มีอยู่
- Error response กลาง `{"error":{"code":"...","message":"..."}}`
- PostgreSQL เป็นฐานข้อมูลหลัก และสถานะในฐานข้อมูลใช้ภาษาไทยตาม `AGENTS.md`
- ยังไม่พบ API หรือ Notification Service เฉพาะใน backend.zip; ทั้งหมดเป็น requirement จาก Proposal/docs ยังไม่ยืนยันว่า implemented

## Requirements
- **FR-NOTIFICATION-001** ระบบต้องแจ้งสถานะคำขอเบิกหรือผลอนุมัติแก่ผู้เกี่ยวข้อง
- **FR-NOTIFICATION-002** ระบบต้องแจ้งเหตุการณ์การคืนและใกล้ถึงกำหนดคืน
- **FR-NOTIFICATION-003** ระบบต้องแจ้งสถานะการซ่อม
- **FR-NOTIFICATION-004** ระบบต้องแจ้งเตือนสต็อกต่ำกว่าขั้นต่ำแก่ผู้ดูแล
- **FR-NOTIFICATION-005** ระบบต้องแสดงรายการแจ้งเตือนภายในระบบ

### Alternative Flow Requirement
- ผู้ใช้ค้นหา กรอง ยกเลิก หรือเปลี่ยนตัวเลือกก่อนยืนยันได้เฉพาะขั้นตอนที่ API/Use Case รองรับ
- กรณีไม่มีข้อมูล ระบบต้องแสดงผลว่างหรือข้อความตามสัญญาที่กำหนด โดยไม่สร้างข้อมูลใหม่

### Exception Flow Requirement
- ไม่มีการยืนยันตัวตนหรือไม่มีสิทธิ์: ปฏิเสธการเข้าถึงตาม API contract
- ข้อมูลไม่ถูกต้องหรือขัดกับ business constraint: ปฏิเสธและไม่บันทึกข้อมูลที่ผิดกฎ
- การเชื่อมต่อฐานข้อมูลหรือบริการล้มเหลว: ไม่แสดงว่าทำรายการสำเร็จ

## Quality Requirements
- NFR-SEC-011: ตรวจสอบ Authentication และ Authorization ก่อนเปิดเผยหรือเปลี่ยนข้อมูล
- NFR-DATA-011: รักษาความถูกต้องของข้อมูลด้วย validation และ database constraints ที่เกี่ยวข้อง
- NFR-TRACE-011: ตรวจสอบย้อนกลับได้ด้วยเอกสารและ test evidence; ไม่อ้างว่า tests ผ่านหากยังไม่ได้รัน

## Acceptance Criteria
- [ ] **AC-NOTIFICATION-001 (FR-NOTIFICATION-001)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ แจ้งเตือนภายในระบบ
  When ดำเนินการตามข้อกำหนด FR-NOTIFICATION-001
  Then เมื่อสถานะคำขอเปลี่ยน ต้องมีรายการแจ้งเตือนสำหรับผู้รับที่กำหนด
- [ ] **AC-NOTIFICATION-002 (FR-NOTIFICATION-002)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ แจ้งเตือนภายในระบบ
  When ดำเนินการตามข้อกำหนด FR-NOTIFICATION-002
  Then เมื่อใกล้กำหนดคืน ต้องมีการแจ้งเตือนตามเงื่อนไขที่กำหนด
- [ ] **AC-NOTIFICATION-003 (FR-NOTIFICATION-003)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ แจ้งเตือนภายในระบบ
  When ดำเนินการตามข้อกำหนด FR-NOTIFICATION-003
  Then เมื่อสถานะการซ่อมเปลี่ยน ผู้เกี่ยวข้องต้องได้รับการแจ้งเตือน
- [ ] **AC-NOTIFICATION-004 (FR-NOTIFICATION-004)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ แจ้งเตือนภายในระบบ
  When ดำเนินการตามข้อกำหนด FR-NOTIFICATION-004
  Then เมื่อสต็อกต่ำกว่าระดับขั้นต่ำ ผู้ดูแลที่กำหนดต้องได้รับแจ้ง
- [ ] **AC-NOTIFICATION-005 (FR-NOTIFICATION-005)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ แจ้งเตือนภายในระบบ
  When ดำเนินการตามข้อกำหนด FR-NOTIFICATION-005
  Then ผู้ใช้ต้องสามารถดูรายการแจ้งเตือนที่เกี่ยวข้องได้

## Assumptions and Open Questions

### Assumptions
- เอกสารนี้ถอดความต้องการจากระบบเดิมและเอกสารโครงงาน ไม่ใช่คำสั่งเพิ่มโค้ดโดยอัตโนมัติ
- Acceptance Criteria ที่ยังไม่ติ๊กหมายถึงยังไม่ได้รับรองด้วยการทดสอบจริง

### Open Questions
- ยังไม่พบ API หรือ Notification Service เฉพาะใน backend.zip; ทั้งหมดเป็น requirement จาก Proposal/docs ยังไม่ยืนยันว่า implemented
- ต้องตรวจสอบ Source Code Frontend และผล Integration Tests ก่อนยืนยันการทำงานแบบ end-to-end

## Traceability
| แหล่งความต้องการ | Requirement | Acceptance Criteria | Test Case |
|---|---|---|---|
| Proposal บทที่ 5.1 Notification Service | FR-NOTIFICATION-001 | AC-NOTIFICATION-001 | TC-NOTIFICATION-001 (proposed; not executed) |
| Proposal บทที่ 5.1 Notification Service | FR-NOTIFICATION-002 | AC-NOTIFICATION-002 | TC-NOTIFICATION-002 (proposed; not executed) |
| Proposal บทที่ 5.1 Notification Service | FR-NOTIFICATION-003 | AC-NOTIFICATION-003 | TC-NOTIFICATION-003 (proposed; not executed) |
| Proposal บทที่ 5.1 Notification Service | FR-NOTIFICATION-004 | AC-NOTIFICATION-004 | TC-NOTIFICATION-004 (proposed; not executed) |
| Proposal บทที่ 5.1 Notification Service | FR-NOTIFICATION-005 | AC-NOTIFICATION-005 | TC-NOTIFICATION-005 (proposed; not executed) |

**API จาก OpenAPI:** ไม่พบ Endpoint เฉพาะที่ยืนยันได้

**ไฟล์ Backend ที่ตรวจพบ:** ไม่พบหลักฐานโค้ดเฉพาะ / ต้องตรวจสอบเพิ่มเติม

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
