# TASKS Inventory Service MVP
ทำทีละ task ตามลำดับ ห้ามข้าม ห้ามรวม scope
Endpoint ใช้ตาม API Contract ใน SPEC เท่านั้น

## Phase 0 Contract
T-01 สร้าง docs/openapi.yaml ครบ 20 endpoints ตาม SPEC
 DoD: paths และ status/error codes ตรง SPEC ทุก endpoint และผ่าน validator; เป็นแหล่งอ้างอิงของทุก task ต่อไป

## Phase 1 Walking skeleton
T-02 Test: database schema (ephemeral Postgres ต่อ test ผ่าน testcontainers-go, test helper package) — ครอบ equipment.status 4 ค่า, borrow_records.status 6 ค่า, borrow_records มี created_by_user_id FK + borrower_name text NOT NULL (ไม่มี start_date/requester_id/borrower_id/borrower_department เดิม), equipment_types table (id, name, min_quantity) พร้อม seed data, activity_logs มี resource_type/resource_id/metadata, partial unique index กัน AC-4
 DoD: go test ./internal/db/... รันแล้วแดง ครอบเงื่อนไข schema ครบทุกจุด; testcontainers สร้าง Postgres ชั่วคราวสำเร็จ (ยังไม่มี migration ให้ผ่าน)
T-03 Implement: database migration package ตาม T-02 (open Postgres, migrate, constraint AC-4, seed equipment_types), อัปเดต AGENTS.md Commands
 DoD: go test ./internal/db/... ผ่าน; migration รันผ่านไม่มี error และ teardown อัตโนมัติ; schema ตรง SPEC ทุกจุด; equipment_types มี seed data ครบทุก type ที่ใช้งานจริง
T-03b Dev environment: docker-compose สำหรับ dev PostgreSQL (แยกจาก ephemeral test instance) + pgAdmin preconfigure connection อัตโนมัติ, อัปเดต AGENTS.md Commands
 DoD: docker-compose up -d --build ได้ container dev DB + pgAdmin; เปิด http\://localhost:5050 เห็น dev database ทันทีไม่ต้องตั้งค่าเอง; ไม่กระทบ test tooling ของ T-02/T-03
T-04 Test: server bootstrap + GET /health + error format กลาง
 DoD: go test รันแล้วแดง ครอบ success/error shape ของ walking skeleton
T-05 Implement: Gin server + PostgreSQL bootstrap + /health + error mapping helper
 DoD: go test ผ่าน; health คืน 200; error response รูปแบบเดียวกันทั้งระบบ; go run ./cmd/server สตาร์ท port 8080 ได้
T-06 Test: activity log helper (insert user_id, action, resource_type, resource_id, metadata) — ใช้ร่วมทุก phase ถัดไป
 DoD: go test รันแล้วแดง ครอบ input ครบ
T-07 Implement: activity log helper ตาม T-06
 DoD: go test ผ่านรวม T-06; helper เป็น path เดียวที่เขียน activity_logs

## Phase 2 Equipment
T-08 Test: equipment create/list/update/delete + permissions (AC-1, AC-2, AC-10) รวม activity_logs (AC-9)
 DoD: go test รันแล้วแดง ครอบ success/validation/duplicate/forbidden/AC-9
T-09 Implement: equipment CRUD + permissions ตามบทบาท, เขียน activity_logs ทุก mutation
 DoD: go test ผ่าน; endpoint ตรง API Contract
T-10 Test: UI checklist หน้าอุปกรณ์ (loading/error/empty/success) + ฟอร์มสร้าง/แก้ไข
 DoD: checklist ครบ; ใช้ typed API client เท่านั้น ไม่เรียก fetch ตรง
T-11 Implement: React pages ดู/สร้าง/แก้ไขอุปกรณ์ ด้วย typed API client
 DoD: checklist ผ่านครบ; ข้อมูลตรงกับ backend

