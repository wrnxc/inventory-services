# งานย่อยสำหรับ Feature: เมนูหลักและการนำทาง

## 1. ภาพรวม
- Reverse engineering จากภาพ Frontend และเอกสารโครงการ; ยังไม่ใช่งาน implement

## 2. รายการงานย่อย (ordered tasks)
1. ตรวจสอบ FR-MENU-001 และหลักฐาน Component/Route สำหรับ แสดงเมนู Dashboard, อุปกรณ์, เบิก–คืน, แจ้งซ่อม ตามภาพหน้าจอ
2. ตรวจสอบ FR-MENU-002 และหลักฐาน Component/Route สำหรับ แสดงเมนูที่เลือกด้วยสถานะ Active
3. ตรวจสอบ FR-MENU-003 และหลักฐาน Component/Route สำหรับ แสดงชื่อหน้าปัจจุบันและข้อมูลบัญชีใน Header
4. ตรวจสอบ FR-MENU-004 และหลักฐาน Component/Route สำหรับ แสดงไอคอนแจ้งเตือนและทางออกจากระบบ

## 3. การครอบคลุมตามความต้องการ
- FR-MENU-001 → AC-MENU-001 → TC-MENU-001
- FR-MENU-002 → AC-MENU-002 → TC-MENU-002
- FR-MENU-003 → AC-MENU-003 → TC-MENU-003
- FR-MENU-004 → AC-MENU-004 → TC-MENU-004

## 4. การครอบคลุมตาม constraint
- ยืนยัน Authentication, RBAC และการนำทางจาก Frontend source

## 5. ข้อสังเกตสำหรับงานต่อไป
- ต้องรับ Source Code Frontend และรันทดสอบก่อนระบุสถานะผ่าน
