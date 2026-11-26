# Feature: แจ้งซ่อมและติดตามสถานะ (005-RepairTicket)
Spec ID: SPEC-EASYBUY-005 | Source: Proposal UC-008; `docs/SPEC.md`; `docs/openapi.yaml`; `AGENTS.md` | Status: __________ (รอผู้พัฒนาระบุ) | Updated: 2569-10-14
Depends on: Authentication และสิทธิ์ที่เกี่ยวข้อง | Reviewed by: __________

## Goal
สนับสนุนการทำงานด้านแจ้งซ่อมและติดตามสถานะของระบบจัดการสต็อกอุปกรณ์สำหรับแผนกเซอร์วิส EasyBuy ซึ่งเป็นระบบใช้ภายในองค์กร ไม่ใช่ระบบขายสินค้า

## Scope

### In scope
- สร้างรายการแจ้งซ่อมพร้อมอุปกรณ์และอาการเสีย
- แสดงรายการและรายละเอียดการแจ้งซ่อม
- อัปเดตสถานะการซ่อมตามกฎ
- ตรวจสอบข้อมูลการรับประกันที่เกี่ยวข้อง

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
- **FR-REPAIRTICKET-001** ระบบต้องสร้างรายการแจ้งซ่อมพร้อมอุปกรณ์และอาการเสีย
- **FR-REPAIRTICKET-002** ระบบต้องแสดงรายการและรายละเอียดการแจ้งซ่อม
- **FR-REPAIRTICKET-003** ระบบต้องอัปเดตสถานะการซ่อมตามกฎ
- **FR-REPAIRTICKET-004** ระบบต้องตรวจสอบข้อมูลการรับประกันที่เกี่ยวข้อง

### Alternative Flow Requirement
- ผู้ใช้ค้นหา กรอง ยกเลิก หรือเปลี่ยนตัวเลือกก่อนยืนยันได้เฉพาะขั้นตอนที่ API/Use Case รองรับ
- กรณีไม่มีข้อมูล ระบบต้องแสดงผลว่างหรือข้อความตามสัญญาที่กำหนด โดยไม่สร้างข้อมูลใหม่

### Exception Flow Requirement
- ไม่มีการยืนยันตัวตนหรือไม่มีสิทธิ์: ปฏิเสธการเข้าถึงตาม API contract
- ข้อมูลไม่ถูกต้องหรือขัดกับ business constraint: ปฏิเสธและไม่บันทึกข้อมูลที่ผิดกฎ
- การเชื่อมต่อฐานข้อมูลหรือบริการล้มเหลว: ไม่แสดงว่าทำรายการสำเร็จ

## Quality Requirements
- NFR-SEC-005: ตรวจสอบ Authentication และ Authorization ก่อนเปิดเผยหรือเปลี่ยนข้อมูล
- NFR-DATA-005: รักษาความถูกต้องของข้อมูลด้วย validation และ database constraints ที่เกี่ยวข้อง
- NFR-TRACE-005: ตรวจสอบย้อนกลับได้ด้วยเอกสารและ test evidence; ไม่อ้างว่า tests ผ่านหากยังไม่ได้รัน

## Acceptance Criteria
- [ ] **AC-REPAIRTICKET-001 (FR-REPAIRTICKET-001)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ แจ้งซ่อมและติดตามสถานะ
  When ดำเนินการตามข้อกำหนด FR-REPAIRTICKET-001
  Then ข้อมูลถูกต้องต้องสร้างรายการแจ้งซ่อมได้
- [ ] **AC-REPAIRTICKET-002 (FR-REPAIRTICKET-002)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ แจ้งซ่อมและติดตามสถานะ
  When ดำเนินการตามข้อกำหนด FR-REPAIRTICKET-002
  Then ผู้มีสิทธิ์ต้องอ่านรายละเอียดรายการได้
- [ ] **AC-REPAIRTICKET-003 (FR-REPAIRTICKET-003)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ แจ้งซ่อมและติดตามสถานะ
  When ดำเนินการตามข้อกำหนด FR-REPAIRTICKET-003
  Then เปลี่ยนสถานะได้เฉพาะสถานะที่อนุญาต
