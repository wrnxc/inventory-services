# AGENTS.md — EasyBuy Inventory Service

## 1. ภาพรวมโครงการ

โครงการนี้เป็นเว็บแอปพลิเคชันสำหรับจัดการสต็อกอุปกรณ์ของแผนกเซอร์วิส บริษัท EasyBuy ใช้ภายในองค์กร ไม่ใช่ระบบซื้อขายสินค้า ระบบครอบคลุมการจัดการข้อมูลอุปกรณ์ การเบิกและคืนอุปกรณ์ การแจ้งซ่อม การนำเข้าข้อมูล Dashboard รายงาน และประวัติการใช้งาน

การทำงานกับโครงการนี้ต้องแยกให้ชัดเจนระหว่าง
- **พฤติกรรมที่พบใน Source Code ปัจจุบัน**: สิ่งที่ตรวจพบจาก Backend และ Frontend ที่แนบมา
- **ข้อกำหนดของระบบ**: สิ่งที่ระบุไว้ใน `docs/SPEC.md` และเอกสารราย Feature
- **งานที่ยังไม่สมบูรณ์หรือยังไม่ตรงกัน**: ต้องระบุเป็นช่องว่าง (Gap) หรือคำถามที่ต้องยืนยัน ห้ามเขียนให้ดูเหมือนพัฒนาเสร็จแล้ว

## 2. เทคโนโลยีที่ใช้

- Backend: Go 1.22+ และ Gin
- Database: PostgreSQL
- Database environment: Docker / Docker Compose
- Frontend: React และ Tailwind CSS
- API contract: `docs/openapi.yaml`
- Backend tests: Go testing, `net/http/httptest` และ testcontainers-go ตามชุดทดสอบที่มี
- Frontend tests: Jest / React Testing Library ตามชุดทดสอบที่มี
- Code quality tools ที่กำหนดไว้: golangci-lint, gosec, govulncheck, ESLint และ TypeScript checks (ใช้เฉพาะส่วนที่มีการตั้งค่าใน repository)

ห้ามเปลี่ยน PostgreSQL เป็น SQLite เพื่อความสะดวกในการพัฒนา หรือเขียนข้อกำหนดที่อาศัยพฤติกรรมเฉพาะของ SQLite

## 3. โครงสร้างโครงการ

```text
AGENTS.md
backend/
  cmd/server/
  internal/
    handler/    # HTTP layer และ Gin handlers
    service/    # business rules และการประสานงาน
    repo/       # SQL และการเข้าถึงข้อมูล
    db/         # database connection, migration และ seed
    testutil/   # utilities สำหรับการทดสอบ
src/            # React application ในชุด Source Code ที่ส่งมา
  api/          # API client modules
  components/
  constants/
  layouts/
  pages/
  routes/
docs/
  SPEC.md
  PLAN.md
  openapi.yaml
specs/
  001-Menu/
    spec.md
    plan.md
    tasks.md
    test-cases.md
    rtm.md
  002-Auth/
    spec.md
    plan.md
  003-Equipment/
    spec.md
    plan.md
  004-BorrowRequest/
    spec.md
    plan.md
  005-Repair/
    spec.md
    plan.md
  006-Import/
    spec.md
    plan.md
  007-Dashboard/
    spec.md
    plan.md
  008-Report/
    spec.md
    plan.md
  009-ActivityLog/
    spec.md
    plan.md
  010-UserManagement/
    spec.md
    plan.md
  011-Notification/
    spec.md
    plan.md
```

หมายเหตุ: โครงสร้าง Frontend ที่แนบมาอยู่ใน `src/` ที่ root ของชุดไฟล์ ไม่ใช่ `frontend/src/` ให้ยึดโครงสร้างจริงของ working copy หากมีการย้ายโฟลเดอร์ในภายหลัง

## 4. บทบาทผู้ใช้งาน

- `system_admin`: ผู้ดูแลระบบ มีสิทธิ์จัดการข้อมูลและดูภาพรวมตามที่ระบบอนุญาต
- `admin`: ผู้ดูแลสต็อกอุปกรณ์ มีสิทธิ์ดำเนินงานด้านอุปกรณ์ การเบิก-คืน การซ่อม การนำเข้า และรายงาน
- `user`: เจ้าหน้าที่แผนกเซอร์วิส ใช้ตรวจสอบข้อมูลและสร้างคำขอที่เกี่ยวข้องตามสิทธิ์

การตรวจสอบสิทธิ์ต้องทำที่ Backend ทุกครั้ง การซ่อนเมนูใน Frontend ไม่ถือเป็นมาตรการรักษาความปลอดภัยที่เพียงพอ

## 5. กฎการทำงานร่วมกับเอกสาร

