# RTM: แจ้งซ่อมและจัดการการซ่อม (004-Repair)

## 1. ตามรอยไปข้างหน้า (requirement ไป โค้ด ไป test)

| ID | AC | task | โค้ด (ไฟล์: ฟังก์ชัน) | test (ผล) | สถานะ |
|---|---|---|---|---|---|
| FR-REPAIRTICKET-001 | AC-REPAIRTICKET-001 | T-01 | backend/internal/handler/repair_ticket.go (CreateRepairTicketHandler); backend/internal/service/repair_ticket.go (CreateRepairTicket); backend/internal/repo/repair_ticket.go (InsertRepairTicket) | __ | __ |
| FR-REPAIRTICKET-002 | AC-REPAIRTICKET-002 | T-02 | backend/internal/handler/repair_ticket.go (ListRepairTicketsHandler; GetRepairTicketHandler); backend/internal/service/repair_ticket.go (ListRepairTickets; GetRepairTicket) | __ | __ |
| FR-REPAIRTICKET-003 | AC-REPAIRTICKET-003 | T-03 | backend/internal/handler/repair_ticket.go (UpdateRepairTicketStatusHandler); backend/internal/repo/repair_ticket.go (allowedRepairTransition; UpdateRepairTicketStatus) | __ | __ |
| FR-REPAIRTICKET-004 | AC-REPAIRTICKET-004 | T-04 | backend/internal/service/repair_ticket.go (validateRepairTicketInput) | __ | __ |


## 2. ตามรอยย้อนกลับ (โค้ด ไป requirement)

| โค้ด (ไฟล์: ฟังก์ชัน หรือ endpoint) | อ้าง ID | ตรงกับข้อความใน spec ไหม | หมายเหตุ |
|---|---|---|---|
| frontend/src/pages/RepairTicketPage.jsx | FR-REPAIRTICKET-001, FR-REPAIRTICKET-002, FR-REPAIRTICKET-003, FR-REPAIRTICKET-004 | __ | __ |
| frontend/src/pages/RepairTicketFormDialog.jsx | FR-REPAIRTICKET-001, FR-REPAIRTICKET-002, FR-REPAIRTICKET-003, FR-REPAIRTICKET-004 | __ | __ |
| frontend/src/api/repairClient.js | FR-REPAIRTICKET-001, FR-REPAIRTICKET-002, FR-REPAIRTICKET-003, FR-REPAIRTICKET-004 | __ | __ |
| backend/internal/handler/repair_ticket.go | FR-REPAIRTICKET-001, FR-REPAIRTICKET-002, FR-REPAIRTICKET-003, FR-REPAIRTICKET-004 | __ | __ |
| GET /api/v1/repair-tickets | FR-REPAIRTICKET-001, FR-REPAIRTICKET-002, FR-REPAIRTICKET-003, FR-REPAIRTICKET-004 | __ | __ |
| POST /api/v1/repair-tickets | FR-REPAIRTICKET-001, FR-REPAIRTICKET-002, FR-REPAIRTICKET-003, FR-REPAIRTICKET-004 | __ | __ |
| GET /api/v1/repair-tickets/:id | FR-REPAIRTICKET-001, FR-REPAIRTICKET-002, FR-REPAIRTICKET-003, FR-REPAIRTICKET-004 | __ | __ |
| PUT /api/v1/repair-tickets/:id/status | FR-REPAIRTICKET-001, FR-REPAIRTICKET-002, FR-REPAIRTICKET-003, FR-REPAIRTICKET-004 | __ | __ |

## 3. ข้อค้นพบ

| F-ID | ชนิด | อยู่ที่ | ขัดกับ | รายละเอียด | ทีมตัดสิน |
|---|---|---|---|---|---|

