# แผนงานสำหรับ Feature: คำขอเบิก อนุมัติ และคืนอุปกรณ์ (004-BorrowRequest)

## 1. สรุปแนวทาง
- Reverse engineer จาก Proposal UC-005, UC-007 และ Use Cases ผู้ใช้, `docs/SPEC.md`, `docs/openapi.yaml` และโค้ดที่พบ
- ไม่เปลี่ยน API/DB โดยพลการ และไม่อ้างว่า Feature เสร็จแล้วหากไม่มีหลักฐานทดสอบ

## 2. เทคโนโลยีที่ใช้
| สิ่งที่เลือก | มาจาก | หมายเหตุ |
|---|---|---|
| React + Tailwind | `AGENTS.md` และ Proposal | Frontend source ไม่ได้แนบมา; ภาพใช้ยืนยัน UI บางส่วน |
| Go + Gin | `AGENTS.md` และ Backend | Handler / Service / Repo |
| PostgreSQL | `AGENTS.md` และ Backend | Database constraints สำคัญ |
| OpenAPI | `docs/openapi.yaml` | Contract เป็นแหล่งอ้างอิง API |

## 3. โมเดลข้อมูล
| Entity / ส่วนข้อมูล | ฟิลด์หรือข้อมูลสำคัญ | รองรับ FR / NFR |
|---|---|---|
| คำขอเบิก อนุมัติ และคืนอุปกรณ์ | ตรวจสอบ field ที่ใช้จริงจาก schema และ handler ก่อนพัฒนา | FR-BORROWREQUEST-001, FR-BORROWREQUEST-002, FR-BORROWREQUEST-003, FR-BORROWREQUEST-004, FR-BORROWREQUEST-005 |

## 4. API / หน้าจอ
- `/api/v1/borrow-requests` — endpoint ที่พบใน OpenAPI; ตรวจสอบ method/schema ในต้นฉบับ
- `/api/v1/borrow-requests/{id}` — endpoint ที่พบใน OpenAPI; ตรวจสอบ method/schema ในต้นฉบับ
- `/api/v1/borrow-requests/{id}/approve` — endpoint ที่พบใน OpenAPI; ตรวจสอบ method/schema ในต้นฉบับ
- `/api/v1/borrow-requests/{id}/confirm-return` — endpoint ที่พบใน OpenAPI; ตรวจสอบ method/schema ในต้นฉบับ
- `/api/v1/borrow-requests/{id}/reject` — endpoint ที่พบใน OpenAPI; ตรวจสอบ method/schema ในต้นฉบับ
- `/api/v1/borrow-requests/{id}/return` — endpoint ที่พบใน OpenAPI; ตรวจสอบ method/schema ในต้นฉบับ

## 5. ตารางตรวจ Constraints
| Constraint ID | ถูกนำไปใช้ที่ไหนใน plan | สถานะ |
|---|---|---|
| C-AUTH | Middleware และสิทธิ์ผู้ใช้ | ต้องยืนยันด้วย tests |
| C-API | `docs/openapi.yaml` | อ้างอิงแล้ว; ยังไม่รัน integration |
| C-DB | Schema และ database constraints | ต้องตรวจตาม Feature |

## 6. แผนทดสอบจาก Acceptance Criteria
| AC ID | ชื่อ test | ทดสอบอย่างไร |
|---|---|---|
| AC-BORROWREQUEST-001 | TC-BORROWREQUEST-001 (proposed) | คำขอหนึ่งรายการต้องอ้างอิงอุปกรณ์เพียงหนึ่งชิ้น |
| AC-BORROWREQUEST-002 | TC-BORROWREQUEST-002 (proposed) | เมื่อมีสถานะรออนุมัติ/อนุมัติ/รอตรวจรับคืน/เกินกำหนดคืน ต้องปฏิเสธคำขอใหม่ |
| AC-BORROWREQUEST-003 | TC-BORROWREQUEST-003 (proposed) | การอนุมัติหรือปฏิเสธต้องอัปเดตสถานะที่อนุญาต |
| AC-BORROWREQUEST-004 | TC-BORROWREQUEST-004 (proposed) | หลังตรวจรับคืน สถานะคำขอและอุปกรณ์ต้องถูกปรับตามกฎ |
| AC-BORROWREQUEST-005 | TC-BORROWREQUEST-005 (proposed) | รายการยืมต้องสามารถตรวจสอบสถานะและวันกำหนดคืนได้ |

## 7. ลำดับงาน
1. ตรวจสอบความสอดคล้องของ Requirement กับ Proposal และ `docs/SPEC.md`
2. ตรวจ API methods, schemas, permission และ error codes ใน OpenAPI
3. ตรวจ Handler, Service, Repo และ schema ที่เกี่ยวข้องกับ Feature
4. ตรวจ Frontend route และหน้าจอที่เกี่ยวข้องเมื่อได้รับ source code
5. เขียนหรือระบุ automated tests ที่พิสูจน์ Acceptance Criteria โดยไม่แก้ tests เพื่อให้ผ่าน
6. รัน Go tests, DB tests และ UI tests แล้วบันทึกผลจริง

## 8. สิ่งที่ยังไม่ทำ
- ใช้ partial unique index one_active_borrow_per_equipment ในฐานข้อมูล
- ยังไม่รับรองว่าผ่านการทดสอบจริง หรือว่าทุก Acceptance Criteria ถูก implement ครบ

### บันทึกสถานะงาน (กรอกภายหลัง)

| งาน | สถานะ | หลักฐาน |
|---|---|---|
| Backend | __________ | __________ |
| Frontend | __________ | __________ |
| Tests | __________ | __________ |
| ตรวจรับ | __________ | __________ |
