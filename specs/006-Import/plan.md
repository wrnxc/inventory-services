# แผนงานสำหรับ Feature: นำเข้าข้อมูลอุปกรณ์ (006-Import)

## 1. สรุปแนวทาง
- Reverse engineer จาก Proposal UC-010, `docs/SPEC.md`, `docs/openapi.yaml` และโค้ดที่พบ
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
| นำเข้าข้อมูลอุปกรณ์ | ตรวจสอบ field ที่ใช้จริงจาก schema และ handler ก่อนพัฒนา | FR-IMPORT-001, FR-IMPORT-002, FR-IMPORT-003, FR-IMPORT-004 |

## 4. API / หน้าจอ
- Backend รับไฟล์ `.csv` และ `.xlsx` ตาม `handler/import.go` และ `service/import.go`
- `/api/v1/import` — endpoint ที่พบใน OpenAPI; ตรวจสอบ method/schema ในต้นฉบับ

## 5. ตารางตรวจ Constraints
| Constraint ID | ถูกนำไปใช้ที่ไหนใน plan | สถานะ |
|---|---|---|
| C-AUTH | Middleware และสิทธิ์ผู้ใช้ | ต้องยืนยันด้วย tests |
| C-API | `docs/openapi.yaml` | อ้างอิงแล้ว; ยังไม่รัน integration |
| C-DB | Schema และ database constraints | ต้องตรวจตาม Feature |

## 6. แผนทดสอบจาก Acceptance Criteria
| AC ID | ชื่อ test | ทดสอบอย่างไร |
|---|---|---|
| AC-IMPORT-001 | TC-IMPORT-001 (proposed) | ไฟล์ที่ไม่ตรงรูปแบบต้องได้รับผล validation |
| AC-IMPORT-002 | TC-IMPORT-002 (proposed) | ข้อมูล Preview ต้องแสดงผลก่อนบันทึก |
| AC-IMPORT-003 | TC-IMPORT-003 (proposed) | ข้อมูลถูกต้องต้องถูกบันทึกโดยไม่ละเมิดข้อกำหนด Asset Name |
| AC-IMPORT-004 | TC-IMPORT-004 (proposed) | รายการนำเข้าที่เกิดขึ้นต้องเรียกดูได้ |

## 7. ลำดับงาน
1. ตรวจสอบความสอดคล้องของ Requirement กับ Proposal และ `docs/SPEC.md`
2. ตรวจ API methods, schemas, permission และ error codes ใน OpenAPI
3. ตรวจ Handler, Service, Repo และ schema ที่เกี่ยวข้องกับ Feature
4. ตรวจ Frontend route และหน้าจอที่เกี่ยวข้องเมื่อได้รับ source code
5. เขียนหรือระบุ automated tests ที่พิสูจน์ Acceptance Criteria โดยไม่แก้ tests เพื่อให้ผ่าน
6. รัน Go tests, DB tests และ UI tests แล้วบันทึกผลจริง

## 8. สิ่งที่ยังไม่ทำ
- Backend Import รองรับไฟล์ `.csv` และ `.xlsx` (ตรวจพบใน `handler/import.go` และ `service/import.go`); ตรวจความสอดคล้องของ OpenAPI กับโค้ดแยกต่างหาก
- ยังไม่รับรองว่าผ่านการทดสอบจริง หรือว่าทุก Acceptance Criteria ถูก implement ครบ

### บันทึกสถานะงาน (กรอกภายหลัง)

| งาน | สถานะ | หลักฐาน |
|---|---|---|
| Backend | __________ | __________ |
| Frontend | __________ | __________ |
| Tests | __________ | __________ |
| ตรวจรับ | __________ | __________ |
