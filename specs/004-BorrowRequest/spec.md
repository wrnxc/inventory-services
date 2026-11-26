# Feature: คำขอเบิก อนุมัติ และคืนอุปกรณ์ (004-BorrowRequest)
Spec ID: SPEC-EASYBUY-004 | Source: Proposal UC-005, UC-007 และ Use Cases ผู้ใช้; `docs/SPEC.md`; `docs/openapi.yaml`; `AGENTS.md` | Status: __________ (รอผู้พัฒนาระบุ) | Updated: 2569-10-14
Depends on: Authentication และสิทธิ์ที่เกี่ยวข้อง | Reviewed by: __________

## Goal
สนับสนุนการทำงานด้านคำขอเบิก อนุมัติ และคืนอุปกรณ์ของระบบจัดการสต็อกอุปกรณ์สำหรับแผนกเซอร์วิส EasyBuy ซึ่งเป็นระบบใช้ภายในองค์กร ไม่ใช่ระบบขายสินค้า

## Scope

### In scope
- สร้างคำขอโดยเลือกอุปกรณ์ได้หนึ่งชิ้นต่อคำขอ
- ป้องกันคำขอใช้งานซ้ำของอุปกรณ์เดียวกัน
- ผู้มีสิทธิ์อนุมัติหรือไม่อนุมัติคำขอ
- ผู้ใช้แจ้งคืนและเจ้าหน้าที่ตรวจรับคืน
- ติดตามสถานะและกำหนดคืนของการเบิกชั่วคราว

### Out of scope
- ฟังก์ชันที่ไม่มีหลักฐานจาก Proposal, docs, Backend หรือภาพ Frontend
- การรับรองผลทดสอบจริงโดยไม่มีผลการรัน

## Constraints
- ผู้ใช้งาน 3 บทบาท: System Admin, Admin และ User; ต้องตรวจสิทธิ์ตามเอกสารและ Backend
- `docs/openapi.yaml` เป็นสัญญา API หลัก; ห้ามสมมติ Endpoint ที่ไม่มีอยู่
- Error response กลาง `{"error":{"code":"...","message":"..."}}`
- PostgreSQL เป็นฐานข้อมูลหลัก และสถานะในฐานข้อมูลใช้ภาษาไทยตาม `AGENTS.md`
- ใช้ partial unique index one_active_borrow_per_equipment ในฐานข้อมูล

## Requirements
- **FR-BORROWREQUEST-001** ระบบต้องสร้างคำขอโดยเลือกอุปกรณ์ได้หนึ่งชิ้นต่อคำขอ
- **FR-BORROWREQUEST-002** ระบบต้องป้องกันคำขอใช้งานซ้ำของอุปกรณ์เดียวกัน
- **FR-BORROWREQUEST-003** ระบบต้องผู้มีสิทธิ์อนุมัติหรือไม่อนุมัติคำขอ
- **FR-BORROWREQUEST-004** ระบบต้องผู้ใช้แจ้งคืนและเจ้าหน้าที่ตรวจรับคืน
- **FR-BORROWREQUEST-005** ระบบต้องติดตามสถานะและกำหนดคืนของการเบิกชั่วคราว

### Alternative Flow Requirement
- ผู้ใช้ค้นหา กรอง ยกเลิก หรือเปลี่ยนตัวเลือกก่อนยืนยันได้เฉพาะขั้นตอนที่ API/Use Case รองรับ
- กรณีไม่มีข้อมูล ระบบต้องแสดงผลว่างหรือข้อความตามสัญญาที่กำหนด โดยไม่สร้างข้อมูลใหม่

### Exception Flow Requirement
- ไม่มีการยืนยันตัวตนหรือไม่มีสิทธิ์: ปฏิเสธการเข้าถึงตาม API contract
- ข้อมูลไม่ถูกต้องหรือขัดกับ business constraint: ปฏิเสธและไม่บันทึกข้อมูลที่ผิดกฎ
- การเชื่อมต่อฐานข้อมูลหรือบริการล้มเหลว: ไม่แสดงว่าทำรายการสำเร็จ

## Quality Requirements
- NFR-SEC-004: ตรวจสอบ Authentication และ Authorization ก่อนเปิดเผยหรือเปลี่ยนข้อมูล
- NFR-DATA-004: รักษาความถูกต้องของข้อมูลด้วย validation และ database constraints ที่เกี่ยวข้อง
- NFR-TRACE-004: ตรวจสอบย้อนกลับได้ด้วยเอกสารและ test evidence; ไม่อ้างว่า tests ผ่านหากยังไม่ได้รัน