## Phase 1.5 Local Login (แทรกหลัง T-11)
T-11a Test: local login endpoint — POST /login รับ username+password,
  ตรวจ password ด้วย bcrypt เทียบกับ password_hash ใน users table,

  สำเร็จ → คืน session token/cookie (httpOnly + Secure + SameSite=Strict,

  มี expiry/TTL ชัดเจน), username ไม่พบ → 401, password ผิด → 401

  (error message ต้องเหมือนกันทุกตัวอักษรทั้งสองกรณี ป้องกัน user

  enumeration — assert เทียบ message ตรง ๆ ใน test), account ไม่ active

  → 403, POST /logout ล้าง session — ต้อง assert ว่า token/cookie เดิม

  ใช้ยิง endpoint ที่ต้อง auth ซ้ำหลัง logout แล้วได้ 401 จริง (ไม่ใช่

  แค่ endpoint คืน 200), logout โดยไม่มี session ที่ valid อยู่แล้ว

  ต้อง idempotent (ไม่ error)

  DoD: go test รันแล้วแดง ครอบ success/wrong-password/not-found/

  inactive/logout-invalidates-token/logout-idempotent/error-message-

  identical-across-401-cases
T-11b Implement: POST /login, POST /logout, เพิ่ม password_hash column
  ใน users table (migration), bcrypt hash ตอน seed/create user,

  ออก session token เก็บใน sessions table พร้อม expiry column (TTL

  กำหนดค่าได้ผ่าน config เช่น 24 ชม.) หรือ signed cookie ที่มี exp

  claim, cookie ตั้ง httpOnly+Secure+SameSite=Strict เสมอ (ไม่ใช่

  "แนะนำ" แต่บังคับ), แก้ RequireAuth middleware ให้ตรวจ token/cookie

  แทนการอ่าน username จาก X-Session-User header ตรง ๆ, logout ต้องลบ/

  mark-invalid session record ใน DB จริง (ไม่ใช่แค่ client ทิ้ง cookie),

  อัปเดต test helper ของ T-04–T-10 (equipment, activity log) ที่เคย

  จำลอง auth ผ่าน header ตรง ๆ ให้เปลี่ยนไป login ผ่าน endpoint จริงแล้ว

  แนบ token แทน — กัน regression เงียบ ๆ

  DoD: go test ./... ทั้ง repo ผ่าน (ไม่ใช่แค่ package auth); RequireAuth

  ไม่เชื่อ client-supplied username อีกต่อไป; forged

  X-Session-User header ไม่ผ่าน; login สำเร็จแล้วเรียก

  /api/v1/equipment ผ่านได้จริง; token หลัง logout ใช้ไม่ได้จริง

  (verify ด้วย request จริง ไม่ใช่แค่ mock)
T-11c Test: UI login page (loading/error/success), เก็บ session หลัง
  login, redirect ไปหน้าหลัก, logout เคลียร์ session และ redirect กลับ

  /login, พยายามเข้าหน้าอื่นก่อน login ต้องถูก redirect ไป /login

  (protected route)

  DoD: checklist ครบ; typed API client (authClient) เท่านั้น ไม่เรียก

  fetch ตรง; ครอบทั้ง route guard และ session persistence
T-11d Implement: 
  - src/api/authClient.js — typed client ใหม่ (login(), logout()) แยก

    จาก equipmentClient.js ตาม pattern เดิมของโปรเจกต์

  - src/pages/LoginPage.js — ฟอร์ม login เรียกผ่าน authClient

  - src/routes/ProtectedRoute.js — guard เช็ค session ก่อนเข้าหน้าอื่น

    ทั้งหมด (โฟลเดอร์ routes/ ยังไม่มีในโปรเจกต์ ต้องสร้างใหม่)

  - แก้ App.js เพิ่ม route /login และห่อ route ที่เหลือด้วย

    ProtectedRoute

  - session storage: httpOnly cookie (ไม่ต้องเก็บ token ฝั่ง JS เลย)

    หรือถ้าใช้ Authorization header ให้เก็บ token ใน memory/context

    เท่านั้น ห้าม localStorage/sessionStorage

  DoD: checklist ผ่านครบ; refresh หน้าเว็บแล้ว session ยังอยู่ (cookie)

  หรือ redirect ไป login ใหม่ (token in-memory) ตามที่เลือก; เข้า URL

  หน้า equipment ตรง ๆ โดยยังไม่ login ต้องเด้งไป /login จริง    

