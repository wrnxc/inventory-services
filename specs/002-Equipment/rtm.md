# RTM: จัดการข้อมูลอุปกรณ์ (002-Equipment)

## 1. ตามรอยไปข้างหน้า (requirement ไป โค้ด ไป test)

| ID | AC | task | โค้ด (ไฟล์: ฟังก์ชัน) | test (ผล) | สถานะ |
|---|---|---|---|---|---|
| FR-EQUIPMENT-001 | AC-EQUIPMENT-001 | T-01 | frontend/src/pages/EquipmentPage.jsx (filteredEquipment); backend/internal/handler/equipment.go (ListEquipmentHandler); backend/internal/service/equipment.go (ListEquipment) | __ | __ |
| FR-EQUIPMENT-002 | AC-EQUIPMENT-002 | T-02 | backend/internal/handler/equipment.go (CreateEquipmentHandler); backend/internal/service/equipment.go (CreateEquipment) | __ | __ |
| FR-EQUIPMENT-003 | AC-EQUIPMENT-003 | T-03 | backend/internal/handler/equipment.go (UpdateEquipmentHandler); backend/internal/service/equipment.go (UpdateEquipment) | __ | __ |
| FR-EQUIPMENT-004 | AC-EQUIPMENT-004 | T-04 | backend/internal/handler/equipment.go (DeleteEquipmentHandler); backend/internal/service/equipment.go (DeleteEquipment) | __ | __ |
| FR-EQUIPMENT-005 | AC-EQUIPMENT-005 | T-05 | backend/internal/handler/router.go (equipment-types route); frontend/src/api/equipmentTypesClient.js (listEquipmentTypes); no warranty date fields in equipment schema | __ | __ |


## 2. ตามรอยย้อนกลับ (โค้ด ไป requirement)

| โค้ด (ไฟล์: ฟังก์ชัน หรือ endpoint) | อ้าง ID | ตรงกับข้อความใน spec ไหม | หมายเหตุ |
|---|---|---|---|
| frontend/src/pages/EquipmentPage.jsx | FR-EQUIPMENT-001, FR-EQUIPMENT-002, FR-EQUIPMENT-003, FR-EQUIPMENT-004, FR-EQUIPMENT-005 | __ | __ |
| frontend/src/pages/EquipmentFormDialog.jsx | FR-EQUIPMENT-001, FR-EQUIPMENT-002, FR-EQUIPMENT-003, FR-EQUIPMENT-004, FR-EQUIPMENT-005 | __ | __ |
| frontend/src/components/table/EquipmentTable.jsx | FR-EQUIPMENT-001, FR-EQUIPMENT-002, FR-EQUIPMENT-003, FR-EQUIPMENT-004, FR-EQUIPMENT-005 | __ | __ |
| frontend/src/api/equipmentClient.js | FR-EQUIPMENT-001, FR-EQUIPMENT-002, FR-EQUIPMENT-003, FR-EQUIPMENT-004, FR-EQUIPMENT-005 | __ | __ |
| backend/internal/handler/equipment.go | FR-EQUIPMENT-001, FR-EQUIPMENT-002, FR-EQUIPMENT-003, FR-EQUIPMENT-004, FR-EQUIPMENT-005 | __ | __ |
| backend/internal/handler/equipment_type.go | FR-EQUIPMENT-001, FR-EQUIPMENT-002, FR-EQUIPMENT-003, FR-EQUIPMENT-004, FR-EQUIPMENT-005 | __ | __ |
| GET /api/v1/equipment-types | FR-EQUIPMENT-001, FR-EQUIPMENT-002, FR-EQUIPMENT-003, FR-EQUIPMENT-004, FR-EQUIPMENT-005 | __ | __ |
| GET /api/v1/equipment | FR-EQUIPMENT-001, FR-EQUIPMENT-002, FR-EQUIPMENT-003, FR-EQUIPMENT-004, FR-EQUIPMENT-005 | __ | __ |
| POST /api/v1/equipment | FR-EQUIPMENT-001, FR-EQUIPMENT-002, FR-EQUIPMENT-003, FR-EQUIPMENT-004, FR-EQUIPMENT-005 | __ | __ |
| PUT /api/v1/equipment/:id | FR-EQUIPMENT-001, FR-EQUIPMENT-002, FR-EQUIPMENT-003, FR-EQUIPMENT-004, FR-EQUIPMENT-005 | __ | __ |
| DELETE /api/v1/equipment/:id | FR-EQUIPMENT-001, FR-EQUIPMENT-002, FR-EQUIPMENT-003, FR-EQUIPMENT-004, FR-EQUIPMENT-005 | __ | __ |

## 3. ข้อค้นพบ

| F-ID | ชนิด | อยู่ที่ | ขัดกับ | รายละเอียด | ทีมตัดสิน |
|---|---|---|---|---|---|

