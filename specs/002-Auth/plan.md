# แผนงานสำหรับ Feature: เข้าสู่ระบบและออกจากระบบ (002-Authentication)

## 1. สรุปแนวทาง
- Reverse engineer จาก Proposal UC-001, `docs/SPEC.md`, `docs/openapi.yaml` และโค้ดที่พบ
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
| เข้าสู่ระบบและออกจากระบบ | ตรวจสอบ field ที่ใช้จริงจาก schema และ handler ก่อนพัฒนา | FR-AUTHENTICATION-001, FR-AUTHENTICATION-002, FR-AUTHENTICATION-003, FR-AUTHENTICATION-004 |

## 4. API / หน้าจอ
- `/api/v1/login` — endpoint ที่พบใน OpenAPI; ตรวจสอบ method/schema ในต้นฉบับ
- `/api/v1/logout` — endpoint ที่พบใน OpenAPI; ตรวจสอบ method/schema ในต้นฉบับ
- `/api/v1/me` — endpoint ที่พบใน OpenAPI; ตรวจสอบ method/schema ในต้นฉบับ

## 5. ตารางตรวจ Constraints
| Constraint ID | ถูกนำไปใช้ที่ไหนใน plan | สถานะ |
|---|---|---|
| C-AUTH | Middleware และสิทธิ์ผู้ใช้ | ต้องยืนยันด้วย tests |
| C-API | `docs/openapi.yaml` | อ้างอิงแล้ว; ยังไม่รัน integration |
| C-DB | Schema และ database constraints | ต้องตรวจตาม Feature |

## 6. แผนทดสอบจาก Acceptance Criteria
| AC ID | ชื่อ test | ทดสอบอย่างไร |
|---|---|---|
| AC-AUTHENTICATION-001 | TC-AUTHENTICATION-001 (proposed) | ข้อมูลเข้าสู่ระบบถูกต้องต้องผ่านการตรวจสอบ |
| AC-AUTHENTICATION-002 | TC-AUTHENTICATION-002 (proposed) | ข้อมูลไม่ถูกต้องต้องไม่เข้าสู่ระบบ |
| AC-AUTHENTICATION-003 | TC-AUTHENTICATION-003 (proposed) | ผู้ใช้ที่ไม่ได้ยืนยันตัวตนต้องไม่อ่านข้อมูลที่ป้องกัน |
| AC-AUTHENTICATION-004 | TC-AUTHENTICATION-004 (proposed) | ผู้ใช้เรียก logout แล้วต้องสิ้นสุดการใช้งานตาม contract |

## 7. ลำดับงาน
1. ตรวจสอบความสอดคล้องของ Requirement กับ Proposal และ `docs/SPEC.md`
2. ตรวจ API methods, schemas, permission และ error codes ใน OpenAPI
3. ตรวจ Handler, Service, Repo และ schema ที่เกี่ยวข้องกับ Feature
4. ตรวจ Frontend route และหน้าจอที่เกี่ยวข้องเมื่อได้รับ source code
5. เขียนหรือระบุ automated tests ที่พิสูจน์ Acceptance Criteria โดยไม่แก้ tests เพื่อให้ผ่าน
6. รัน Go tests, DB tests และ UI tests แล้วบันทึกผลจริง

## 8. สิ่งที่ยังไม่ทำ
- ตรวจสอบการทำงานจริงกับ Frontend และผลการรันทดสอบก่อนยืนยันว่า implemented ครบ
- ยังไม่รับรองว่าผ่านการทดสอบจริง หรือว่าทุก Acceptance Criteria ถูก implement ครบ

### บันทึกสถานะงาน (กรอกภายหลัง)

| งาน | สถานะ | หลักฐาน |
|---|---|---|
| Backend | __________ | __________ |
| Frontend | __________ | __________ |
| Tests | __________ | __________ |
| ตรวจรับ | __________ | __________ |