ก่อนแก้ไขโค้ด:
1. อ่าน `docs/SPEC.md` เพื่อเข้าใจขอบเขตภาพรวม
2. อ่าน `specs/<feature>/spec.md` และ `specs/<feature>/plan.md` ของ Feature ที่กำลังทำ
3. อ่าน `docs/openapi.yaml` และตรวจเทียบกับ Router/Handler ปัจจุบัน
4. อ่าน `tasks.md` เมื่อ Feature นั้นมีไฟล์ดังกล่าว (ปัจจุบันมีใน `001-Menu` เท่านั้น)
5. ตรวจ Source Code และ Tests ที่เกี่ยวข้องก่อนสรุปว่าพฤติกรรมใดมีอยู่แล้ว

กฎการทำงาน:
- วางแผนสั้น ๆ และแจ้ง Human ก่อนเริ่มแก้โค้ด
- ทำเฉพาะงานที่ได้รับมอบหมาย หากขอบเขตไม่ชัดเจนให้ถามก่อน
- เพิ่มหรือปรับ Test ให้สอดคล้องกับพฤติกรรมที่ต้องการก่อนหรือพร้อมกับโค้ด
- ห้ามลบหรือแก้ Test เพียงเพื่อทำให้ Test ผ่าน
- ห้ามสร้าง API, field, state transition หรือ business rule ขึ้นเองโดยไม่มีหลักฐานจาก SPEC หรือการยืนยันจาก Human
- หากจำเป็นต้องเปลี่ยน API ให้เสนอการแก้ `docs/openapi.yaml` ก่อน และแจ้งผลกระทบที่เกี่ยวข้อง
- เมื่อพบความไม่ตรงกันระหว่าง SPEC, OpenAPI และ Source Code ให้บันทึกเป็น Gap และถาม Human แทนการเลือกคำตอบเอง
- หลังแก้ไข ให้รายงานไฟล์ที่เปลี่ยนแปลง คำสั่งทดสอบที่รัน และผลที่เกิดขึ้นจริง

## 6. กฎสำคัญของโดเมน

### 6.1 อุปกรณ์และการเบิก

- อุปกรณ์แต่ละชิ้นระบุด้วย `asset_name` ซึ่งต้องไม่ซ้ำกัน
- `asset_serial_no` ต้องไม่ซ้ำเมื่อมีการระบุค่า
- หนึ่งคำขอเบิกอ้างถึงอุปกรณ์หนึ่งชิ้น
- ห้ามมีคำขอเบิกที่ยัง active ซ้ำสำหรับอุปกรณ์เดียวกัน
- สถานะที่ถือว่า active ตาม Partial Unique Index `one_active_borrow_per_equipment` ได้แก่ `รออนุมัติ`, `อนุมัติ`, `รอตรวจรับคืน` และ `เกินกำหนดคืน`
- คำขอที่เป็น `ไม่อนุมัติ` หรือ `คืนแล้ว` ไม่ขัดขวางการสร้างคำขอใหม่สำหรับอุปกรณ์เดิม

### 6.2 Authentication และ Session

- ใช้ Local Account และ session ที่เก็บในฐานข้อมูล
- Login สร้าง session token และส่งผ่าน HttpOnly Cookie
- Middleware ตรวจสอบ cookie และ session ก่อนเข้าถึง API ที่ต้องยืนยันตัวตน
- ไม่ใช้ public registration, OAuth/SSO หรือ JWT ในขอบเขต MVP ที่ระบุไว้
- ไม่ใช้ `X-Session-User` เป็นกลไกยืนยันตัวตนปัจจุบัน
- ห้ามบันทึก plain password หรือ password hash ลง Activity Log

### 6.3 สถานะใน PostgreSQL

สถานะที่จัดเก็บในฐานข้อมูลใช้ภาษาไทยและตรวจสอบด้วย CHECK Constraint ไม่ใช่ PostgreSQL ENUM type

- `equipment.status`: `กำลังใช้งาน`, `ในคลัง`, `เสียหาย`, `เลิกใช้งาน`
- `borrow_records.status`: `รออนุมัติ`, `อนุมัติ`, `ไม่อนุมัติ`, `รอตรวจรับคืน`, `คืนแล้ว`, `เกินกำหนดคืน`
- `repair_records.status`: `ส่งซ่อม`, `กำลังซ่อม`, `รอส่งคืน`, `รอพิจารณาเลิกใช้งาน`, `ส่งคืนแล้ว`, `ซ่อมไม่ได้`, `ซ่อมเสร็จ`

ห้ามใช้ชื่อสถานะภาษาอังกฤษเมื่อติดต่อฐานข้อมูลโดยตรง เว้นแต่เป็นค่าที่ใช้เฉพาะใน API mapping หรือชั้นแสดงผลที่มีการแปลงค่าอย่างชัดเจน

### 6.4 Repair workflow

