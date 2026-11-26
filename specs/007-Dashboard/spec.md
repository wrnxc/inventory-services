# Feature: แดชบอร์ดสรุปข้อมูล (007-Dashboard)
Spec ID: SPEC-EASYBUY-007 | Source: Proposal UC-002, UC-003; `docs/SPEC.md`; `docs/openapi.yaml`; `AGENTS.md` | Status: __________ (รอผู้พัฒนาระบุ) | Updated: 2569-10-14
Depends on: Authentication และสิทธิ์ที่เกี่ยวข้อง | Reviewed by: __________

## Goal
สนับสนุนการทำงานด้านแดชบอร์ดสรุปข้อมูลของระบบจัดการสต็อกอุปกรณ์สำหรับแผนกเซอร์วิส EasyBuy ซึ่งเป็นระบบใช้ภายในองค์กร ไม่ใช่ระบบขายสินค้า

## Scope

### In scope
- ดึงข้อมูลสรุปภาพรวมสต็อก
- แสดงข้อมูลสรุปตามบทบาทและขอบเขตสาขาที่กำหนด
- แสดงข้อผิดพลาดเมื่อดึงข้อมูลไม่สำเร็จ

### Out of scope
- ฟังก์ชันที่ไม่มีหลักฐานจาก Proposal, docs, Backend หรือภาพ Frontend
- การรับรองผลทดสอบจริงโดยไม่มีผลการรัน

## Constraints
- ผู้ใช้งาน 3 บทบาท: System Admin, Admin และ User; ต้องตรวจสิทธิ์ตามเอกสารและ Backend
- `docs/openapi.yaml` เป็นสัญญา API หลัก; ห้ามสมมติ Endpoint ที่ไม่มีอยู่
- Error response กลาง `{"error":{"code":"...","message":"..."}}`
- PostgreSQL เป็นฐานข้อมูลหลัก และสถานะในฐานข้อมูลใช้ภาษาไทยตาม `AGENTS.md`
- ต้องทดสอบว่า branch filtering ถูกบังคับจริงใน query ไม่ใช่เพียงเอกสาร Proposal

## Requirements
- **FR-DASHBOARD-001** ระบบต้องดึงข้อมูลสรุปภาพรวมสต็อก
- **FR-DASHBOARD-002** ระบบต้องแสดงข้อมูลสรุปตามบทบาทและขอบเขตสาขาที่กำหนด
- **FR-DASHBOARD-003** ระบบต้องแสดงข้อผิดพลาดเมื่อดึงข้อมูลไม่สำเร็จ

### Alternative Flow Requirement
- ผู้ใช้ค้นหา กรอง ยกเลิก หรือเปลี่ยนตัวเลือกก่อนยืนยันได้เฉพาะขั้นตอนที่ API/Use Case รองรับ
- กรณีไม่มีข้อมูล ระบบต้องแสดงผลว่างหรือข้อความตามสัญญาที่กำหนด โดยไม่สร้างข้อมูลใหม่

### Exception Flow Requirement
- ไม่มีการยืนยันตัวตนหรือไม่มีสิทธิ์: ปฏิเสธการเข้าถึงตาม API contract
- ข้อมูลไม่ถูกต้องหรือขัดกับ business constraint: ปฏิเสธและไม่บันทึกข้อมูลที่ผิดกฎ
- การเชื่อมต่อฐานข้อมูลหรือบริการล้มเหลว: ไม่แสดงว่าทำรายการสำเร็จ

## Quality Requirements
- NFR-SEC-007: ตรวจสอบ Authentication และ Authorization ก่อนเปิดเผยหรือเปลี่ยนข้อมูล
- NFR-DATA-007: รักษาความถูกต้องของข้อมูลด้วย validation และ database constraints ที่เกี่ยวข้อง
- NFR-TRACE-007: ตรวจสอบย้อนกลับได้ด้วยเอกสารและ test evidence; ไม่อ้างว่า tests ผ่านหากยังไม่ได้รัน

## Acceptance Criteria
- [ ] **AC-DASHBOARD-001 (FR-DASHBOARD-001)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ แดชบอร์ดสรุปข้อมูล
  When ดำเนินการตามข้อกำหนด FR-DASHBOARD-001
  Then ผู้มีสิทธิ์ต้องเรียกข้อมูลสรุปได้
- [ ] **AC-DASHBOARD-002 (FR-DASHBOARD-002)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ แดชบอร์ดสรุปข้อมูล
  When ดำเนินการตามข้อกำหนด FR-DASHBOARD-002
  Then ข้อมูลที่ผู้ใช้เห็นต้องไม่เกินสิทธิ์
- [ ] **AC-DASHBOARD-003 (FR-DASHBOARD-003)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ แดชบอร์ดสรุปข้อมูล
  When ดำเนินการตามข้อกำหนด FR-DASHBOARD-003
  Then ข้อผิดพลาดต้องเป็นรูปแบบ API กลาง

## Assumptions and Open Questions

### Assumptions
- เอกสารนี้ถอดความต้องการจากระบบเดิมและเอกสารโครงงาน ไม่ใช่คำสั่งเพิ่มโค้ดโดยอัตโนมัติ
- Acceptance Criteria ที่ยังไม่ติ๊กหมายถึงยังไม่ได้รับรองด้วยการทดสอบจริง

### Open Questions
- ต้องทดสอบว่า branch filtering ถูกบังคับจริงใน query ไม่ใช่เพียงเอกสาร Proposal
- ต้องตรวจสอบ Source Code Frontend และผล Integration Tests ก่อนยืนยันการทำงานแบบ end-to-end

## Traceability
| แหล่งความต้องการ | Requirement | Acceptance Criteria | Test Case |
|---|---|---|---|
| Proposal UC-002, UC-003 | FR-DASHBOARD-001 | AC-DASHBOARD-001 | TC-DASHBOARD-001 (proposed; not executed) |
| Proposal UC-002, UC-003 | FR-DASHBOARD-002 | AC-DASHBOARD-002 | TC-DASHBOARD-002 (proposed; not executed) |
| Proposal UC-002, UC-003 | FR-DASHBOARD-003 | AC-DASHBOARD-003 | TC-DASHBOARD-003 (proposed; not executed) |

**API จาก OpenAPI:** `/api/v1/dashboard`

**ไฟล์ Backend ที่ตรวจพบ:** `backend/internal/handler/dashboard.go`, `backend/internal/service/dashboard.go`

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
