# PLAN Inventory Service MVP

## 1. ภาพรวมแผนงาน

ระบบจัดการสต็อกอุปกรณ์สำหรับแผนกเซอร์วิสของบริษัท EasyBuy เป็นเว็บแอปพลิเคชันภายในองค์กร สำหรับจัดเก็บและติดตามข้อมูลอุปกรณ์ รวมถึงกระบวนการเบิก ยืม คืน แจ้งซ่อม นำเข้าข้อมูล และจัดทำรายงาน

เอกสารฉบับนี้อธิบายแนวทางทางเทคนิคในภาพรวม ส่วนรายละเอียดข้อกำหนดและแผนราย Feature ให้ยึดเอกสารใน `specs/` เป็นหลัก

## 2. Backend foundation

- พัฒนา Backend ด้วยภาษา Go และ Gin Framework
- แบ่งโครงสร้างการทำงานเป็น Handler → Service → Repository
- Handler รับผิดชอบการสื่อสาร HTTP และแปลง Request/Response
- Service รับผิดชอบ Business Rules, Validation และการประสานงานระหว่าง Repository
- Repository รับผิดชอบคำสั่ง SQL และการอ่าน/เขียนข้อมูล
- ใช้ PostgreSQL เป็นฐานข้อมูลหลัก และใช้ Docker Compose สำหรับจัดเตรียมบริการฐานข้อมูล
- ใช้ Transaction เมื่อการดำเนินงานหนึ่งรายการมีการเปลี่ยนแปลงข้อมูลหลายตาราง
- จัดการข้อผิดพลาดจากฐานข้อมูลและ Business Rules ให้เป็น HTTP status และ Error Response ตามรูปแบบกลางของระบบ

## 3. Core domain flows

### 3.1 Equipment

- รองรับการดูรายการและรายละเอียดอุปกรณ์
- ผู้มีสิทธิ์สามารถเพิ่ม แก้ไข และลบข้อมูลอุปกรณ์
- ตรวจสอบความซ้ำของ Asset Name และ Serial Number
- อุปกรณ์ใหม่มีสถานะเริ่มต้นเป็น `ในคลัง`
- สถานะอุปกรณ์ที่จัดเก็บ ได้แก่ `กำลังใช้งาน`, `ในคลัง`, `เสียหาย` และ `เลิกใช้งาน`

### 3.2 Borrow Request

- เจ้าหน้าที่บทบาท User สร้างคำขอเบิก โดยเลือกอุปกรณ์หนึ่งชิ้นต่อหนึ่งคำขอ
- คำขอรองรับการเบิกถาวรและเบิกชั่วคราว โดยการเบิกชั่วคราวต้องระบุวันคืน
- Admin และ System Admin มีหน้าที่อนุมัติหรือปฏิเสธคำขอ
- ผู้สร้างคำขอแจ้งคืนอุปกรณ์ได้ และผู้ดูแลยืนยันการรับคืน
- ป้องกันคำขอเบิก active ซ้ำด้วย Partial Unique Index `one_active_borrow_per_equipment`
- การตรวจจับรายการเกินกำหนดคืนคำนวณจากคำขอเบิกชั่วคราวที่อนุมัติแล้วและวันที่คืนผ่านไป ตามพฤติกรรม Query ปัจจุบัน ไม่จำเป็นต้องสมมติว่ามี Background Job

### 3.3 Repair Ticket

- User สร้างรายการแจ้งซ่อมและระบุอุปกรณ์กับรายละเอียดปัญหา
- Admin หรือ System Admin ตรวจสอบและอัปเดตสถานะตาม Repair Workflow
- ตรวจสอบสถานะการรับประกันและประเภทการซ่อมตามเงื่อนไข
- ป้องกันการเปิดรายการซ่อมที่ยัง active ซ้ำสำหรับอุปกรณ์เดียวกัน
- การเปลี่ยนสถานะอุปกรณ์ต้องสอดคล้องกับรายการเบิกและการคืนที่เกี่ยวข้อง

### 3.4 Activity Log

