# งานย่อยสำหรับ Feature: นำเข้าข้อมูลอุปกรณ์ (005-Import)

- Feature: นำเข้าข้อมูลอุปกรณ์ 
- Spec ID: SPEC-IMPORT-001
- อ้างอิง: spec.md, plan.md
- วันที่: 2569-12-09

## สรุป

- มี 4 งานตรวจรับตาม Acceptance Criteria

## เฟส 0:

- ตรวจสอบโมเดลข้อมูลและสิทธิ์ตาม plan.md

## เฟส 1: เลือกไฟล์นำเข้า (AC-IMPORT-001)

### T-01 เลือกไฟล์นำเข้า
- รองรับ: FR-IMPORT-001
- ตรวจด้วย: AC-IMPORT-001, TC-IMPORT-001
- ไฟล์ที่แตะ: `frontend/src/pages/ImportPage.jsx`, `frontend/src/components/table/ImportPreviewTable.jsx`, `frontend/src/api/importClient.js`, `backend/internal/handler/import.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: ระบบอ่านและตรวจสอบข้อมูล
- สถานะ: เสร็จ

#### จุดตรวจเฟส 1
- test ที่ต้องผ่านทั้งหมด: TC-IMPORT-001
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given ผู้ดูแลมีไฟล์ CSV หรือ XLSX; When เลือกไฟล์; Then ระบบอ่านและตรวจสอบข้อมูล
- ยังขาด: ไม่มี

## เฟส 2: ดูตัวอย่างข้อมูล (AC-IMPORT-002)

### T-02 ดูตัวอย่างข้อมูล
- รองรับ: FR-IMPORT-002
- ตรวจด้วย: AC-IMPORT-002, TC-IMPORT-002
- ไฟล์ที่แตะ: `frontend/src/pages/ImportPage.jsx`, `frontend/src/components/table/ImportPreviewTable.jsx`, `frontend/src/api/importClient.js`, `backend/internal/handler/import.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: แสดงผลตรวจข้อมูลก่อนบันทึก
- สถานะ: Partial — จาก Source Code; ผลทดสอบแยกใน test-cases.md

#### จุดตรวจเฟส 2
- test ที่ต้องผ่านทั้งหมด: TC-IMPORT-002
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given เลือกไฟล์แล้ว; When ขอดู Preview; Then แสดงผลตรวจข้อมูลก่อนบันทึก
- ยังขาด: ไม่มี

## เฟส 3: ยืนยันนำเข้า (AC-IMPORT-003)

### T-03 ยืนยันนำเข้า
- รองรับ: FR-IMPORT-003
- ตรวจด้วย: AC-IMPORT-003, TC-IMPORT-003
- ไฟล์ที่แตะ: `frontend/src/pages/ImportPage.jsx`, `frontend/src/components/table/ImportPreviewTable.jsx`, `frontend/src/api/importClient.js`, `backend/internal/handler/import.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: บันทึกรายการที่ผ่านเงื่อนไขและแสดงผลสำเร็จ/ผิดพลาด/ซ้ำ
- สถานะ: เสร็จ

#### จุดตรวจเฟส 3
- test ที่ต้องผ่านทั้งหมด: TC-IMPORT-003
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีข้อมูลที่ผ่านการตรวจสอบ; When ยืนยันนำเข้า; Then บันทึกรายการที่ผ่านเงื่อนไขและแสดงผลสำเร็จ/ผิดพลาด/ซ้ำ
- ยังขาด: ไม่มี

## เฟส 4: ดูประวัตินำเข้า (AC-IMPORT-004)

### T-04 ดูประวัตินำเข้า
- รองรับ: FR-IMPORT-004
- ตรวจด้วย: AC-IMPORT-004, TC-IMPORT-004
- ไฟล์ที่แตะ: `frontend/src/pages/ImportPage.jsx`, `frontend/src/components/table/ImportPreviewTable.jsx`, `frontend/src/api/importClient.js`, `backend/internal/handler/import.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: เห็นชื่อไฟล์ จำนวนรายการและผลการนำเข้า
- สถานะ: เสร็จ

#### จุดตรวจเฟส 4
- test ที่ต้องผ่านทั้งหมด: TC-IMPORT-004
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given เคยนำเข้าไฟล์; When เปิดประวัติ; Then เห็นชื่อไฟล์ จำนวนรายการและผลการนำเข้า
- ยังขาด: ไม่มี

## เฟสสุดท้าย: รอคำตอบ

- ตรวจรับกรณีไฟล์ผสมข้อมูลถูกและผิดตามผลรายแถว ระบุแถวว่าอันไหนผิด