## Phase 3 Borrow requests
T-12 Test: create/list/detail + duplicate protection (AC-3, AC-4, AC-2b) — role User เท่านั้นสร้างได้ (created_by_user_id auto จาก context, ไม่รับจาก body), borrower_name รับจาก request body (required, ว่างเปล่า → 422), Admin/System Admin POST → 403, equipment ไม่พบ → 404, invalid borrow type, unavailable, duplicate (รวม concurrent test เช็ค partial unique index), filter query param (status/equipment_id/borrower_name), activity_logs (AC-9)
 DoD: go test รันแล้วแดง ครอบทุกกรณี รวม 403 ของ Admin/System Admin, 422 เมื่อ borrower_name ว่าง, filter 3 ตัว, AC-9; ไม่มี test BORROWER_NOT_FOUND/requester_id/borrower_department (ตัด concept "borrower เป็น user account" ทิ้งแล้ว)
T-13 Implement: create/list/detail endpoint — บังคับ role User เท่านั้น (Admin/System Admin → 403), created_by_user_id จาก authenticated context เสมอ, รับ borrower_name (required) จาก request body ตรง ๆ ไม่ validate เป็น FK, กฎซ้อน/สถานะเริ่มต้น/constraint ใน DB, filter query param (status/equipment_id/borrower_name), เขียน activity_logs ผ่าน helper
 DoD: go test ผ่าน; response ตรง API Contract (มี created_by_user_id/borrower_name, ไม่มี requester_id/borrower_id/borrower_department เดิม, POST body ไม่รับ created_by_user_id จาก client); เฉพาะ role User สร้างคำขอได้จริง
T-14 Test: approve/reject (AC-5, AC-5b) — สำเร็จ, ซ้ำ/ไม่ pending → 409, User → 403, activity_logs
 DoD: go test รันแล้วแดง ครอบ AC-5/AC-5b/AC-9
T-15 Implement: PUT .../approve, PUT .../reject, activity_logs
 DoD: go test ผ่าน; transition สถานะตรง SPEC
T-16 Test: return/confirm-return (AC-6, AC-6b) — สำเร็จ, คืนไม่ได้ → 409, User คืนของคนอื่น → 403, ยืนยันไม่ pending-return → 409, activity_logs
 DoD: go test รันแล้วแดง ครอบ AC-6/AC-6b/AC-9
T-17 Implement: POST .../return, PUT .../confirm-return, activity_logs
 DoD: go test ผ่าน; borrow lifecycle ตรง SPEC
T-18 Test: overdue detection (AC-6c) — temporary + approved + current_date > return_date → เกินกำหนดคืน ตอน query
 DoD: go test รันแล้วแดง ครอบเงื่อนไขวันที่ครบ
T-19 Implement: derived-status logic ใน repo/service query layer
 DoD: go test ผ่าน; overdue ทำงานตาม SPEC
T-20 Test: UI checklist ดู/สร้าง/อนุมัติ/ปฏิเสธ/คืน/รับคืน — ปุ่ม "คืนอุปกรณ์" (User) กับ "รับคืน" (Admin/System Admin) แยกกัน, ไม่แสดงปุ่ม/ฟอร์มสร้างคำขอให้ Admin/System Admin เห็น
 DoD: checklist ครบทุก action; typed API client เท่านั้น
T-21 Implement: React pages ดู/สร้างคำขอ (เฉพาะ role User, ไม่มี field เลือก borrower), อนุมัติ/ปฏิเสธ (Admin/System Admin), คืน/รับคืน (ปุ่มแยกตาม role)
 DoD: checklist ผ่านครบ; ข้อมูลตรงกับ backend

## Phase 4 Repair tickets
T-22 Test: repair ticket lifecycle (AC-7, AC-2c, AC-8) — สร้างสำเร็จ, ไม่พบ → 404, เลิกใช้งาน → 409, list/detail, completed/failed/invalid enum/closed/role check, activity_logs ทั้ง create และ status update
 DoD: go test รันแล้วแดง ครอบ AC-7/AC-2c/AC-8/AC-9
T-23 Implement: POST /repair-tickets, GET list/detail, PUT .../status, state transition อุปกรณ์อัตโนมัติ, activity_logs
 DoD: go test ผ่าน; endpoint + equipment state ตรง API Contract/AC
T-24 Test: UI checklist ดู/สร้าง/อัปเดตสถานะใบแจ้งซ่อม
 DoD: checklist ครบ; ปุ่มอัปเดตสถานะเห็นเฉพาะ Admin/System Admin