## Acceptance Criteria
- [ ] **AC-BORROWREQUEST-001 (FR-BORROWREQUEST-001)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ คำขอเบิก อนุมัติ และคืนอุปกรณ์
  When ดำเนินการตามข้อกำหนด FR-BORROWREQUEST-001
  Then คำขอหนึ่งรายการต้องอ้างอิงอุปกรณ์เพียงหนึ่งชิ้น
- [ ] **AC-BORROWREQUEST-002 (FR-BORROWREQUEST-002)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ คำขอเบิก อนุมัติ และคืนอุปกรณ์
  When ดำเนินการตามข้อกำหนด FR-BORROWREQUEST-002
  Then เมื่อมีสถานะรออนุมัติ/อนุมัติ/รอตรวจรับคืน/เกินกำหนดคืน ต้องปฏิเสธคำขอใหม่
- [ ] **AC-BORROWREQUEST-003 (FR-BORROWREQUEST-003)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ คำขอเบิก อนุมัติ และคืนอุปกรณ์
  When ดำเนินการตามข้อกำหนด FR-BORROWREQUEST-003
  Then การอนุมัติหรือปฏิเสธต้องอัปเดตสถานะที่อนุญาต
- [ ] **AC-BORROWREQUEST-004 (FR-BORROWREQUEST-004)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ คำขอเบิก อนุมัติ และคืนอุปกรณ์
  When ดำเนินการตามข้อกำหนด FR-BORROWREQUEST-004
  Then หลังตรวจรับคืน สถานะคำขอและอุปกรณ์ต้องถูกปรับตามกฎ
- [ ] **AC-BORROWREQUEST-005 (FR-BORROWREQUEST-005)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ คำขอเบิก อนุมัติ และคืนอุปกรณ์
  When ดำเนินการตามข้อกำหนด FR-BORROWREQUEST-005
  Then รายการยืมต้องสามารถตรวจสอบสถานะและวันกำหนดคืนได้

## Assumptions and Open Questions

### Assumptions
- เอกสารนี้ถอดความต้องการจากระบบเดิมและเอกสารโครงงาน ไม่ใช่คำสั่งเพิ่มโค้ดโดยอัตโนมัติ
- Acceptance Criteria ที่ยังไม่ติ๊กหมายถึงยังไม่ได้รับรองด้วยการทดสอบจริง

### Open Questions
- ใช้ partial unique index one_active_borrow_per_equipment ในฐานข้อมูล
- ต้องตรวจสอบ Source Code Frontend และผล Integration Tests ก่อนยืนยันการทำงานแบบ end-to-end

## Traceability
| แหล่งความต้องการ | Requirement | Acceptance Criteria | Test Case |
|---|---|---|---|
| Proposal UC-005, UC-007 และ Use Cases ผู้ใช้ | FR-BORROWREQUEST-001 | AC-BORROWREQUEST-001 | TC-BORROWREQUEST-001 (proposed; not executed) |
| Proposal UC-005, UC-007 และ Use Cases ผู้ใช้ | FR-BORROWREQUEST-002 | AC-BORROWREQUEST-002 | TC-BORROWREQUEST-002 (proposed; not executed) |
| Proposal UC-005, UC-007 และ Use Cases ผู้ใช้ | FR-BORROWREQUEST-003 | AC-BORROWREQUEST-003 | TC-BORROWREQUEST-003 (proposed; not executed) |
| Proposal UC-005, UC-007 และ Use Cases ผู้ใช้ | FR-BORROWREQUEST-004 | AC-BORROWREQUEST-004 | TC-BORROWREQUEST-004 (proposed; not executed) |
| Proposal UC-005, UC-007 และ Use Cases ผู้ใช้ | FR-BORROWREQUEST-005 | AC-BORROWREQUEST-005 | TC-BORROWREQUEST-005 (proposed; not executed) |

**API จาก OpenAPI:** `/api/v1/borrow-requests`, `/api/v1/borrow-requests/{id}`, `/api/v1/borrow-requests/{id}/approve`, `/api/v1/borrow-requests/{id}/confirm-return`, `/api/v1/borrow-requests/{id}/reject`, `/api/v1/borrow-requests/{id}/return`

**ไฟล์ Backend ที่ตรวจพบ:** `backend/internal/handler/borrow.go`, `backend/internal/service/borrow.go`, `backend/internal/repo/borrow.go`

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