- บันทึกการดำเนินงานที่สำคัญ เช่น การเพิ่ม/แก้ไข/ลบอุปกรณ์ การเบิก-คืน การแจ้งซ่อม และการนำเข้าข้อมูล
- เก็บผู้ดำเนินการ ประเภทการกระทำ ประเภททรัพยากร รหัสทรัพยากร Metadata และวันเวลา
- ห้ามบันทึกรหัสผ่านแบบ plain text หรือ password hash ลงใน Metadata

## 4. Import and reporting

- รองรับการนำเข้าข้อมูลอุปกรณ์จากไฟล์ CSV และ XLSX
- ตรวจสอบชนิดไฟล์ Header และข้อมูลแต่ละรายการก่อนบันทึก
- มีขั้นตอน Preview ก่อนยืนยันการนำเข้า
- แสดงผลสรุปจำนวนรายการทั้งหมด รายการสำเร็จ รายการซ้ำ และรายการไม่สำเร็จ
- จัดเก็บประวัติการนำเข้าเพื่อให้ตรวจสอบย้อนหลังได้
- Dashboard แสดงข้อมูลสรุปตามบทบาทผู้ใช้งาน
- Reports รองรับข้อมูลด้านสต็อก การเบิก การคืน และการซ่อม

## 5. User management

- ใช้ Local Account และระบบ Session ผ่าน HttpOnly Cookie ที่มีอยู่
- ไม่เพิ่ม Public Registration, OAuth/SSO หรือ JWT ในขอบเขต MVP
- ข้อกำหนด User Management กำหนดให้ System Admin เป็นผู้จัดการบัญชีผู้ใช้
- การจัดการบัญชีประกอบด้วยการสร้างผู้ใช้ แก้ไข Username/Role เปิดหรือปิดบัญชี และ Reset Password
- ใช้การปิดบัญชีแทนการลบถาวร เพื่อรักษาความสัมพันธ์กับข้อมูลประวัติ
- ป้องกันการปิดบัญชีตนเอง การเปลี่ยน Role ตนเอง และการทำให้ไม่มี Active System Admin เหลืออยู่
- จาก Router ที่ตรวจสอบใน Source Code ปัจจุบัน ยังไม่พบการลงทะเบียน User Management API ดังนั้นให้ถือว่าส่วนนี้เป็นข้อกำหนดที่ต้องพัฒนา/ตรวจสอบเพิ่มเติม ไม่ใช่ฟังก์ชัน Backend ที่เสร็จสมบูรณ์แล้ว

## 6. Frontend

- พัฒนาส่วนติดต่อผู้ใช้ด้วย React และ Tailwind CSS
- แยก API Client ไว้ใน `src/api/` และแยกหน้าจอไว้ใน `src/pages/`
- ใช้ Component สำหรับส่วนแสดงผลและการโต้ตอบตามความเหมาะสม
- หน้าหลักประกอบด้วย Equipment, Borrow Request, Repair Ticket, Dashboard, Report, Import, Activity Log และ User Management
- แสดงเมนูตาม Role โดยเมนู User Management ถูกจัดไว้ในกลุ่ม System Admin
- ต้องตรวจสอบสิทธิ์ที่ Route และ Backend เพิ่มเติม ไม่ถือว่าการซ่อนเมนูเพียงอย่างเดียวเพียงพอ
- การเรียก API ควรผ่าน API Client กลาง และต้องสอดคล้องกับ `docs/openapi.yaml` หลังตรวจสอบความต่างกับ Router ปัจจุบันแล้ว

## 7. Testing

- ใช้ Go testing และ `net/http/httptest` สำหรับทดสอบ Backend Handler และ Service
- ใช้ PostgreSQL-backed tests ผ่าน testcontainers-go ตามชุดทดสอบที่มี
- ทดสอบทั้งกรณีสำเร็จ Validation Error, Not Found, Conflict และ Forbidden/Unauthorized
- ทดสอบ Business Rules ที่สำคัญ เช่น Asset Name ซ้ำ การเบิกซ้ำ การเปลี่ยนสถานะตาม Workflow และการบันทึก Activity Log
- เพิ่ม Regression Tests สำหรับ Session, Role Authorization และความปลอดภัยของ User Management เมื่อมีการพัฒนา Endpoint
- Frontend ใช้ชุดทดสอบที่กำหนดใน `package.json` และตรวจสอบ Build/Lint ตามเครื่องมือที่ติดตั้งจริง
- รายงานผลทดสอบตามคำสั่งที่รันจริงเท่านั้น ห้ามระบุว่าผ่านหากยังไม่ได้รัน

