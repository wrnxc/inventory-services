# RTM: ประวัติการใช้งาน (008-ActivityLog)

## 1. ตามรอยไปข้างหน้า (requirement ไป โค้ด ไป test)

| ID | AC | task | โค้ด (ไฟล์: ฟังก์ชัน) | test (ผล) | สถานะ |
|---|---|---|---|---|---|
| FR-ACTIVITYLOGS-001 | AC-ACTIVITYLOGS-001 | T-01 | backend/internal/service/activity_log.go (RecordActivityLog); backend/internal/repo/activity_log.go (RecordActivityLog) | __ | __ |
| FR-ACTIVITYLOGS-002 | AC-ACTIVITYLOGS-002 | T-02 | backend/internal/service/activity_log.go (RecordActivityLog); activity_log JSON metadata field | __ | __ |
| FR-ACTIVITYLOGS-003 | AC-ACTIVITYLOGS-003 | T-03 | backend/internal/handler/repair_ticket.go (ListActivityLogsHandler); backend/internal/service/repair_ticket.go (ListActivityLogs); frontend/src/pages/ActivityLogPage.jsx (ActivityLogPage) | __ | __ |
| FR-ACTIVITYLOGS-004 | AC-ACTIVITYLOGS-004 | T-04 | backend/internal/repo/repair_ticket.go (ListActivityLogs) | __ | __ |


## 2. ตามรอยย้อนกลับ (โค้ด ไป requirement)

| โค้ด (ไฟล์: ฟังก์ชัน หรือ endpoint) | อ้าง ID | ตรงกับข้อความใน spec ไหม | หมายเหตุ |
|---|---|---|---|
| frontend/src/pages/ActivityLogPage.jsx | FR-ACTIVITYLOGS-001, FR-ACTIVITYLOGS-002, FR-ACTIVITYLOGS-003, FR-ACTIVITYLOGS-004 | __ | __ |
| frontend/src/api/activityLogClient.js | FR-ACTIVITYLOGS-001, FR-ACTIVITYLOGS-002, FR-ACTIVITYLOGS-003, FR-ACTIVITYLOGS-004 | __ | __ |
| frontend/src/api/activityFormatter.js | FR-ACTIVITYLOGS-001, FR-ACTIVITYLOGS-002, FR-ACTIVITYLOGS-003, FR-ACTIVITYLOGS-004 | __ | __ |
| backend/internal/handler/repair_ticket.go | FR-ACTIVITYLOGS-001, FR-ACTIVITYLOGS-002, FR-ACTIVITYLOGS-003, FR-ACTIVITYLOGS-004 | __ | __ |
| GET /api/v1/activity-logs | FR-ACTIVITYLOGS-001, FR-ACTIVITYLOGS-002, FR-ACTIVITYLOGS-003, FR-ACTIVITYLOGS-004 | __ | __ |

## 3. ข้อค้นพบ

| F-ID | ชนิด | อยู่ที่ | ขัดกับ | รายละเอียด | ทีมตัดสิน |
|---|---|---|---|---|---|
