# งานย่อยสำหรับ Feature: จัดการข้อมูลอุปกรณ์ (002-Equipment)

- Feature: จัดการข้อมูลอุปกรณ์ 
- Spec ID: SPEC-EQUIPMENT-001
- อ้างอิง: spec.md, plan.md
- วันที่: 2569-12-09

## สรุป

- มี 5 เฟส รวม 5 tasks ตรวจรับตาม Acceptance Criteria

## ข้อจำกัดการวางแผน

- ถอดจากโค้ดเดิม ไม่ใช่หลักฐานว่าทดสอบผ่าน

## เฟส 0: ฐานราก

- ตรวจสอบโมเดลข้อมูลและสิทธิ์ตาม plan.md

## เฟส 1: ดูและค้นหาอุปกรณ์ (AC-EQUIPMENT-001)

### T-01 ดูและค้นหาอุปกรณ์
- รองรับ: FR-EQUIPMENT-001
- ตรวจด้วย: AC-EQUIPMENT-001, TC-EQUIPMENT-001
- ไฟล์ที่แตะ: `frontend/src/pages/EquipmentPage.jsx`, `frontend/src/pages/EquipmentFormDialog.jsx`, `frontend/src/components/table/EquipmentTable.jsx`, `frontend/src/api/equipmentClient.js`, `backend/internal/handler/equipment.go`, `backend/internal/handler/equipment_type.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: แสดงรายการและรายละเอียดที่ตรงกับคำค้น
- สถานะ: เสร็จ

#### จุดตรวจเฟส 1
- test ที่ต้องผ่านทั้งหมด: TC-EQUIPMENT-001
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีอุปกรณ์ในระบบ; When เปิดหน้ารายการและค้นหาชื่อหรือรหัส; Then แสดงรายการและรายละเอียดที่ตรงกับคำค้น
- ยังขาด: ไม่มี

## เฟส 2: เพิ่มอุปกรณ์ (AC-EQUIPMENT-002)

### T-02 เพิ่มอุปกรณ์
- รองรับ: FR-EQUIPMENT-002
- ตรวจด้วย: AC-EQUIPMENT-002, TC-EQUIPMENT-002
- ไฟล์ที่แตะ: `frontend/src/pages/EquipmentPage.jsx`, `frontend/src/pages/EquipmentFormDialog.jsx`, `frontend/src/components/table/EquipmentTable.jsx`, `frontend/src/api/equipmentClient.js`, `backend/internal/handler/equipment.go`, `backend/internal/handler/equipment_type.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: มีรายการใหม่ในสต็อก
- สถานะ: เสร็จ

#### จุดตรวจเฟส 2
- test ที่ต้องผ่านทั้งหมด: TC-EQUIPMENT-002
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given ผู้ดูแลมีข้อมูลประเภท ชื่อผลิตภัณฑ์และ Asset Name ที่ไม่ซ้ำ; When บันทึกอุปกรณ์ใหม่; Then มีรายการใหม่ในสต็อก
- ยังขาด: ไม่มี

## เฟส 3: แก้ไขข้อมูลและสถานะ (AC-EQUIPMENT-003)

### T-03 แก้ไขข้อมูลและสถานะ
- รองรับ: FR-EQUIPMENT-003
- ตรวจด้วย: AC-EQUIPMENT-003, TC-EQUIPMENT-003
- ไฟล์ที่แตะ: `frontend/src/pages/EquipmentPage.jsx`, `frontend/src/pages/EquipmentFormDialog.jsx`, `frontend/src/components/table/EquipmentTable.jsx`, `frontend/src/api/equipmentClient.js`, `backend/internal/handler/equipment.go`, `backend/internal/handler/equipment_type.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: ข้อมูลที่ผ่านเงื่อนไขถูกอัปเดต
- สถานะ: เสร็จ

#### จุดตรวจเฟส 3
- test ที่ต้องผ่านทั้งหมด: TC-EQUIPMENT-003
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีอุปกรณ์ที่ต้องปรับข้อมูล; When ผู้ดูแลแก้ไขและบันทึก; Then ข้อมูลที่ผ่านเงื่อนไขถูกอัปเดต
- ยังขาด: ไม่มี

## เฟส 4: ลบอุปกรณ์ (AC-EQUIPMENT-004)

### T-04 ลบอุปกรณ์
- รองรับ: FR-EQUIPMENT-004
- ตรวจด้วย: AC-EQUIPMENT-004, TC-EQUIPMENT-004
- ไฟล์ที่แตะ: `frontend/src/pages/EquipmentPage.jsx`, `frontend/src/pages/EquipmentFormDialog.jsx`, `frontend/src/components/table/EquipmentTable.jsx`, `frontend/src/api/equipmentClient.js`, `backend/internal/handler/equipment.go`, `backend/internal/handler/equipment_type.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: รายการถูกลบ; หากมีข้อจำกัดอ้างอิงต้องไม่ลบ
- สถานะ: เสร็จ

#### จุดตรวจเฟส 4
- test ที่ต้องผ่านทั้งหมด: TC-EQUIPMENT-004
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีอุปกรณ์ที่ลบได้ตามข้อจำกัดฐานข้อมูล; When ผู้ดูแลยืนยันลบ; Then รายการถูกลบ; หากมีข้อจำกัดอ้างอิงต้องไม่ลบ
- ยังขาด: ไม่มี

## เฟส 5: ดูประเภทและข้อมูลรับประกัน (AC-EQUIPMENT-005)

### T-05 ดูประเภทและข้อมูลรับประกัน
- รองรับ: FR-EQUIPMENT-005
- ตรวจด้วย: AC-EQUIPMENT-005, TC-EQUIPMENT-005
- ไฟล์ที่แตะ: `frontend/src/pages/EquipmentPage.jsx`, `frontend/src/pages/EquipmentFormDialog.jsx`, `frontend/src/components/table/EquipmentTable.jsx`, `frontend/src/api/equipmentClient.js`, `backend/internal/handler/equipment.go`, `backend/internal/handler/equipment_type.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: แสดงประเภทอุปกรณ์; การรับประกันยังต้องตรวจจากข้อมูลการซ่อม
- สถานะ: Partial — จาก Source Code; ผลทดสอบแยกใน test-cases.md

#### จุดตรวจเฟส 5
- test ที่ต้องผ่านทั้งหมด: TC-EQUIPMENT-005
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีประเภทอุปกรณ์ในระบบ; When เปิดข้อมูลอุปกรณ์; Then แสดงประเภทอุปกรณ์; การรับประกันยังต้องตรวจจากข้อมูลการซ่อม
- ยังขาด: ไม่มี

## เฟสสุดท้าย: รอคำตอบ

- ไม่พบวันเริ่ม/สิ้นสุดประกันในตาราง equipment จึงไม่ยืนยันการคำนวณประกันอัตโนมัติ

