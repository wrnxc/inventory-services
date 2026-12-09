# แผนงานสำหรับ Feature: จัดการข้อมูลอุปกรณ์ (002-Equipment)

## 1. สรุปแนวทาง

- ดูและค้นหาอุปกรณ์: แสดงรายการและรายละเอียดที่ตรงกับคำค้น (FR-EQUIPMENT-001, AC-EQUIPMENT-001)
- เพิ่มอุปกรณ์: มีรายการใหม่ในสต็อก (FR-EQUIPMENT-002, AC-EQUIPMENT-002)
- แก้ไขข้อมูลและสถานะ: ข้อมูลที่ผ่านเงื่อนไขถูกอัปเดต (FR-EQUIPMENT-003, AC-EQUIPMENT-003)
- ลบอุปกรณ์: รายการถูกลบ; หากมีข้อจำกัดอ้างอิงต้องไม่ลบ (FR-EQUIPMENT-004, AC-EQUIPMENT-004)
- ดูประเภทและข้อมูลรับประกัน: แสดงประเภทอุปกรณ์; การรับประกันยังต้องตรวจจากข้อมูลการซ่อม (FR-EQUIPMENT-005, AC-EQUIPMENT-005)

## 2. เทคโนโลยีที่ใช้

| สิ่งที่เลือก | มาจาก | หมายเหตุ |
|---|---|---|
| React สำหรับหน้ารายการอุปกรณ์ | ทีมเลือก | ใช้แสดงรายการอุปกรณ์, search, status |
| Go / Gin ดึงรายการอุปกรณ์และรายละเอียด | ทีมเลือก | ใช้คืนข้อมูลรายการอุปกรณ์ |
| PostgreSQL | ทีมเลือก | ใช้เก็บอุปกรณ์และข้อมูลอุปกรณ์ |

## 3. โมเดลข้อมูล

| Entity | ฟิลด์หลัก | รองรับ FR / NFR |
|---|---|---|
| equipment | equipment: id, type_id, product_name, asset_name, asset_serial_no, asset_no, site, status; equipment_types: id, name, min_quantity | FR-EQUIPMENT-001, FR-EQUIPMENT-002, FR-EQUIPMENT-003, FR-EQUIPMENT-004, FR-EQUIPMENT-005 |

## 4. API / หน้าจอ

- `GET /api/v1/equipment-types`
- `GET /api/v1/equipment`
- `POST /api/v1/equipment`
- `PUT /api/v1/equipment/:id`
- `DELETE /api/v1/equipment/:id`
- `frontend/src/pages/EquipmentPage.jsx`
- `frontend/src/pages/EquipmentFormDialog.jsx`
- `frontend/src/components/table/EquipmentTable.jsx`
- `frontend/src/api/equipmentClient.js`
- `backend/internal/handler/equipment.go`
- `backend/internal/handler/equipment_type.go`

## 5. ตารางตรวจ Constraints

| ข้อกำหนดใน Constraints ของ spec (ไม่มี Constraint ID ระบุไว้) | ถูกนำไปใช้ที่ไหนใน plan | สถานะ |
|---|---|---|
| Asset Name ไม่ซ้ำ | โมเดลข้อมูล / หน้าจอ / API |  ใช้แล้ว |
| Serial Number ไม่ซ้ำเมื่อมีค่า | โมเดลข้อมูล / หน้าจอ / API |  ใช้แล้ว |
| สถานะ ในคลัง/กำลังใช้งาน/เสียหาย/เลิกใช้งาน | โมเดลข้อมูล / หน้าจอ / API |  ใช้แล้ว |
| Admin และ System Admin เท่านั้นที่แก้ไขข้อมูล | โมเดลข้อมูล / หน้าจอ / API |  ใช้แล้ว |

## 6. แผนทดสอบจาก Acceptance Criteria

| AC ID | ชื่อ test | ทดสอบอย่างไร |
|---|---|---|
| AC-EQUIPMENT-001 | TC-EQUIPMENT-001 | มีอุปกรณ์ในระบบ; เปิดหน้ารายการและค้นหาชื่อหรือรหัส; ตรวจว่าแสดงรายการและรายละเอียดที่ตรงกับคำค้น |
| AC-EQUIPMENT-002 | TC-EQUIPMENT-002 | ผู้ดูแลมีข้อมูลประเภท Product Nameและ Asset Name ที่ไม่ซ้ำ; บันทึกอุปกรณ์ใหม่; ตรวจว่ามีรายการใหม่ในสต็อก |
| AC-EQUIPMENT-003 | TC-EQUIPMENT-003 | มีอุปกรณ์ที่ต้องปรับข้อมูล; ผู้ดูแลแก้ไขและบันทึก; ตรวจว่าข้อมูลที่ผ่านเงื่อนไขถูกอัปเดต |
| AC-EQUIPMENT-004 | TC-EQUIPMENT-004 | มีอุปกรณ์ที่ลบได้ตามข้อจำกัดฐานข้อมูล; ผู้ดูแลยืนยันลบ; ตรวจว่ารายการถูกลบ; หากมีข้อจำกัดอ้างอิงต้องไม่ลบ |
| AC-EQUIPMENT-005 | TC-EQUIPMENT-005 | มีประเภทอุปกรณ์ในระบบ; เปิดข้อมูลอุปกรณ์; ตรวจว่าแสดงประเภทอุปกรณ์; การรับประกันยังต้องตรวจจากข้อมูลการซ่อม |

## 7. ลำดับงาน

1. ดูและค้นหาอุปกรณ์ และตรวจ AC-EQUIPMENT-001
2. เพิ่มอุปกรณ์ และตรวจ AC-EQUIPMENT-002
3. แก้ไขข้อมูลและสถานะ และตรวจ AC-EQUIPMENT-003
4. ลบอุปกรณ์ และตรวจ AC-EQUIPMENT-004
5. ดูประเภทและข้อมูลรับประกัน และตรวจ AC-EQUIPMENT-005

## 8. สิ่งที่ยังไม่ทำ

- ยังไม่มี วันเริ่ม/สิ้นสุดประกันในตาราง equipment 
- ยังไม่มีการทำคำนวณอุปกรณ์ต่ำกว่าระดับขั้นต่ำ
- ยังเช็คประกันจากหน้านี้ไม่ได้

