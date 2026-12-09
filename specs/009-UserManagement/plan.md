# แผนงานสำหรับ Feature: จัดการบัญชีผู้ใช้งาน (010-UserManagement)

## 1. สรุปแนวทาง

- ดูบัญชี: เห็นชื่อบัญชี บทบาทและสถานะ (FR-USERMANAGEMENT-001, AC-USERMANAGEMENT-001)
- เพิ่มและแก้ไขบัญชี: ข้อมูลบัญชีถูกบันทึกถาวรตามเป้าหมาย (FR-USERMANAGEMENT-002, AC-USERMANAGEMENT-002)
- เปลี่ยนสถานะบัญชี: บัญชีถูกระงับโดยไม่ทำลายประวัติ (FR-USERMANAGEMENT-003, AC-USERMANAGEMENT-003)
- เปลี่ยนรหัสผ่าน: รหัสผ่านใหม่ใช้ได้จริงตามเป้าหมาย (FR-USERMANAGEMENT-004, AC-USERMANAGEMENT-004)
- ป้องกันผู้ไม่มีสิทธิ์: ระบบปฏิเสธตามเป้าหมาย (FR-USERMANAGEMENT-005, AC-USERMANAGEMENT-005)

## 2. เทคโนโลยีที่ใช้

| สิ่งที่เลือก | มาจาก | หมายเหตุ |
|---|---|---|
| React / JavaScript | src.zip | ส่วนติดต่อผู้ใช้ |
| Go / Gin | backend.zip | ระบบหลัก; ไม่พบ API เฉพาะ Feature |
| PostgreSQL | migration.go | ข้อมูลระบบหลัก |

## 3. โมเดลข้อมูล

| Entity | ฟิลด์หลัก | รองรับ FR / NFR |
|---|---|---|
| users | users: id, username, password_hash, is_active, role, created_at, updated_at | FR-USERMANAGEMENT-001, FR-USERMANAGEMENT-002, FR-USERMANAGEMENT-003, FR-USERMANAGEMENT-004, FR-USERMANAGEMENT-005 |

## 4. API / หน้าจอ

- `ไม่มี API เฉพาะที่พบใน router.go`
- `frontend/src/pages/UserManagementPage.jsx`
- `frontend/src/App.js`
- `frontend/src/constants/menu.js`

## 5. ตารางตรวจ Constraints

| ข้อกำหนดใน Constraints ของ spec (ไม่มี Constraint ID ระบุไว้) | ถูกนำไปใช้ที่ไหนใน plan | สถานะ |
|---|---|---|
| เป้าหมายให้ System Admin จัดการบัญชีเท่านั้น | โมเดลข้อมูล / หน้าจอ / API ข้างต้น | พบโค้ดบางส่วน / ยังไม่ครบ |
| ปัจจุบันหน้าใช้ mock/local state | โมเดลข้อมูล / หน้าจอ / API ข้างต้น | พบโค้ดบางส่วน / ยังไม่ครบ |

## 6. แผนทดสอบจาก Acceptance Criteria

| AC ID | ชื่อ test | ทดสอบอย่างไร |
|---|---|---|
| AC-USERMANAGEMENT-001 | TC-USERMANAGEMENT-001 (กรณีทดสอบที่เสนอ) | System Admin เข้าหน้าจัดการผู้ใช้; เปิดรายการ; ตรวจว่าเห็นชื่อบัญชี บทบาทและสถานะ |
| AC-USERMANAGEMENT-002 | TC-USERMANAGEMENT-002 (กรณีทดสอบที่เสนอ) | System Admin มีข้อมูลบัญชี; บันทึกบัญชีใหม่หรือแก้ไข; ตรวจว่าข้อมูลบัญชีถูกบันทึกถาวรตามเป้าหมาย |
| AC-USERMANAGEMENT-003 | TC-USERMANAGEMENT-003 (กรณีทดสอบที่เสนอ) | มีบัญชีที่ต้องระงับ; เปลี่ยนสถานะ; ตรวจว่าบัญชีถูกระงับโดยไม่ทำลายประวัติ |
| AC-USERMANAGEMENT-004 | TC-USERMANAGEMENT-004 (กรณีทดสอบที่เสนอ) | มีบัญชีที่ต้องเปลี่ยนรหัสผ่าน; กำหนดรหัสผ่านใหม่; ตรวจว่ารหัสผ่านใหม่ใช้ได้จริงตามเป้าหมาย |
| AC-USERMANAGEMENT-005 | TC-USERMANAGEMENT-005 (กรณีทดสอบที่เสนอ) | เข้าสู่ระบบด้วย Admin หรือ User; พยายามจัดการบัญชี; ตรวจว่าระบบปฏิเสธตามเป้าหมาย |

## 7. ลำดับงาน

1. ดูบัญชี และตรวจ AC-USERMANAGEMENT-001
2. เพิ่มและแก้ไขบัญชี และตรวจ AC-USERMANAGEMENT-002
3. เปลี่ยนสถานะบัญชี และตรวจ AC-USERMANAGEMENT-003
4. เปลี่ยนรหัสผ่าน และตรวจ AC-USERMANAGEMENT-004
5. ป้องกันผู้ไม่มีสิทธิ์ และตรวจ AC-USERMANAGEMENT-005

## 8. สิ่งที่ยังไม่ทำ


