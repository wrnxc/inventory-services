# RTM: รายงานสรุป (007-Report)

## 1. ตามรอยไปข้างหน้า (requirement ไป โค้ด ไป test)

| ID | AC | task | โค้ด (ไฟล์: ฟังก์ชัน) | test (ผล) | สถานะ |
|---|---|---|---|---|---|
| FR-REPORTS-001 | AC-REPORTS-001 | T-01 | backend/internal/handler/report.go (ReportsHandler); backend/internal/repo/analytics.go (GetReport) | __ | __ |
| FR-REPORTS-002 | AC-REPORTS-002 | T-02 | backend/internal/repo/analytics.go (GetReport); frontend/src/pages/ReportPage.jsx (ExcelJS export; window.print) | __ | __ |
| FR-REPORTS-003 | AC-REPORTS-003 | T-03 | backend/internal/handler/report.go (ReportsHandler authorization); frontend/src/pages/ReportPage.jsx (role-gated UI) | __ | __ |

หลักฐานไฟล์ทดสอบที่พบใน Feature (ไม่ยืนยันว่าครอบคลุมทุก AC): dashboard_report_test.go: TestDashboardReportsAndActivityLogs

## 2. ตามรอยย้อนกลับ (โค้ด ไป requirement)

| โค้ด (ไฟล์: ฟังก์ชัน หรือ endpoint) | อ้าง ID | ตรงกับข้อความใน spec ไหม | หมายเหตุ |
|---|---|---|---|
| frontend/src/pages/ReportPage.jsx | FR-REPORTS-001, FR-REPORTS-002, FR-REPORTS-003 | __ | __ |
| frontend/src/api/reportClient.js | FR-REPORTS-001, FR-REPORTS-002, FR-REPORTS-003 | __ | __ |
| frontend/src/components/table/StockReportTable.jsx | FR-REPORTS-001, FR-REPORTS-002, FR-REPORTS-003 | __ | __ |
| backend/internal/handler/report.go | FR-REPORTS-001, FR-REPORTS-002, FR-REPORTS-003 | __ | __ |
| GET /api/v1/reports | FR-REPORTS-001, FR-REPORTS-002, FR-REPORTS-003 | __ | __ |

## 3. ข้อค้นพบ

| F-ID | ชนิด | อยู่ที่ | ขัดกับ | รายละเอียด | ทีมตัดสิน |
|---|---|---|---|---|---|