## 8. ข้อกำหนดทางเทคนิคของ PostgreSQL

- PostgreSQL เปิดใช้ Foreign Key enforcement เป็นค่าเริ่มต้น ต้องจัดลำดับ INSERT/DELETE ให้ถูกต้อง
- ใช้ MVCC และพึ่งพา Unique Constraint/Partial Unique Index เพื่อป้องกันข้อมูลซ้ำและ Race Condition
- จัดการ Unique Violation เช่น SQLSTATE `23505` ให้เป็น Error Code ที่เหมาะสม
- ใช้ `SERIAL` และ `TIMESTAMPTZ` ให้สอดคล้องกับ Schema ปัจจุบัน
- กำหนด `statement_timeout` ให้เหมาะสมในระดับ Connection/Database Configuration โดยตรวจสอบการตั้งค่าจริงก่อนเปลี่ยน
- ใช้ Transaction ในการอัปเดตข้อมูลหลายส่วนที่ต้องรักษาความสอดคล้อง
- การ Migration ต้อง backward-compatible และต้องไม่ DROP, TRUNCATE หรือ Reset ข้อมูลเดิมโดยไม่ได้รับอนุมัติ
- Migration สำหรับ User Management ต้องรักษา User ID, Password Hash, Role, Is Active และข้อมูลประวัติเดิม

## 9. ขอบเขตและสิ่งที่ยังต้องตรวจสอบ

- Notification สำหรับแจ้งเตือนอุปกรณ์ต่ำกว่าระดับขั้นต่ำยังไม่พบ Service หรือ Endpoint ใน Router ที่ตรวจสอบ จึงไม่ควรระบุว่าใช้งานได้แล้ว
- User Management มีหน้า Frontend และมีชุดทดสอบ Backend แต่ยังไม่พบการลงทะเบียน Endpoint ใน Router ที่แนบมา
- Route `/usermanagement` ใน Frontend ที่ตรวจสอบยังไม่พบการบังคับตรวจ Role ที่ Route โดยตรง แม้เมนูจะแสดงเฉพาะ System Admin
- Dashboard ของ User ในเอกสารข้อกำหนดระบุการจำกัดข้อมูลตามผู้สร้างรายการ ขณะที่ Proposal กล่าวถึงข้อมูลระดับสาขา ต้องยืนยันขอบเขตที่ต้องการให้ตรงกัน
- `docs/openapi.yaml` ต้องตรวจเทียบกับ Router ก่อนใช้เป็น Contract สำหรับการพัฒนารอบถัดไป
- การ Deploy จริงอยู่นอกขอบเขต MVP ตามเอกสาร SPEC เดิม

## 10. เอกสารราย Feature

รายละเอียดเชิงลึกให้ดูจากโฟลเดอร์ `specs/` ดังนี้

1. `001-Menu` — เมนูและโครงสร้างการนำทาง
2. `002-Auth` — การเข้าสู่ระบบและ Session
3. `003-Equipment` — การจัดการอุปกรณ์
4. `004-BorrowRequest` — การเบิกและคืนอุปกรณ์
5. `005-Repair` — การแจ้งซ่อมและ Repair Workflow
6. `006-Import` — การนำเข้าข้อมูล
7. `007-Dashboard` — Dashboard
8. `008-Report` — รายงาน
9. `009-ActivityLog` — ประวัติการใช้งาน
10. `010-UserManagement` — การจัดการผู้ใช้งาน
11. `011-Notification` — การแจ้งเตือน

ให้ใช้ `spec.md` ของแต่ละ Feature เป็นแหล่งอ้างอิงด้าน Requirement และ `plan.md` เป็นแหล่งอ้างอิงแนวทางทางเทคนิคของ Feature นั้น หากพบข้อมูลไม่ตรงกับ Source Code ให้บันทึก Gap และรอการยืนยันก่อนเปลี่ยนพฤติกรรมระบบ
