# RTM: นำเข้าข้อมูลอุปกรณ์ (005-Import)

## 1. ตามรอยไปข้างหน้า (requirement ไป โค้ด ไป test)

| ID | AC | task | โค้ด (ไฟล์: ฟังก์ชัน) | test (ผล) | สถานะ |
|---|---|---|---|---|---|
| FR-IMPORT-001 | AC-IMPORT-001 | T-01 | backend/internal/service/import.go (readImportRecords; importHeaderIndexes); backend/internal/handler/import.go (ImportEquipmentHandler) | __ | __ |
| FR-IMPORT-002 | AC-IMPORT-002 | T-02 | backend/internal/handler/import.go (PreviewImportEquipmentHandler); backend/internal/service/import.go (PreviewEquipmentImport) | __ | __ |
| FR-IMPORT-003 | AC-IMPORT-003 | T-03 | backend/internal/handler/import.go (ImportEquipmentHandler); backend/internal/service/import.go (ImportEquipment) | __ | __ |
| FR-IMPORT-004 | AC-IMPORT-004 | T-04 | backend/internal/handler/import.go (ListImportHistoryHandler); frontend/src/api/importClient.js (getImportHistory) | __ | __ |


## 2. ตามรอยย้อนกลับ (โค้ด ไป requirement)

| โค้ด (ไฟล์: ฟังก์ชัน หรือ endpoint) | อ้าง ID | ตรงกับข้อความใน spec ไหม | หมายเหตุ |
|---|---|---|---|
| frontend/src/pages/ImportPage.jsx | FR-IMPORT-001, FR-IMPORT-002, FR-IMPORT-003, FR-IMPORT-004 | __ | __ |
| frontend/src/components/table/ImportPreviewTable.jsx | FR-IMPORT-001, FR-IMPORT-002, FR-IMPORT-003, FR-IMPORT-004 | __ | __ |
| frontend/src/api/importClient.js | FR-IMPORT-001, FR-IMPORT-002, FR-IMPORT-003, FR-IMPORT-004 | __ | __ |
| backend/internal/handler/import.go | FR-IMPORT-001, FR-IMPORT-002, FR-IMPORT-003, FR-IMPORT-004 | __ | __ |
| POST /api/v1/import/preview | FR-IMPORT-001, FR-IMPORT-002, FR-IMPORT-003, FR-IMPORT-004 | __ | __ |
| POST /api/v1/import | FR-IMPORT-001, FR-IMPORT-002, FR-IMPORT-003, FR-IMPORT-004 | __ | __ |
| GET /api/v1/import/history | FR-IMPORT-001, FR-IMPORT-002, FR-IMPORT-003, FR-IMPORT-004 | __ | __ |

## 3. ข้อค้นพบ

| F-ID | ชนิด | อยู่ที่ | ขัดกับ | รายละเอียด | ทีมตัดสิน |
|---|---|---|---|---|---|