T-25 Implement: React pages ดู/สร้างใบแจ้งซ่อม + อัปเดตสถานะ (Admin/System Admin เท่านั้น)
 DoD: checklist ผ่านครบ; ข้อมูลตรงกับ backend

## Phase 5 Import and reporting
T-26 Test: POST /import (CSV) — header row บังคับ, validation/duplicate, response {total, success, failed}, activity_logs
 DoD: go test รันแล้วแดง ครอบ success/error ครบ
T-27 Implement: POST /import, activity_logs
 DoD: go test ผ่าน; response ตรง SPEC
T-28 Test: GET /dashboard (System Admin 4 KPI global รวม equipment_below_minimum, Admin 5 KPI global รวม equipment_below_minimum, User 4 KPI scope เฉพาะรายการที่ created_by_user_id = authenticated user เท่านั้น + cross-user isolation — equipment_below_minimum คำนวณจาก COUNT อุปกรณ์สถานะ "ในคลัง" ต่อ type เทียบกับ equipment_types.min_quantity ที่ seed ไว้), GET /reports (ทุก type, Admin/System Admin เท่านั้น, User → 403, from/to กรองด้วย created_at), GET /activity-logs (เรียงล่าสุด)
 DoD: go test รันแล้วแดง ครอบทั้ง 3 endpoint, scope ด้วย created_by_user_id/global count, role restriction, filter; test equipment_below_minimum ครอบกรณี type ที่ต่ำกว่า/เท่ากับ/สูงกว่า min_quantity
T-29 Implement: GET /dashboard (global สำหรับ Admin/System Admin รวม equipment_below_minimum, scope ด้วย created_by_user_id สำหรับ User ทั้ง 4 KPI), GET /reports (บังคับ Admin/System Admin, filter created_at), GET /activity-logs
 DoD: go test ผ่าน; response ตรง SPEC (ไม่มี requester_id/start_date/borrower_id เดิม); dashboard scope ด้วย created_by_user_id ถูกต้อง; equipment_below_minimum คำนวณจาก equipment_types.min_quantity (ไม่มี endpoint แก้ไขค่านี้ใน MVP); reports บังคับ role ถูกต้อง
T-30 Test: UI checklist นำเข้าข้อมูล (เมนูแยก), แดชบอร์ด, รายงาน, activity-logs
 DoD: checklist ครบทุกหน้า; ไม่มี component เรียก fetch ตรง
T-31 Implement: React pages นำเข้าข้อมูล (Admin/System Admin), แดชบอร์ด, รายงาน (Admin/System Admin), activity-logs
 DoD: checklist ผ่านครบ; ข้อมูลตรงกับ backend

## Phase 6 Hardening
T-32 Quality gates บนเครื่อง: golangci-lint run && gosec ./... && govulncheck ./... และ npm run lint && npm run build
 DoD: ผ่านครบทั้ง 4 คำสั่ง exit code 0 ไม่มี finding ค้าง
T-33 CI ด้วย GitHub Actions (build/test/lint backend+frontend) รันอัตโนมัติบน PR
 DoD: workflow เขียวบน branch ที่ตั้งไว้
T-34 Cross-agent review ด้วย session ใหม่ เทียบ spec/plan/tasks/implementation/test coverage
 DoD: มี review report; issues บันทึกเป็น task ตามมา ไม่แก้เงียบ ๆ ใน task นี้
 
## Phase 7 User Management
T-35 Update Contract: User Management
 อัปเดต SPEC และ docs/openapi.yaml ให้รองรับ User Management ก่อนเริ่ม implementation

 เพิ่ม API:
 - GET /api/v1/users
 - POST /api/v1/users
 - PUT /api/v1/users/{id}
 - PUT /api/v1/users/{id}/status
 - PUT /api/v1/users/{id}/password

 เฉพาะ System Admin เท่านั้น; unauthenticated → 401, Admin/User → 403

 เพิ่ม schemas:
 - ManagedUser
 - UserCreateRequest
 - UserUpdateRequest
 - UserStatusUpdateRequest
 - UserPasswordResetRequest

 ManagedUser มีเฉพาะ id, username, role, is_active, created_at, updated_at
 ห้ามมี password/password_hash ใน response

 ใช้ SessionAuth cookie `session_token` เดิม ห้ามเพิ่ม JWT/authentication scheme ใหม่

 Database contract ของ users ต้องตรงกับฐานข้อมูลจริง:
 id, username, password_hash, is_active, role และเพิ่ม created_at/updated_at
 โดย migration ต้อง preserve existing data

 DoD: SPEC + docs/openapi.yaml สอดคล้องกัน, OpenAPI ผ่าน validator,
 status/error codes ครบ, permission ระบุ System Admin only ชัดเจน
