# งานย่อยสำหรับ Feature: จัดการบัญชีผู้ใช้งาน (010-UserManagement)

- Feature: จัดการบัญชีผู้ใช้งาน (010-UserManagement)
- Spec ID: SPEC-EASYBUY-010
- อ้างอิง: [spec.md](./spec.md), [plan.md](./plan.md)
- วันที่: 2569-12-09

## สรุป

- มี 5 งานตรวจรับตาม Acceptance Criteria

## ข้อจำกัดการวางแผน

- ถอดจากโค้ดเดิม ไม่ใช่หลักฐานว่าทดสอบผ่าน

## เฟส 0: ฐานราก

- ตรวจสอบโมเดลข้อมูลและสิทธิ์ตาม plan.md

## เฟส 1: ดูบัญชี (AC-USERMANAGEMENT-001)

### T-01 ดูบัญชี
- รองรับ: FR-USERMANAGEMENT-001
- ตรวจด้วย: AC-USERMANAGEMENT-001, TC-USERMANAGEMENT-001
- ไฟล์ที่แตะ: `frontend/src/pages/UserManagementPage.jsx`, `frontend/src/App.js`, `frontend/src/constants/menu.js`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: เห็นชื่อบัญชี บทบาทและสถานะ
- สถานะ: Partial — จาก Source Code; ผลทดสอบแยกใน test-cases.md

#### จุดตรวจเฟส 1
- test ที่ต้องผ่านทั้งหมด: TC-USERMANAGEMENT-001
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given System Admin เข้าหน้าจัดการผู้ใช้; When เปิดรายการ; Then เห็นชื่อบัญชี บทบาทและสถานะ
- ผลจริง: ดู test-cases.md; NOT RUN/BLOCKED/FAIL ไม่ถือเป็น PASS

## เฟส 2: เพิ่มและแก้ไขบัญชี (AC-USERMANAGEMENT-002)

### T-02 เพิ่มและแก้ไขบัญชี
- รองรับ: FR-USERMANAGEMENT-002
- ตรวจด้วย: AC-USERMANAGEMENT-002, TC-USERMANAGEMENT-002
- ไฟล์ที่แตะ: `frontend/src/pages/UserManagementPage.jsx`, `frontend/src/App.js`, `frontend/src/constants/menu.js`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: ข้อมูลบัญชีถูกบันทึกถาวรตามเป้าหมาย
- สถานะ: Partial — จาก Source Code; ผลทดสอบแยกใน test-cases.md

#### จุดตรวจเฟส 2
- test ที่ต้องผ่านทั้งหมด: TC-USERMANAGEMENT-002
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given System Admin มีข้อมูลบัญชี; When บันทึกบัญชีใหม่หรือแก้ไข; Then ข้อมูลบัญชีถูกบันทึกถาวรตามเป้าหมาย
- ผลจริง: ดู test-cases.md; NOT RUN/BLOCKED/FAIL ไม่ถือเป็น PASS

## เฟส 3: เปลี่ยนสถานะบัญชี (AC-USERMANAGEMENT-003)

### T-03 เปลี่ยนสถานะบัญชี
- รองรับ: FR-USERMANAGEMENT-003
- ตรวจด้วย: AC-USERMANAGEMENT-003, TC-USERMANAGEMENT-003
- ไฟล์ที่แตะ: `frontend/src/pages/UserManagementPage.jsx`, `frontend/src/App.js`, `frontend/src/constants/menu.js`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: บัญชีถูกระงับโดยไม่ทำลายประวัติ
- สถานะ: Partial — จาก Source Code; ผลทดสอบแยกใน test-cases.md

#### จุดตรวจเฟส 3
- test ที่ต้องผ่านทั้งหมด: TC-USERMANAGEMENT-003
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีบัญชีที่ต้องระงับ; When เปลี่ยนสถานะ; Then บัญชีถูกระงับโดยไม่ทำลายประวัติ
- ผลจริง: ดู test-cases.md; NOT RUN/BLOCKED/FAIL ไม่ถือเป็น PASS

## เฟส 4: เปลี่ยนรหัสผ่าน (AC-USERMANAGEMENT-004)

### T-04 เปลี่ยนรหัสผ่าน
- รองรับ: FR-USERMANAGEMENT-004
- ตรวจด้วย: AC-USERMANAGEMENT-004, TC-USERMANAGEMENT-004
- ไฟล์ที่แตะ: `frontend/src/pages/UserManagementPage.jsx`, `frontend/src/App.js`, `frontend/src/constants/menu.js`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: รหัสผ่านใหม่ใช้ได้จริงตามเป้าหมาย
- สถานะ: Partial — จาก Source Code; ผลทดสอบแยกใน test-cases.md

#### จุดตรวจเฟส 4
- test ที่ต้องผ่านทั้งหมด: TC-USERMANAGEMENT-004
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีบัญชีที่ต้องเปลี่ยนรหัสผ่าน; When กำหนดรหัสผ่านใหม่; Then รหัสผ่านใหม่ใช้ได้จริงตามเป้าหมาย
- ผลจริง: ดู test-cases.md; NOT RUN/BLOCKED/FAIL ไม่ถือเป็น PASS

## เฟส 5: ป้องกันผู้ไม่มีสิทธิ์ (AC-USERMANAGEMENT-005)

### T-05 ป้องกันผู้ไม่มีสิทธิ์
- รองรับ: FR-USERMANAGEMENT-005
- ตรวจด้วย: AC-USERMANAGEMENT-005, TC-USERMANAGEMENT-005
- ไฟล์ที่แตะ: `frontend/src/pages/UserManagementPage.jsx`, `frontend/src/App.js`, `frontend/src/constants/menu.js`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: ระบบปฏิเสธตามเป้าหมาย
- สถานะ: Pending — จาก Source Code; ผลทดสอบแยกใน test-cases.md

#### จุดตรวจเฟส 5
- test ที่ต้องผ่านทั้งหมด: TC-USERMANAGEMENT-005
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given เข้าสู่ระบบด้วย Admin หรือ User; When พยายามจัดการบัญชี; Then ระบบปฏิเสธตามเป้าหมาย
- ผลจริง: ดู test-cases.md; NOT RUN/BLOCKED/FAIL ไม่ถือเป็น PASS

## เฟสสุดท้าย: รอคำตอบ

- ไม่พบ users routes ใน router.go; หน้าใช้ INITIAL_USERS และ setUsers รวมถึงลบจากรายการ local; มี test แต่ยังไม่ยืนยันผล

