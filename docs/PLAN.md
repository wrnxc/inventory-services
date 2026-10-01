# PLAN Inventory Service MVP

## Backend foundation
- Build the backend around Gin with clear layers: handler → service → repo.
- Use PostgreSQL via Docker for persistence and enforce business rules in the service layer and database constraints.
- Implement error mapping from typed errors to HTTP status codes and the spec’s machine-readable error format.
## Core domain flows
- Implement equipment create/read/update/delete with role-based permissions and uniqueness rules for asset name and serial number.
- Implement borrow-request lifecycle: create, approve, reject, return, confirm-return, and overdue handling for temporary borrows.
- Implement repair-ticket lifecycle and automatic equipment state changes when a ticket is completed or failed.
- Persist all relevant actions to activity logs.
## Import and reporting
- Implement CSV import for equipment data and return summary results as total, success, and failed.
- Provide read endpoints for dashboard, reports, and activity logs aligned to the spec.
## User management
- Provide local user management for System Admin only.
- Allow System Admin to create users, update username/role, enable or disable accounts, and reset passwords.
- Keep local authentication based on the existing httpOnly cookie session; do not introduce public registration or JWT.
- Preserve user history by disabling accounts instead of hard deleting them.
- Prevent a System Admin from disabling their own account or changing their own role.
- Prevent changes that would leave the system with zero active System Admin accounts.
- Persist User Management mutations to activity logs without storing plain passwords or password hashes.
## Frontend
- Build React pages for equipment, borrow requests, repair tickets, dashboard, reports, and System Admin user management.
- Restrict the User Management navigation entry and route to System Admin.
- Keep components presentation-only and use centralized API client modules aligned with docs/openapi.yaml rather than direct fetch calls.
## Testing
- Add backend tests with Go test and httptest using PostgreSQL-backed tests with one database per test.
- Validate main success and error cases so behavior matches the spec.
- Add authorization and security regression coverage for User Management.
## ข้อควรรู้ PostgreSQL สำหรับ AI (ต่างจาก SQLite)
- FK enforcement เปิดอยู่โดย default เสมอ ไม่ต้องตั้งค่าเพิ่ม แต่ต้องระวังลำดับ INSERT/DELETE
- ใช้ MVCC ไม่มีปัญหา "database is locked" — สำหรับ AC-4 ให้พึ่ง unique constraint violation (23505) จับ race condition
- ตั้ง statement_timeout (เช่น 5000ms) ทุก connection
- Auto-increment ใช้ SERIAL, timestamp ใช้ TIMESTAMPTZ เสมอ
- testcontainers-go (T-02) ให้ container แยกต่อ test อยู่แล้ว แต่ spin up/teardown ช้ากว่า SQLite in-memory
- Database ที่ใช้งานจริงมีข้อมูลอยู่แล้ว การ migration สำหรับ User Management ต้อง backward-compatible และห้าม DROP/TRUNCATE/reset ข้อมูลเดิม