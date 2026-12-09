# RTM: เบิกและคืนอุปกรณ์ (003-BorrowRequest)

## 1. ตามรอยไปข้างหน้า (requirement ไป โค้ด ไป test)

| ID | AC | task | โค้ด (ไฟล์: ฟังก์ชัน) | test (ผล) | สถานะ |
|---|---|---|---|---|---|
| FR-BORROWREQUEST-001 | AC-BORROWREQUEST-001 | T-01 | backend/internal/handler/borrow.go (CreateBorrowRequestHandler); backend/internal/service/borrow.go (CreateBorrowRequest) | __ | __ |
| FR-BORROWREQUEST-002 | AC-BORROWREQUEST-002 | T-02 | backend/internal/repo/borrow.go (InsertBorrowRequest; mapBorrowPostgresError); one_active_borrow_per_equipment index | __ | __ |
| FR-BORROWREQUEST-003 | AC-BORROWREQUEST-003 | T-03 | backend/internal/handler/borrow.go (ApproveBorrowRequestHandler; RejectBorrowRequestHandler); backend/internal/service/borrow.go (ApproveBorrowRequest; RejectBorrowRequest) | __ | __ |
| FR-BORROWREQUEST-004 | AC-BORROWREQUEST-004 | T-04 | backend/internal/handler/borrow.go (ReturnBorrowRequestHandler; ConfirmReturnBorrowRequestHandler); backend/internal/service/borrow.go (RequestReturnBorrowRequest; ConfirmReturnBorrowRequest) | __ | __ |
| FR-BORROWREQUEST-005 | AC-BORROWREQUEST-005 | T-05 | backend/internal/handler/borrow.go (ListBorrowRequestsHandler); backend/internal/repo/borrow.go (ListBorrowRequests) | __ | __ |


## 2. ตามรอยย้อนกลับ (โค้ด ไป requirement)

| โค้ด (ไฟล์: ฟังก์ชัน หรือ endpoint) | อ้าง ID | ตรงกับข้อความใน spec ไหม | หมายเหตุ |
|---|---|---|---|
| frontend/src/pages/BorrowRequestPage.jsx | FR-BORROWREQUEST-001, FR-BORROWREQUEST-002, FR-BORROWREQUEST-003, FR-BORROWREQUEST-004, FR-BORROWREQUEST-005 | __ | __ |
| frontend/src/pages/BorrowRequestFormDialog.jsx | FR-BORROWREQUEST-001, FR-BORROWREQUEST-002, FR-BORROWREQUEST-003, FR-BORROWREQUEST-004, FR-BORROWREQUEST-005 | __ | __ |
| frontend/src/api/borrowClient.js | FR-BORROWREQUEST-001, FR-BORROWREQUEST-002, FR-BORROWREQUEST-003, FR-BORROWREQUEST-004, FR-BORROWREQUEST-005 | __ | __ |
| backend/internal/handler/borrow.go | FR-BORROWREQUEST-001, FR-BORROWREQUEST-002, FR-BORROWREQUEST-003, FR-BORROWREQUEST-004, FR-BORROWREQUEST-005 | __ | __ |
| GET /api/v1/borrow-requests | FR-BORROWREQUEST-001, FR-BORROWREQUEST-002, FR-BORROWREQUEST-003, FR-BORROWREQUEST-004, FR-BORROWREQUEST-005 | __ | __ |
| GET /api/v1/borrow-requests/next-request-no | FR-BORROWREQUEST-001, FR-BORROWREQUEST-002, FR-BORROWREQUEST-003, FR-BORROWREQUEST-004, FR-BORROWREQUEST-005 | __ | __ |
| GET /api/v1/borrow-requests/:id | FR-BORROWREQUEST-001, FR-BORROWREQUEST-002, FR-BORROWREQUEST-003, FR-BORROWREQUEST-004, FR-BORROWREQUEST-005 | __ | __ |
| POST /api/v1/borrow-requests | FR-BORROWREQUEST-001, FR-BORROWREQUEST-002, FR-BORROWREQUEST-003, FR-BORROWREQUEST-004, FR-BORROWREQUEST-005 | __ | __ |
| PUT /api/v1/borrow-requests/:id/approve | FR-BORROWREQUEST-001, FR-BORROWREQUEST-002, FR-BORROWREQUEST-003, FR-BORROWREQUEST-004, FR-BORROWREQUEST-005 | __ | __ |
| PUT /api/v1/borrow-requests/:id/reject | FR-BORROWREQUEST-001, FR-BORROWREQUEST-002, FR-BORROWREQUEST-003, FR-BORROWREQUEST-004, FR-BORROWREQUEST-005 | __ | __ |
| POST /api/v1/borrow-requests/:id/return | FR-BORROWREQUEST-001, FR-BORROWREQUEST-002, FR-BORROWREQUEST-003, FR-BORROWREQUEST-004, FR-BORROWREQUEST-005 | __ | __ |
| PUT /api/v1/borrow-requests/:id/confirm-return | FR-BORROWREQUEST-001, FR-BORROWREQUEST-002, FR-BORROWREQUEST-003, FR-BORROWREQUEST-004, FR-BORROWREQUEST-005 | __ | __ |

## 3. ข้อค้นพบ

| F-ID | ชนิด | อยู่ที่ | ขัดกับ | รายละเอียด | ทีมตัดสิน |
|---|---|---|---|---|---|

