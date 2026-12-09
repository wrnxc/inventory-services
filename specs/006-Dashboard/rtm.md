# RTM: แดชบอร์ด (006-Dashboard)

## 1. ตามรอยไปข้างหน้า (requirement ไป โค้ด ไป test)

| ID | AC | task | โค้ด (ไฟล์: ฟังก์ชัน) | test (ผล) | สถานะ |
|---|---|---|---|---|---|
| FR-DASHBOARD-001 | AC-DASHBOARD-001 | T-01 | backend/internal/handler/dashboard.go (DashboardHandler); backend/internal/service/dashboard.go (GetDashboard); backend/internal/repo/analytics.go (GetDashboardCounts) | __ | __ |
| FR-DASHBOARD-002 | AC-DASHBOARD-002 | T-02 | frontend/src/pages/DashboardPage.jsx (ROLE_KEYS); backend/internal/service/dashboard.go (GetDashboard); backend/internal/repo/analytics.go (GetDashboardCounts) | __ | __ |
| FR-DASHBOARD-003 | AC-DASHBOARD-003 | T-03 | frontend/src/pages/DashboardPage.jsx (DashboardPage loading/error state) | __ | __ |


## 2. ตามรอยย้อนกลับ (โค้ด ไป requirement)

| โค้ด (ไฟล์: ฟังก์ชัน หรือ endpoint) | อ้าง ID | ตรงกับข้อความใน spec ไหม | หมายเหตุ |
|---|---|---|---|
| frontend/src/pages/DashboardPage.jsx | FR-DASHBOARD-001, FR-DASHBOARD-002, FR-DASHBOARD-003 | __ | __ |
| frontend/src/api/dashboardClient.js | FR-DASHBOARD-001, FR-DASHBOARD-002, FR-DASHBOARD-003 | __ | __ |
| backend/internal/handler/dashboard.go | FR-DASHBOARD-001, FR-DASHBOARD-002, FR-DASHBOARD-003 | __ | __ |
| GET /api/v1/dashboard | FR-DASHBOARD-001, FR-DASHBOARD-002, FR-DASHBOARD-003 | __ | __ |

## 3. ข้อค้นพบ

| F-ID | ชนิด | อยู่ที่ | ขัดกับ | รายละเอียด | ทีมตัดสิน |
|---|---|---|---|---|---|