T-36 Test: User Management backend — Local Account + permissions
 ครอบ GET /users, POST /users, PUT /users/:id,
 PUT /users/:id/status, PUT /users/:id/password

 - System Admin → เข้าถึงได้
 - Admin/User → 403
 - ไม่ได้ login → 401
 - list/create/update/reset password/status สำเร็จ
 - username ว่าง → 422
 - username ซ้ำ → 409 USERNAME_DUPLICATED
 - password ว่าง/ไม่ผ่าน validation → 422
 - invalid role → 422
 - user ไม่พบ → 404 USER_NOT_FOUND
 - password ใหม่ต้องถูก hash ก่อนเก็บ
 - password/password_hash ห้ามปรากฏใน API response
 - inactive user ต้อง login ไม่ได้
 - System Admin disable account ตัวเองไม่ได้
 - System Admin เปลี่ยน role ตัวเองไม่ได้
 - ห้ามทำให้ active System Admin เหลือ 0 คน
 - ทุก mutation ต้องเขียน activity_logs
 - activity_logs ห้ามเก็บ plain password หรือ password_hash

 DoD: go test รันแล้วแดง ครบ success/validation/duplicate/
 unauthorized/forbidden/security/activity_logs และไม่มี API ใดเชื่อ
 role หรือ user id ที่ client ส่งมาเพื่อ authorize
T-37 Implement: User Management backend สำหรับ Local Account
 ใช้ authentication/session เดิมของระบบ (httpOnly cookie session)
 ไม่เพิ่ม JWT และไม่สร้างระบบ auth ใหม่

 Database ปัจจุบันมีข้อมูลใช้งานจริงอยู่แล้ว
 ห้าม DROP/TRUNCATE users, reset database/volume, เปลี่ยน id ของ user เดิม,
 overwrite password_hash เดิม, เปลี่ยน role/is_active เดิมโดย migration,
 หรือ seed ทับ account เดิม

 users ปัจจุบันมี id, username, password_hash, is_active, role
 เพิ่มแบบ backward-compatible เท่านั้น:
 - created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
 - updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
 ด้วย ALTER TABLE ... ADD COLUMN IF NOT EXISTS

 สำหรับ record เดิม created_at/updated_at ใช้เวลาที่ migration ถูก apply
 เพราะไม่มี historical timestamp เดิม ห้ามสร้างข้อมูลย้อนหลังขึ้นมาเอง

 ทุก UPDATE user ต้องตั้ง updated_at = CURRENT_TIMESTAMP

 เพิ่ม API:
 - GET /api/v1/users
 - POST /api/v1/users
 - PUT /api/v1/users/:id
 - PUT /api/v1/users/:id/status
 - PUT /api/v1/users/:id/password

 เฉพาะ authenticated role=system_admin เท่านั้น

 การสร้าง user:
 - username required/unique
 - password required และ hash ด้วย bcrypt
 - role เฉพาะ system_admin/admin/user
 - ห้ามเก็บ plain password

 การแก้ไข:
 - แก้ username/role
 - enable/disable ผ่าน is_active
 - reset password
 - inactive account login ไม่ได้
 - ห้าม hard delete

 Self-protection:
 - System Admin เปลี่ยน username ตัวเองได้
 - System Admin reset password ตัวเองได้
 - ห้าม disable account ตัวเอง
 - ห้ามเปลี่ยน role ตัวเอง
 - ห้าม disable/change role ของ System Admin คนสุดท้ายจน active System Admin เหลือ 0

 ทุก mutation เขียน activity_logs ผ่าน helper เดิม
 ห้าม password/password_hash ใน activity_logs

 DoD: go test ./... ผ่านทั้ง repo; Admin/User → 403; unauthenticated → 401;
 password hash ถูกต้อง; inactive login ไม่ได้; response ไม่มี password/hash;
 existing data ไม่สูญหาย; active System Admin ไม่เหลือ 0; logs ครบ