- [ ] **AC-REPAIRTICKET-004 (FR-REPAIRTICKET-004)**

  Given ผู้ใช้งานอยู่ในเงื่อนไขของ แจ้งซ่อมและติดตามสถานะ
  When ดำเนินการตามข้อกำหนด FR-REPAIRTICKET-004
  Then เมื่อมีข้อมูลรับประกัน ต้องแสดงหรือใช้ประกอบการจัดการตามที่รองรับ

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
| Proposal UC-008 | FR-REPAIRTICKET-001 | AC-REPAIRTICKET-001 | TC-REPAIRTICKET-001 (proposed; not executed) |
| Proposal UC-008 | FR-REPAIRTICKET-002 | AC-REPAIRTICKET-002 | TC-REPAIRTICKET-002 (proposed; not executed) |
| Proposal UC-008 | FR-REPAIRTICKET-003 | AC-REPAIRTICKET-003 | TC-REPAIRTICKET-003 (proposed; not executed) |
| Proposal UC-008 | FR-REPAIRTICKET-004 | AC-REPAIRTICKET-004 | TC-REPAIRTICKET-004 (proposed; not executed) |

**API จาก OpenAPI:** `/api/v1/repair-tickets`, `/api/v1/repair-tickets/{id}`, `/api/v1/repair-tickets/{id}/status`

**ไฟล์ Backend ที่ตรวจพบ:** `backend/internal/handler/repair_ticket.go`, `backend/internal/service/repair_ticket.go`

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


## Repair workflow (ร่างรออนุมัติ)
- User สร้างรายการสถานะ `ส่งซ่อม` (UI รอตรวจสอบ); อุปกรณ์เสียหาย; ห้ามงานซ่อมซ้ำที่ยังเปิดอยู่
- Admin/System Admin ตรวจสอบประกันด้วยตนเอง: อยู่ในประกัน → ภายนอก, หมดประกัน → ภายใน; บันทึกผู้ให้บริการและหมายเหตุได้
- ส่งซ่อม → กำลังซ่อม → รอส่งคืน → ส่งคืนแล้ว; หรือ กำลังซ่อม → รอพิจารณาเลิกใช้งาน → ซ่อมไม่ได้
- ซ่อมเสร็จ เป็น terminal ของข้อมูลเก่า ไม่แปลงประวัติ; งานกำลังซ่อมเก่าที่ไม่ทราบประกันต้องบันทึกผลก่อนปิดงาน
- ส่งคืนแล้ว: หากรายการเบิกเดิมยังอนุมัติ/เกินกำหนดคืน ให้กำลังใช้งาน; หากไม่มีรายการเบิกค้าง ให้ในคลัง; หากรอตรวจรับคืน ให้ยืนยันรับคืนก่อนปิดงานซ่อม
- การยืนยันรับคืนจากระบบเบิกต้องไม่เปลี่ยนอุปกรณ์ที่ยังซ่อมเป็นในคลัง; การอนุมัติเบิกต้องไม่อนุมัติอุปกรณ์เสียหาย
- ใช้ transaction และ constraint ป้องกันข้อมูลขัดกัน; บันทึก Activity Log ทุก transition; ไม่เพิ่ม Notification
- API เดิม PUT /api/v1/repair-tickets/{id}/status; เพิ่ม warranty_status, repair_type, repair_provider, repair_note; 422 ข้อมูลไม่ถูกต้อง, 409 ข้ามขั้น/ปิดงานแล้ว/ซ้ำ
- Migration เพิ่ม borrow_record_id (nullable FK), warranty_status, repair_type, repair_provider, repair_note, inspected_at, repaired_at, returned_at; ไม่ลบข้อมูลเดิม; ตรวจงานซ้ำก่อนสร้าง partial unique index

### Acceptance criteria เพิ่มเติม (ยังไม่ทดสอบ)
- [ ] ตรวจประกันทั้งสองแบบและปฏิเสธประเภทซ่อมไม่ตรงกัน
- [ ] ปฏิเสธข้ามขั้นและแจ้งซ่อมซ้ำ
- [ ] ส่งคืนแล้วคืนสถานะตามรายการเบิกเดิม
- [ ] ยืนยันเลิกใช้งานและป้องกันเบิกระหว่างซ่อม
- [ ] Dashboard และ Activity Log ถูกต้อง