- การสร้างรายการแจ้งซ่อมเริ่มต้นด้วยสถานะฐานข้อมูล `ส่งซ่อม`
- เส้นทางหลักคือ `ส่งซ่อม` → `กำลังซ่อม` → `รอส่งคืน` → `ส่งคืนแล้ว`
- อีกเส้นทางหนึ่งคือ `กำลังซ่อม` → `รอพิจารณาเลิกใช้งาน` → `ซ่อมไม่ได้`
- การเปลี่ยนสถานะต้องเป็นไปตาม transition ที่ Repository/Service อนุญาต ห้ามข้ามขั้น
- ระบบมีการตรวจสอบข้อมูลประกันและประเภทการซ่อมตามเงื่อนไขที่กำหนด
- `ซ่อมเสร็จ` ยังคงอยู่ใน CHECK Constraint เพื่อรองรับข้อมูลเดิม แต่ไม่ใช่เส้นทางปิดงานหลักของ workflow ปัจจุบัน
- การเปลี่ยนสถานะอุปกรณ์หลังซ่อมต้องพิจารณาสถานะคำขอเบิกและการคืนที่เกี่ยวข้องด้วย

### 6.5 PostgreSQL

- Foreign Key enforcement ทำงานโดยปริยาย ต้องคำนึงถึงลำดับ INSERT/UPDATE/DELETE
- ใช้ MVCC; ป้องกัน race condition ด้วย Unique Constraint/Partial Unique Index และจัดการ PostgreSQL error code เช่น `23505`
- ใช้ `SERIAL` ตาม Schema ปัจจุบัน และใช้ `TIMESTAMPTZ` สำหรับ timestamp
- กำหนด `statement_timeout` ตามค่าที่โครงการยืนยันไว้ใน database connection/configuration
- ใช้ Transaction สำหรับการเปลี่ยนแปลงข้อมูลหลายตารางที่ต้องสำเร็จหรือ rollback พร้อมกัน
- Migration ต้อง backward-compatible และห้าม DROP/TRUNCATE/reset ข้อมูลผู้ใช้หรือข้อมูลธุรกิจเดิมโดยไม่ได้รับอนุมัติ

## 7. สถานะการพัฒนาที่ต้องระวัง

จาก Source Code ที่ตรวจสอบ:
- Backend Router มี Login/Logout, Me, Equipment, Equipment Types, Import Preview/Import/Import History, Dashboard, Reports, Borrow Requests, Repair Tickets และ Activity Logs
- ใน Router ที่แนบมายังไม่พบการลงทะเบียน `/api/v1/users` แม้จะมี User Management page และชุดทดสอบ User Management อยู่
- Frontend มีหน้า User Management และมีรายการเมนูเฉพาะ `system_admin` แต่ Route `/usermanagement` ใน `App.js` ที่ตรวจสอบยังอยู่ภายใต้ ProtectedRoute ทั่วไป ไม่พบการตรวจ role เฉพาะใน Route นั้น
- Notification ยังไม่มี API หรือ Notification Service ที่ลงทะเบียนใน Router ที่ตรวจสอบ
- Import รองรับ `.csv` และ `.xlsx` รวมถึง Preview และ History
- Overdue สามารถแสดงเป็นสถานะ derived จากข้อมูลยืมชั่วคราวที่อนุมัติแล้วและเลยกำหนดคืน โดย Query คำนวณจากวันที่ปัจจุบัน

รายการนี้เป็นสถานะจากไฟล์ที่ได้รับ ณ วันที่ตรวจสอบ ไม่ใช่การยืนยันว่าโค้ดที่กำลังรันอยู่ในเครื่องผู้ใช้เหมือนกันทุกประการ

## 8. รูปแบบ Error Response

ทุก API error ต้องใช้รูปแบบเดียวกัน:

```json
{
  "error": {
    "code": "MACHINE_READABLE_CODE",
    "message": "ข้อความอธิบายข้อผิดพลาด"
  }
}
```

ให้ใช้ HTTP status code ให้เหมาะสมกับประเภทข้อผิดพลาด เช่น 400, 401, 403, 404, 409, 422 และ 500 ตาม Contract

## 9. คำสั่งที่ใช้บ่อย

คำสั่งต่อไปนี้อ้างอิงจากโครงสร้าง Backend ที่แนบมา:

```bash
# Run backend
cd backend && go run ./cmd/server

# Backend tests
cd backend && go test ./...

# Migration tests
cd backend && go test ./internal/db/...

# Start database services
cd backend && docker-compose up -d --build
```

Frontend commands ให้ตรวจสอบ `package.json` ของ working copy ก่อนใช้งาน เนื่องจากชุดไฟล์ Frontend ที่แนบมาอยู่ที่ root และคำสั่งอาจแตกต่างจากโครงสร้าง `frontend/` ในเอกสารเดิม

## 10. แนวทางเมื่อพบข้อกำกวม

หากข้อมูลในเอกสารไม่ตรงกับ Source Code หรือพบข้อกำหนดที่ยังไม่มีการยืนยัน:
1. ระบุไฟล์และส่วนที่ขัดแย้ง
2. อธิบายผลกระทบต่อ Backend, Frontend, Database และ Test
3. เสนอทางเลือกโดยไม่แก้ไขพฤติกรรมเอง
4. รอการยืนยันจาก Human ก่อนเปลี่ยน Contract หรือ Business Rule