T-38 Test: UI checklist หน้า User Management
 Route: /user-management

 เฉพาะ System Admin:
 - เห็นเมนู "จัดการผู้ใช้งาน"
 - เข้า route ได้
 - เพิ่ม/แก้ไข user
 - enable/disable
 - reset password

 Admin/User:
 - ไม่เห็นเมนู
 - เข้า URL ตรงไม่ได้
 - redirect หรือ Access Denied ตาม route guard

 ตาราง:
 ลำดับ, Username, Role, Status, วันที่สร้าง, Action

 มี search username + filter role + filter Active/Inactive

 Create User Modal:
 Username*, Password*, Confirm Password*, Role*

 Edit User Modal:
 Username*, Role*, Status

 Reset Password Modal:
 Password ใหม่*, Confirm Password ใหม่*

 ต้องมี confirm dialog ก่อน disable account
 รองรับ loading/error/empty/success/submitting
 ใช้ userClient เท่านั้น ห้าม component เรียก fetch ตรง

 DoD: checklist ผ่านครบ; UI permission ตรง backend;
 System Admin ใช้งานได้ครบ; Admin/User เข้าไม่ได้;
 ไม่มี password ถูกแสดงกลับมาจาก backend
T-39 Implement: React User Management
 สร้าง:
 - frontend/src/api/userClient.js
 - frontend/src/pages/UserManagementPage.jsx

 แก้:
 - App.js
 - Sidebar/navigation
 - route guard ที่เกี่ยวข้อง

 userClient.js:
 - listUsers()
 - createUser(payload)
 - updateUser(id, payload)
 - updateUserStatus(id, isActive)
 - resetUserPassword(id, payload)

 ทุก request ใช้ credentials: 'include' ตาม API client pattern เดิม

 หน้า User Management:
 - ตาราง user
 - search/filter
 - Create/Edit/Reset Password modal
 - Enable/Disable confirmation
 - refresh หลัง mutation สำเร็จ

 เมนูแสดงเฉพาะ user?.role === 'system_admin'
 route /user-management ต้องมี role guard
 Backend เป็น authority หลักในการตรวจ permission

 ห้าม public register, JWT, localStorage/sessionStorage token,
 hard delete user, แสดง password เดิม หรือส่ง password_hash มาหน้าเว็บ

 DoD: checklist T-38 ผ่านครบ; System Admin จัดการ Local User ได้จริง;
 Admin/User ไม่เห็นเมนูและเข้า route ไม่ได้; session เดิมยังทำงาน;
 ทุก API ผ่าน userClient; npm run build ผ่าน
T-40 User Management integration + security verification
 ทดสอบ end-to-end:
 1. System Admin login และเปิด User Management
 2. สร้าง User ใหม่ แล้ว User ใหม่ login ได้
 3. User เข้า /user-management ไม่ได้
 4. System Admin เปลี่ยน role User → Admin และ permission เปลี่ยนตาม
 5. reset password แล้ว password เก่า login ไม่ได้/password ใหม่ login ได้
 6. disable แล้ว login ไม่ได้; enable แล้ว login ได้อีกครั้ง
 7. activity_logs มี create/update/status/password reset ครบ
 8. ไม่มี plain password/password_hash ใน logs หรือ API response
 9. System Admin disable account ตัวเองไม่ได้
 10. System Admin เปลี่ยน role ตัวเองไม่ได้
 11. ไม่สามารถทำให้ active System Admin เหลือ 0 คน
 12. ตรวจว่า user/borrow/repair/activity/session เดิมยังอ้าง FK เดิมได้
     และข้อมูลเดิมไม่ถูกลบหรือเปลี่ยน id

 Regression:
 go test ./...
 npm run lint
 npm run build

 DoD: flow ผ่านครบ; auth เดิมไม่ regression;
 borrow/repair/equipment/import/dashboard/report ยังทำงาน;
 permission frontend/backend ตรงกัน; existing data ปลอดภัย;
 ไม่มี security regression จาก User Management