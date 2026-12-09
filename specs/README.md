# EasyBuy — Feature Specifications

เอกสารถอดจากระบบที่มีอยู่ (Reverse Engineering) โดยใช้รูปแบบหัวข้อจาก specs (2).zip และคงรหัส FR/AC เดิม มี 11 Feature โดย 001-Menu มี spec.md, plan.md, tasks.md, test-cases.md และ rtm.md ส่วน Feature 002–011 มีเฉพาะ spec.md และ plan.md

- [เมนูและการนำทาง](001-Menu/spec.md)
- [เข้าสู่ระบบและออกจากระบบ](002-Auth/spec.md)
- [จัดการข้อมูลอุปกรณ์](003-Equipment/spec.md)
- [เบิกและคืนอุปกรณ์](004-BorrowRequest/spec.md)
- [แจ้งซ่อมและจัดการการซ่อม](005-Repair/spec.md)
- [นำเข้าข้อมูลอุปกรณ์](006-Import/spec.md)
- [แดชบอร์ด](007-Dashboard/spec.md)
- [รายงานสรุป](008-Report/spec.md)
- [ประวัติการใช้งาน](009-ActivityLog/spec.md)
- [จัดการบัญชีผู้ใช้งาน](010-UserManagement/spec.md)
- [แจ้งเตือนภายในระบบ](011-Notification/spec.md)

## ข้อจำกัด

ตรวจโค้ดแบบ static ไม่ได้รันระบบหรือ tests; RTM ระดับไฟล์ยังไม่ใช่การรับรองความครอบคลุมรายฟังก์ชัน; ไม่สร้างประวัติ Change Request หรือ mockup ที่ไม่มีหลักฐาน

- เมนูประวัติการใช้งานไม่อยู่ใน constants/menu.js แม้มี route; กระดิ่งยังไม่มีการเปิดรายการแจ้งเตือน
- Proposal ระบุไป Dashboard หลัง Login แต่ App.js มีเส้นทางเริ่มต้นไป /equipment; ตรวจรับเส้นทางหลัง Login อีกครั้ง
- ไม่พบวันเริ่ม/สิ้นสุดประกันในตาราง equipment จึงไม่ยืนยันการคำนวณประกันอัตโนมัติ
- API รายการและรายละเอียดไม่ได้รับ user ID เพื่อกรองเจ้าของใน service; Proposal ระบุคำขอของตนเอง จึงต้องตรวจสิทธิ์การอ่านเพิ่มเติม
- สถานะประกันเป็นข้อมูลที่ผู้ดูแลระบุ ไม่พบการคำนวณจากวันหมดประกัน; ตรวจขอบเขตการอ่านรายการของ User
- ตรวจรับกรณีไฟล์ผสมข้อมูลถูกและผิดตามผลรายแถว ไม่ถือว่าทุกแถวต้องสำเร็จ
- Proposal ต้องการแยกสาขา HQ/โคราช/ระยอง แต่ users ไม่มีฟิลด์สาขาและ service กรองด้วย user ID
- ตรวจรับความสอดคล้องของตัวกรองหน้าจอและ API รวมถึงการส่งออก Excel/PDF ที่ปรากฏในหน้า ReportPage
- มี route /activity-logs แต่ไม่มีเมนูใน constants/menu.js; ไม่พบข้อกำหนดอายุการเก็บประวัติ
- ไม่พบ users routes ใน router.go; หน้าใช้ INITIAL_USERS และ setUsers รวมถึงลบจากรายการ local; มี test แต่ยังไม่ยืนยันผล
- Navbar มีไอคอนและ prop hasNotifications แต่ AppLayout ไม่ส่งค่าและปุ่มไม่มี onClick; ไม่พบ API/ตาราง/บริการแจ้งเตือน; ต้องกำหนดเวลาเตือนและผู้รับ