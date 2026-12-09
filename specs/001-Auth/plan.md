# แผนงานสำหรับ Feature: เข้าสู่ระบบและออกจากระบบ (001-Auth)

## 1. สรุปแนวทาง
- เข้าสู่ระบบ: ระบบสร้าง session และอนุญาตให้เข้ามาภายในระบบ (FR-AUTHENTICATION-001, AC-AUTHENTICATION-001)
- ปฏิเสธข้อมูลเข้าสู่ระบบผิด: ไม่สร้าง session ที่ใช้งานได้และแจ้งข้อผิดพลาด (FR-AUTHENTICATION-002, AC-AUTHENTICATION-002)
- ตรวจสอบตัวตน: ระบบปฏิเสธการเข้าถึง (FR-AUTHENTICATION-003, AC-AUTHENTICATION-003)
- ออกจากระบบ: session เดิมใช้เข้าถึงข้อมูลไม่ได้อีก (FR-AUTHENTICATION-004, AC-AUTHENTICATION-004)

## 2. เทคโนโลยีที่ใช้
| สิ่งที่เลือก | มาจาก | หมายเหตุ |
|---|---|---|
| React สำหรับหน้าเข้าสู่ระบบ | ทีมเลือกเอง | ใช้สร้าง ui สำหรับหน้าเข้าสู่ระบบ |
| Go / Gin สำหรับเข้าสู่ระบบและออกจากระบบ | ทีมเลือกเอง | ใช้จัดการ การเข้าสู่ระบบ ออกจากระบบ |
| PostgreSQL สำหรับเก็บผู้ใช้งาน | ทีมเลือกเอง | ใช้เก็บผู้ใช้งานทั้งหมดในระบบ |

## 3. โมเดลข้อมูล
| Entity | ฟิลด์หลัก | รองรับ FR / NFR |
|---|---|---|
| users | users: id, username, password_hash, role, is_active; sessions: token, user_id, expires_at | FR-AUTHENTICATION-001, FR-AUTHENTICATION-002, FR-AUTHENTICATION-003, FR-AUTHENTICATION-004 |

## 4. API / หน้าจอ
- `POST /api/v1/login`
- `POST /api/v1/logout`
- `GET /api/v1/me`
- `frontend/src/pages/LoginPage.jsx`
- `frontend/src/api/authClient.js`
- `frontend/src/routes/ProtectedRoute.js`
- `frontend/src/App.js`
- `backend/internal/handler/auth.go`
- `backend/internal/handler/me.go`

## 5. ตารางตรวจ Constraints
| ข้อกำหนดใน Constraints ของ spec (ไม่มี Constraint ID ระบุไว้) | ถูกนำไปใช้ที่ไหนใน plan | สถานะ |
|---|---|---|
| ใช้บัญชีที่มีอยู่และเปิดใช้งาน | โมเดลข้อมูล / หน้าจอ / API  | ใช้แล้ว |
| ใช้ session cookie แบบ HttpOnly | โมเดลข้อมูล / หน้าจอ / API  | ใช้แล้ว |

## 6. แผนทดสอบจาก Acceptance Criteria
| AC ID | ชื่อ test | ทดสอบอย่างไร |
|---|---|---|
| AC-AUTHENTICATION-001 | TC-AUTHENTICATION-001 | มีบัญชีที่เปิดใช้งาน; กรอกชื่อผู้ใช้และรหัสผ่านถูกต้อง; ตรวจว่าระบบสร้าง session และอนุญาตเข้าหน้าภายใน |
| AC-AUTHENTICATION-002 | TC-AUTHENTICATION-002 | มีบัญชีในระบบ; กรอกรหัสผ่านผิด; ตรวจว่าไม่สร้าง session ที่ใช้งานได้และแจ้งข้อผิดพลาด |
| AC-AUTHENTICATION-003 | TC-AUTHENTICATION-003 | ไม่มี session ที่ใช้ได้; เรียก API ที่ต้องเข้าสู่ระบบ; ตรวจว่าระบบปฏิเสธการเข้าถึง |
| AC-AUTHENTICATION-004 | TC-AUTHENTICATION-004 | เข้าสู่ระบบแล้ว; กด Logout; ตรวจว่าsession เดิมใช้เข้าถึงข้อมูลไม่ได้อีก |

## 7. ลำดับงาน
1. เข้าสู่ระบบ และตรวจ AC-AUTHENTICATION-001
2. ปฏิเสธข้อมูลเข้าสู่ระบบผิด และตรวจ AC-AUTHENTICATION-002
3. ตรวจสอบตัวตน และตรวจ AC-AUTHENTICATION-003
4. ออกจากระบบ และตรวจ AC-AUTHENTICATION-004

## 8. สิ่งที่ยังไม่ทำ
- Proposal ระบุไป Dashboard หลัง Login แต่ App.js มีเส้นทางเริ่มต้นไป /equipment; ตรวจรับเส้นทางหลัง Login อีกครั้ง
