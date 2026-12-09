# งานย่อยสำหรับ Feature: แจ้งเตือนภายในระบบ (011-Notification)

- Feature: แจ้งเตือนภายในระบบ (011-Notification)
- Spec ID: SPEC-EASYBUY-011
- อ้างอิง: [spec.md](./spec.md), [plan.md](./plan.md)
- วันที่: 2569-12-09

## สรุป

- มี 5 งานตรวจรับตาม Acceptance Criteria

## ข้อจำกัดการวางแผน

- ถอดจากโค้ดเดิม ไม่ใช่หลักฐานว่าทดสอบผ่าน

## เฟส 0: ฐานราก

- ตรวจสอบโมเดลข้อมูลและสิทธิ์ตาม plan.md

## เฟส 1: แจ้งผลคำขอเบิก (AC-NOTIFICATION-001)

### T-01 แจ้งผลคำขอเบิก
- รองรับ: FR-NOTIFICATION-001
- ตรวจด้วย: AC-NOTIFICATION-001, TC-NOTIFICATION-001
- ไฟล์ที่แตะ: `frontend/src/components/containers/Navbar.jsx`, `frontend/src/layouts/AppLayout.jsx`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: ผู้เกี่ยวข้องได้รับแจ้งผลตามเป้าหมาย
- สถานะ: Pending — จาก Source Code; ผลทดสอบแยกใน test-cases.md

#### จุดตรวจเฟส 1
- test ที่ต้องผ่านทั้งหมด: TC-NOTIFICATION-001
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given คำขอเปลี่ยนสถานะ; When ผู้ดูแลพิจารณาคำขอ; Then ผู้เกี่ยวข้องได้รับแจ้งผลตามเป้าหมาย
- ผลจริง: ดู test-cases.md; NOT RUN/BLOCKED/FAIL ไม่ถือเป็น PASS

## เฟส 2: แจ้งการคืนและกำหนดคืน (AC-NOTIFICATION-002)

### T-02 แจ้งการคืนและกำหนดคืน
- รองรับ: FR-NOTIFICATION-002
- ตรวจด้วย: AC-NOTIFICATION-002, TC-NOTIFICATION-002
- ไฟล์ที่แตะ: `frontend/src/components/containers/Navbar.jsx`, `frontend/src/layouts/AppLayout.jsx`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: ผู้เกี่ยวข้องได้รับแจ้งตามเป้าหมาย
- สถานะ: Pending — จาก Source Code; ผลทดสอบแยกใน test-cases.md

#### จุดตรวจเฟส 2
- test ที่ต้องผ่านทั้งหมด: TC-NOTIFICATION-002
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีรายการเบิกชั่วคราว; When ใกล้ถึงกำหนดหรือมีการแจ้งคืน; Then ผู้เกี่ยวข้องได้รับแจ้งตามเป้าหมาย
- ผลจริง: ดู test-cases.md; NOT RUN/BLOCKED/FAIL ไม่ถือเป็น PASS

## เฟส 3: แจ้งสถานะซ่อม (AC-NOTIFICATION-003)

### T-03 แจ้งสถานะซ่อม
- รองรับ: FR-NOTIFICATION-003
- ตรวจด้วย: AC-NOTIFICATION-003, TC-NOTIFICATION-003
- ไฟล์ที่แตะ: `frontend/src/components/containers/Navbar.jsx`, `frontend/src/layouts/AppLayout.jsx`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: ผู้เกี่ยวข้องได้รับแจ้งตามเป้าหมาย
- สถานะ: Pending — จาก Source Code; ผลทดสอบแยกใน test-cases.md

#### จุดตรวจเฟส 3
- test ที่ต้องผ่านทั้งหมด: TC-NOTIFICATION-003
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีรายการซ่อม; When สถานะเปลี่ยน; Then ผู้เกี่ยวข้องได้รับแจ้งตามเป้าหมาย
- ผลจริง: ดู test-cases.md; NOT RUN/BLOCKED/FAIL ไม่ถือเป็น PASS

## เฟส 4: แจ้งสต็อกต่ำ (AC-NOTIFICATION-004)

### T-04 แจ้งสต็อกต่ำ
- รองรับ: FR-NOTIFICATION-004
- ตรวจด้วย: AC-NOTIFICATION-004, TC-NOTIFICATION-004
- ไฟล์ที่แตะ: `frontend/src/components/containers/Navbar.jsx`, `frontend/src/layouts/AppLayout.jsx`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: ผู้ดูแลได้รับแจ้งตามเป้าหมาย
- สถานะ: Pending — จาก Source Code; ผลทดสอบแยกใน test-cases.md

#### จุดตรวจเฟส 4
- test ที่ต้องผ่านทั้งหมด: TC-NOTIFICATION-004
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given จำนวนคงเหลือต่ำกว่าเกณฑ์; When ระบบตรวจพบ; Then ผู้ดูแลได้รับแจ้งตามเป้าหมาย
- ผลจริง: ดู test-cases.md; NOT RUN/BLOCKED/FAIL ไม่ถือเป็น PASS

## เฟส 5: ดูรายการแจ้งเตือน (AC-NOTIFICATION-005)

### T-05 ดูรายการแจ้งเตือน
- รองรับ: FR-NOTIFICATION-005
- ตรวจด้วย: AC-NOTIFICATION-005, TC-NOTIFICATION-005
- ไฟล์ที่แตะ: `frontend/src/components/containers/Navbar.jsx`, `frontend/src/layouts/AppLayout.jsx`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: เห็นรายการที่เกี่ยวข้องตามเป้าหมาย
- สถานะ: Pending — จาก Source Code; ผลทดสอบแยกใน test-cases.md

#### จุดตรวจเฟส 5
- test ที่ต้องผ่านทั้งหมด: TC-NOTIFICATION-005
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีเหตุการณ์แจ้งเตือน; When ผู้ใช้กดกระดิ่ง; Then เห็นรายการที่เกี่ยวข้องตามเป้าหมาย
- ผลจริง: ดู test-cases.md; NOT RUN/BLOCKED/FAIL ไม่ถือเป็น PASS

## เฟสสุดท้าย: รอคำตอบ

- Navbar มีไอคอนและ prop hasNotifications แต่ AppLayout ไม่ส่งค่าและปุ่มไม่มี onClick; ไม่พบ API/ตาราง/บริการแจ้งเตือน; ต้องกำหนดเวลาเตือนและผู้รับ
