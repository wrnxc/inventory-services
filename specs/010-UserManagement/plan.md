# แผนงานสำหรับ Feature: จัดการบัญชีผู้ใช้งาน (010-UserManagement)

## 1. สรุปแนวทาง
- Reverse engineer จาก Proposal 3 บทบาทและ RBAC, `docs/SPEC.md`, `docs/openapi.yaml` และโค้ดที่พบ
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
| จัดการบัญชีผู้ใช้งาน | ตรวจสอบ field ที่ใช้จริงจาก schema และ handler ก่อนพัฒนา | FR-USERMANAGEMENT-001, FR-USERMANAGEMENT-002, FR-USERMANAGEMENT-003, FR-USERMANAGEMENT-004, FR-USERMANAGEMENT-005 |

## 4. API / หน้าจอ
- `/api/v1/users` — endpoint ที่พบใน OpenAPI; ตรวจสอบ method/schema ในต้นฉบับ
- `/api/v1/users/{id}` — endpoint ที่พบใน OpenAPI; ตรวจสอบ method/schema ในต้นฉบับ
- `/api/v1/users/{id}/password` — endpoint ที่พบใน OpenAPI; ตรวจสอบ method/schema ในต้นฉบับ
- `/api/v1/users/{id}/status` — endpoint ที่พบใน OpenAPI; ตรวจสอบ method/schema ในต้นฉบับ

## 5. ตารางตรวจ Constraints
| Constraint ID | ถูกนำไปใช้ที่ไหนใน plan | สถานะ |
|---|---|---|
| C-AUTH | Middleware และสิทธิ์ผู้ใช้ | ต้องยืนยันด้วย tests |
| C-API | `docs/openapi.yaml` | อ้างอิงแล้ว; ยังไม่รัน integration |
| C-DB | Schema และ database constraints | ต้องตรวจตาม Feature |

## 6. แผนทดสอบจาก Acceptance Criteria
| AC ID | ชื่อ test | ทดสอบอย่างไร |
|---|---|---|
| AC-USERMANAGEMENT-001 | TC-USERMANAGEMENT-001 (proposed) | เฉพาะบทบาทที่ได้รับอนุญาตเรียกข้อมูลบัญชีได้ |
| AC-USERMANAGEMENT-002 | TC-USERMANAGEMENT-002 (proposed) | ข้อมูลถูกต้องและมีสิทธิ์ต้องสร้างหรือแก้ไขได้ |
| AC-USERMANAGEMENT-003 | TC-USERMANAGEMENT-003 (proposed) | การปิดบัญชีต้องไม่ทำลายข้อมูลประวัติ |
| AC-USERMANAGEMENT-004 | TC-USERMANAGEMENT-004 (proposed) | ผู้มีสิทธิ์ต้องเปลี่ยนรหัสผ่านตาม validation |
| AC-USERMANAGEMENT-005 | TC-USERMANAGEMENT-005 (proposed) | ผู้ไม่มีสิทธิ์ต้องได้รับ 403 |

## 7. ลำดับงาน
1. ตรวจสอบความสอดคล้องของ Requirement กับ Proposal และ `docs/SPEC.md`
2. ตรวจ API methods, schemas, permission และ error codes ใน OpenAPI
3. ตรวจ Handler, Service, Repo และ schema ที่เกี่ยวข้องกับ Feature
4. ตรวจ Frontend route และหน้าจอที่เกี่ยวข้องเมื่อได้รับ source code
5. เขียนหรือระบุ automated tests ที่พิสูจน์ Acceptance Criteria โดยไม่แก้ tests เพื่อให้ผ่าน
6. รัน Go tests, DB tests และ UI tests แล้วบันทึกผลจริง

## 8. สิ่งที่ยังไม่ทำ
- ตรวจสอบ router wiring ของ endpoint จัดการผู้ใช้กับ OpenAPI ก่อนอ้างว่าเปิดใช้งานจริง
- ยังไม่รับรองว่าผ่านการทดสอบจริง หรือว่าทุก Acceptance Criteria ถูก implement ครบ

### บันทึกสถานะงาน (กรอกภายหลัง)

| งาน | สถานะ | หลักฐาน |
|---|---|---|
| Backend | __________ | __________ |
| Frontend | __________ | __________ |
| Tests | __________ | __________ |
| ตรวจรับ | __________ | __________ |
