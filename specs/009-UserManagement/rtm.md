# RTM: จัดการบัญชีผู้ใช้งาน (010-UserManagement)

## 1. ตามรอยไปข้างหน้า (requirement ไป โค้ด ไป test)

| ID | AC | task | โค้ด (ไฟล์: ฟังก์ชัน) | test (ผล) | สถานะ |
|---|---|---|---|---|---|
| FR-USERMANAGEMENT-001 | AC-USERMANAGEMENT-001 | T-01 | frontend/src/pages/UserManagementPage.jsx (INITIAL_USERS/local state); backend/internal/handler/router.go (users route absent) | __ | __ |
| FR-USERMANAGEMENT-002 | AC-USERMANAGEMENT-002 | T-02 | frontend/src/pages/UserManagementPage.jsx (local state only); backend user-management handler/service/repository Not Found | __ | __ |
| FR-USERMANAGEMENT-003 | AC-USERMANAGEMENT-003 | T-03 | frontend/src/pages/UserManagementPage.jsx (local state only); backend account-status API Not Found | __ | __ |
| FR-USERMANAGEMENT-004 | AC-USERMANAGEMENT-004 | T-04 | UserManagementPage password reset and backend API Not Found | __ | __ |
| FR-USERMANAGEMENT-005 | AC-USERMANAGEMENT-005 | T-05 | frontend/src/App.js (/usermanagement under generic ProtectedRoute); backend/internal/handler/router.go (users route Not Found) | __ | __ |

หลักฐานไฟล์ทดสอบที่พบใน Feature (ไม่ยืนยันว่าครอบคลุมทุก AC): user_management_test.go: TestUserManagementLifecycleAndSecurity

## 2. ตามรอยย้อนกลับ (โค้ด ไป requirement)

| โค้ด (ไฟล์: ฟังก์ชัน หรือ endpoint) | อ้าง ID | ตรงกับข้อความใน spec ไหม | หมายเหตุ |
|---|---|---|---|
| frontend/src/pages/UserManagementPage.jsx | FR-USERMANAGEMENT-001, FR-USERMANAGEMENT-002, FR-USERMANAGEMENT-003, FR-USERMANAGEMENT-004, FR-USERMANAGEMENT-005 | __ | __ |
| frontend/src/App.js | FR-USERMANAGEMENT-001, FR-USERMANAGEMENT-002, FR-USERMANAGEMENT-003, FR-USERMANAGEMENT-004, FR-USERMANAGEMENT-005 | __ | __ |
| frontend/src/constants/menu.js | FR-USERMANAGEMENT-001, FR-USERMANAGEMENT-002, FR-USERMANAGEMENT-003, FR-USERMANAGEMENT-004, FR-USERMANAGEMENT-005 | __ | __ |

## 3. ข้อค้นพบ

| F-ID | ชนิด | อยู่ที่ | ขัดกับ | รายละเอียด | ทีมตัดสิน |
|---|---|---|---|---|---|

