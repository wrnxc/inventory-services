# แผนงานสำหรับ Feature: แดชบอร์ดสรุปข้อมูล (007-Dashboard)

## 1. สรุปแนวทาง
- Reverse engineer จาก Proposal UC-002, UC-003, `docs/SPEC.md`, `docs/openapi.yaml` และโค้ดที่พบ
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
| แดชบอร์ดสรุปข้อมูล | ตรวจสอบ field ที่ใช้จริงจาก schema และ handler ก่อนพัฒนา | FR-DASHBOARD-001, FR-DASHBOARD-002, FR-DASHBOARD-003 |

## 4. API / หน้าจอ
- `/api/v1/dashboard` — endpoint ที่พบใน OpenAPI; ตรวจสอบ method/schema ในต้นฉบับ

## 5. ตารางตรวจ Constraints
| Constraint ID | ถูกนำไปใช้ที่ไหนใน plan | สถานะ |
|---|---|---|
| C-AUTH | Middleware และสิทธิ์ผู้ใช้ | ต้องยืนยันด้วย tests |
| C-API | `docs/openapi.yaml` | อ้างอิงแล้ว; ยังไม่รัน integration |
| C-DB | Schema และ database constraints | ต้องตรวจตาม Feature |

## 6. แผนทดสอบจาก Acceptance Criteria
| AC ID | ชื่อ test | ทดสอบอย่างไร |
|---|---|---|
| AC-DASHBOARD-001 | TC-DASHBOARD-001 (proposed) | ผู้มีสิทธิ์ต้องเรียกข้อมูลสรุปได้ |
| AC-DASHBOARD-002 | TC-DASHBOARD-002 (proposed) | ข้อมูลที่ผู้ใช้เห็นต้องไม่เกินสิทธิ์ |
| AC-DASHBOARD-003 | TC-DASHBOARD-003 (proposed) | ข้อผิดพลาดต้องเป็นรูปแบบ API กลาง |

## 7. ลำดับงาน
1. ตรวจสอบความสอดคล้องของ Requirement กับ Proposal และ `docs/SPEC.md`
2. ตรวจ API methods, schemas, permission และ error codes ใน OpenAPI
3. ตรวจ Handler, Service, Repo และ schema ที่เกี่ยวข้องกับ Feature
4. ตรวจ Frontend route และหน้าจอที่เกี่ยวข้องเมื่อได้รับ source code
5. เขียนหรือระบุ automated tests ที่พิสูจน์ Acceptance Criteria โดยไม่แก้ tests เพื่อให้ผ่าน
6. รัน Go tests, DB tests และ UI tests แล้วบันทึกผลจริง

## 8. สิ่งที่ยังไม่ทำ
- ต้องทดสอบว่า branch filtering ถูกบังคับจริงใน query ไม่ใช่เพียงเอกสาร Proposal
- ยังไม่รับรองว่าผ่านการทดสอบจริง หรือว่าทุก Acceptance Criteria ถูก implement ครบ

### บันทึกสถานะงาน (กรอกภายหลัง)

| งาน | สถานะ | หลักฐาน |
|---|---|---|
| Backend | __________ | __________ |
| Frontend | __________ | __________ |
| Tests | __________ | __________ |
| ตรวจรับ | __________ | __________ |
