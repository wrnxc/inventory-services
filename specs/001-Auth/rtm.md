# RTM: เข้าสู่ระบบและออกจากระบบ (001-Auth)

## 1. ตามรอยไปข้างหน้า (requirement ไป โค้ด ไป test)

| ID | AC | task | โค้ด (ไฟล์: ฟังก์ชัน) | test (ผล) | สถานะ |
|---|---|---|---|---|---|
| FR-AUTHENTICATION-001 | AC-AUTHENTICATION-001 | T-01 | backend/internal/handler/auth.go (LoginHandler); frontend/src/api/authClient.js (login) | __ | ครบ |
| FR-AUTHENTICATION-002 | AC-AUTHENTICATION-002 | T-02 | backend/internal/handler/auth.go (LoginHandler) | __ | ครบ |
| FR-AUTHENTICATION-003 | AC-AUTHENTICATION-003 | T-03 | backend/internal/handler/auth.go (RequireAuth); backend/internal/handler/me.go (MeHandler) | __ | ครบ |
| FR-AUTHENTICATION-004 | AC-AUTHENTICATION-004 | T-04 | backend/internal/handler/auth.go (LogoutHandler); frontend/src/api/authClient.js (logout) | __ | ครบ |


## 2. ตามรอยย้อนกลับ (โค้ด ไป requirement)

| โค้ด (ไฟล์: ฟังก์ชัน หรือ endpoint) | อ้าง ID | ตรงกับข้อความใน spec ไหม | หมายเหตุ |
|---|---|---|---|
| frontend/src/pages/LoginPage.jsx | FR-AUTHENTICATION-001, FR-AUTHENTICATION-002, FR-AUTHENTICATION-003, FR-AUTHENTICATION-004 | __ | __ |
| frontend/src/api/authClient.js | FR-AUTHENTICATION-001, FR-AUTHENTICATION-002, FR-AUTHENTICATION-003, FR-AUTHENTICATION-004 | __ | __ |
| frontend/src/routes/ProtectedRoute.js | FR-AUTHENTICATION-001, FR-AUTHENTICATION-002, FR-AUTHENTICATION-003, FR-AUTHENTICATION-004 | __ | __ |
| frontend/src/App.js | FR-AUTHENTICATION-001, FR-AUTHENTICATION-002, FR-AUTHENTICATION-003, FR-AUTHENTICATION-004 | __ | __ |
| backend/internal/handler/auth.go | FR-AUTHENTICATION-001, FR-AUTHENTICATION-002, FR-AUTHENTICATION-003, FR-AUTHENTICATION-004 | __ | __ |
| backend/internal/handler/me.go | FR-AUTHENTICATION-001, FR-AUTHENTICATION-002, FR-AUTHENTICATION-003, FR-AUTHENTICATION-004 | __ | __ |
| POST /api/v1/login | FR-AUTHENTICATION-001, FR-AUTHENTICATION-002, FR-AUTHENTICATION-003, FR-AUTHENTICATION-004 | __ | __ |
| POST /api/v1/logout | FR-AUTHENTICATION-001, FR-AUTHENTICATION-002, FR-AUTHENTICATION-003, FR-AUTHENTICATION-004 | __ | __ |
| GET /api/v1/me | FR-AUTHENTICATION-001, FR-AUTHENTICATION-002, FR-AUTHENTICATION-003, FR-AUTHENTICATION-004 | __ | __ |

## 3. ข้อค้นพบ

| F-ID | ชนิด | อยู่ที่ | ขัดกับ | รายละเอียด | ทีมตัดสิน |
|---|---|---|---|---|---|


