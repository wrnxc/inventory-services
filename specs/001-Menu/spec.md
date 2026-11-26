# Feature: เมนูหลักและการนำทาง (001-Menu)
Spec ID: SPEC-EASYBUY-001 | Source: ภาพ Frontend; `docs/SPEC.md`; `docs/openapi.yaml`; `AGENTS.md` | Status: __________ (รอผู้พัฒนาระบุ) | Updated: 2569-10-14
Depends on: Authentication และสิทธิ์ที่เกี่ยวข้อง | Reviewed by: __________

## Goal
สนับสนุนการทำงานด้านเมนูหลักและการนำทางของระบบจัดการสต็อกอุปกรณ์สำหรับแผนกเซอร์วิส EasyBuy ซึ่งเป็นระบบใช้ภายในองค์กร ไม่ใช่ระบบขายสินค้า

## Scope

### In scope
- แสดงเมนู Dashboard, อุปกรณ์, เบิก–คืน, แจ้งซ่อม ตามภาพหน้าจอ
- แสดงเมนูที่เลือกด้วยสถานะ Active
- แสดงชื่อหน้าปัจจุบันและข้อมูลบัญชีใน Header
- แสดงไอคอนแจ้งเตือนและทางออกจากระบบ

### Out of scope
- ฟังก์ชันที่ไม่มีหลักฐานจาก Proposal, docs, Backend หรือภาพ Frontend
- การรับรองผลทดสอบจริงโดยไม่มีผลการรัน

## Constraints
- ผู้ใช้งาน 3 บทบาท: System Admin, Admin และ User; ต้องตรวจสิทธิ์ตามเอกสารและ Backend
- `docs/openapi.yaml` เป็นสัญญา API หลัก; ห้ามสมมติ Endpoint ที่ไม่มีอยู่
- Error response กลาง `{"error":{"code":"...","message":"..."}}`
- PostgreSQL เป็นฐานข้อมูลหลัก และสถานะในฐานข้อมูลใช้ภาษาไทยตาม `AGENTS.md`
- ยังไม่ได้รับ source code frontend จึงยืนยันเส้นทาง URL และ permission-based menu ไม่ได้

## Requirements
- **FR-MENU-001** ระบบต้องแสดงเมนู Dashboard, อุปกรณ์, เบิก–คืน, แจ้งซ่อม ตามภาพหน้าจอ
- **FR-MENU-002** ระบบต้องแสดงเมนูที่เลือกด้วยสถานะ Active
- **FR-MENU-003** ระบบต้องแสดงชื่อหน้าปัจจุบันและข้อมูลบัญชีใน Header
- **FR-MENU-004** ระบบต้องแสดงไอคอนแจ้งเตือนและทางออกจากระบบ

### Alternative Flow Requirement
- ผู้ใช้ค้นหา กรอง ยกเลิก หรือเปลี่ยนตัวเลือกก่อนยืนยันได้เฉพาะขั้นตอนที่ API/Use Case รองรับ
- กรณีไม่มีข้อมูล ระบบต้องแสดงผลว่างหรือข้อความตามสัญญาที่กำหนด โดยไม่สร้างข้อมูลใหม่

### Exception Flow Requirement
- ไม่มีการยืนยันตัวตนหรือไม่มีสิทธิ์: ปฏิเสธการเข้าถึงตาม API contract
- ข้อมูลไม่ถูกต้องหรือขัดกับ business constraint: ปฏิเสธและไม่บันทึกข้อมูลที่ผิดกฎ
- การเชื่อมต่อฐานข้อมูลหรือบริการล้มเหลว: ไม่แสดงว่าทำรายการสำเร็จ

## Quality Requirements
- NFR-SEC-001: ตรวจสอบ Authentication และ Authorization ก่อนเปิดเผยหรือเปลี่ยนข้อมูล
- NFR-DATA-001: รักษาความถูกต้องของข้อมูลด้วย validation และ database constraints ที่เกี่ยวข้อง
- NFR-TRACE-001: ตรวจสอบย้อนกลับได้ด้วยเอกสารและ test evidence; ไม่อ้างว่า tests ผ่านหากยังไม่ได้รัน

## Acceptance Criteria
- [ ] **AC-MENU-001 (FR-MENU-001)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ เมนูหลักและการนำทาง
  When ดำเนินการตามข้อกำหนด FR-MENU-001
  Then เมื่อผู้ใช้เข้าสู่หน้าระบบ ต้องเห็นเมนูหลักที่ปรากฏในภาพ
- [ ] **AC-MENU-002 (FR-MENU-002)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ เมนูหลักและการนำทาง
  When ดำเนินการตามข้อกำหนด FR-MENU-002
  Then เมื่ออยู่หน้าแจ้งซ่อม เมนูแจ้งซ่อมต้องแสดงสถานะเลือก
- [ ] **AC-MENU-003 (FR-MENU-003)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ เมนูหลักและการนำทาง
  When ดำเนินการตามข้อกำหนด FR-MENU-003
  Then เมื่อเปิดหน้าแจ้งซ่อม ต้องแสดงชื่อหน้าและผู้ใช้
- [ ] **AC-MENU-004 (FR-MENU-004)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ เมนูหลักและการนำทาง
  When ดำเนินการตามข้อกำหนด FR-MENU-004
  Then ต้องเห็นไอคอนกระดิ่งและออกจากระบบ โดยยังไม่ยืนยันว่ากระดิ่งทำงาน

## Assumptions and Open Questions

### Assumptions
- เอกสารนี้ถอดความต้องการจากระบบเดิมและเอกสารโครงงาน ไม่ใช่คำสั่งเพิ่มโค้ดโดยอัตโนมัติ
- Acceptance Criteria ที่ยังไม่ติ๊กหมายถึงยังไม่ได้รับรองด้วยการทดสอบจริง

### Open Questions
- ยังไม่ได้รับ source code frontend จึงยืนยันเส้นทาง URL และ permission-based menu ไม่ได้
- ต้องตรวจสอบ Source Code Frontend และผล Integration Tests ก่อนยืนยันการทำงานแบบ end-to-end

### Resolved Decisions
- จัด Menu เป็น Feature แยกตามตัวอย่างอาจารย์ เพราะมีหลักฐานภาพ Sidebar ของ Frontend
- ไอคอนกระดิ่งไม่ใช่หลักฐานว่า Notification API ใช้งานได้แล้ว

## Traceability
| แหล่งความต้องการ | Requirement | Acceptance Criteria | Test Case |
|---|---|---|---|
| ภาพ Frontend | FR-MENU-001 | AC-MENU-001 | TC-MENU-001 (proposed; not executed) |
| ภาพ Frontend | FR-MENU-002 | AC-MENU-002 | TC-MENU-002 (proposed; not executed) |
| ภาพ Frontend | FR-MENU-003 | AC-MENU-003 | TC-MENU-003 (proposed; not executed) |
| ภาพ Frontend | FR-MENU-004 | AC-MENU-004 | TC-MENU-004 (proposed; not executed) |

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
