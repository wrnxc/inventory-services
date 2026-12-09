# Tasks: เข้าสู่ระบบและออกจากระบบ (001-Auth)

- Feature: เข้าสู่ระบบและออกจากระบบ
- Spec ID: SPEC-AUTH-001
- อ้างอิง: spec.md, plan.md
- วันที่: 2569-12-09

## สรุป

- มี 4 เฟส รวม 4 tasks ตรวจรับตาม Acceptance Criteria
- เฟส 1 เป็นเฟสแรกที่ลองใช้งานได้จริง เพราะมีข้อมูลที่จำเป็นเก็บไว้อยู่แล้ว

ขอบเขตทุก task: ใช้เฉพาะ React, Tailwind, JavaScript , Backend, API, session/token จริง หรือฐานข้อมูลจริง

## เฟส 0: 

- ตรวจสอบโมเดลข้อมูลและสิทธิ์ตาม plan.md

## เฟส 1: เข้าสู่ระบบสำเร็จ (AC-AUTHENTICATION-001)

### T-01 เข้าสู่ระบบ
- รองรับ: FR-AUTHENTICATION-001
- ตรวจด้วย: AC-AUTHENTICATION-001, TC-AUTHENTICATION-001
- ไฟล์ที่แตะ: `frontend/src/pages/LoginPage.jsx`, `frontend/src/api/authClient.js`, `frontend/src/routes/ProtectedRoute.js`, `frontend/src/App.js`, `backend/internal/handler/auth.go`, `backend/internal/handler/me.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: ระบบสร้าง session และอนุญาตเข้าหน้าภายใน
- สถานะ: เสร็จ

#### จุดตรวจเฟส 1
- test ที่ต้องผ่านทั้งหมด: TC-AUTHENTICATION-001
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีบัญชีที่เปิดใช้งาน; When กรอกชื่อผู้ใช้และรหัสผ่านถูกต้อง; Then ระบบสร้าง session และอนุญาตเข้าหน้าภายใน
- ยังขาด: ไม่มี

## เฟส 2: ปฏิเสธข้อมูลเข้าสู่ระบบผิด (AC-AUTHENTICATION-002)

### T-02 ปฏิเสธข้อมูลเข้าสู่ระบบผิด
- รองรับ: FR-AUTHENTICATION-002
- ตรวจด้วย: AC-AUTHENTICATION-002, TC-AUTHENTICATION-002
- ไฟล์ที่แตะ: `frontend/src/pages/LoginPage.jsx`, `frontend/src/api/authClient.js`, `frontend/src/routes/ProtectedRoute.js`, `frontend/src/App.js`, `backend/internal/handler/auth.go`, `backend/internal/handler/me.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: ไม่สร้าง session ที่ใช้งานได้และแจ้งข้อผิดพลาด
- สถานะ: เสร็จ

#### จุดตรวจเฟส 2
- test ที่ต้องผ่านทั้งหมด: TC-AUTHENTICATION-002
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีบัญชีในระบบ; When กรอกรหัสผ่านผิด; Then ไม่สร้าง session ที่ใช้งานได้และแจ้งข้อผิดพลาด
- ยังขาด: ไม่มี

## เฟส 3: ตรวจสอบตัวตน (AC-AUTHENTICATION-003)

### T-03 ตรวจสอบตัวตน
- รองรับ: FR-AUTHENTICATION-003
- ตรวจด้วย: AC-AUTHENTICATION-003, TC-AUTHENTICATION-003
- ไฟล์ที่แตะ: `frontend/src/pages/LoginPage.jsx`, `frontend/src/api/authClient.js`, `frontend/src/routes/ProtectedRoute.js`, `frontend/src/App.js`, `backend/internal/handler/auth.go`, `backend/internal/handler/me.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: ระบบปฏิเสธการเข้าถึง
- สถานะ: เสร็จ

#### จุดตรวจเฟส 3
- test ที่ต้องผ่านทั้งหมด: TC-AUTHENTICATION-003
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given ไม่มี session ที่ใช้ได้; When เรียก API ที่ต้องเข้าสู่ระบบ; Then ระบบปฏิเสธการเข้าถึง
- ยังขาด: ไม่มี

## เฟส 4: ออกจากระบบ (AC-AUTHENTICATION-004)

### T-04 ออกจากระบบ
- รองรับ: FR-AUTHENTICATION-004
- ตรวจด้วย: AC-AUTHENTICATION-004, TC-AUTHENTICATION-004
- ไฟล์ที่แตะ: `frontend/src/pages/LoginPage.jsx`, `frontend/src/api/authClient.js`, `frontend/src/routes/ProtectedRoute.js`, `frontend/src/App.js`, `backend/internal/handler/auth.go`, `backend/internal/handler/me.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: session เดิมใช้เข้าถึงข้อมูลไม่ได้อีก
- สถานะ: เสร็จ

#### จุดตรวจเฟส 4
- test ที่ต้องผ่านทั้งหมด: TC-AUTHENTICATION-004
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given เข้าสู่ระบบแล้ว; When กด Logout; Then session เดิมใช้เข้าถึงข้อมูลไม่ได้อีก
- ยังขาด: ไม่มี

## เฟสสุดท้าย: รอคำตอบ

- Proposal ระบุไป Dashboard หลัง Login แต่ App.js มีเส้นทางเริ่มต้นไป /equipment; ตรวจรับเส้นทางหลัง Login อีกครั้ง

