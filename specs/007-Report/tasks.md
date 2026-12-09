# งานย่อยสำหรับ Feature: รายงานสรุป (007-Report)

- Feature: รายงานสรุป 
- Spec ID: SPEC-REPORT-001
- อ้างอิง: spec.md, plan.md
- วันที่: 2569-12-09

## สรุป

- มี 3 เฟส รวม 3 tasks ตรวจรับตาม Acceptance Criteria

## เฟส 0:

- ตรวจสอบโมเดลข้อมูลและสิทธิ์ตาม plan.md

## เฟส 1: ดูรายงาน (AC-REPORTS-001)

### T-01 ดูรายงาน
- รองรับ: FR-REPORTS-001
- ตรวจด้วย: AC-REPORTS-001, TC-REPORTS-001
- ไฟล์ที่แตะ: `frontend/src/pages/ReportPage.jsx`, `frontend/src/api/reportClient.js`, `frontend/src/components/table/StockReportTable.jsx`, `backend/internal/handler/report.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: แสดงข้อมูลสรุปตามประเภทที่เลือก
- สถานะ: เสร็จ

#### จุดตรวจเฟส 1
- test ที่ต้องผ่านทั้งหมด: TC-REPORTS-001
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีข้อมูลสต็อกและธุรกรรม; When เลือกประเภทรายงาน; Then แสดงข้อมูลสรุปตามประเภทที่เลือก
- ยังขาด: ไม่มี

## เฟส 2: กรองรายงาน (AC-REPORTS-002)

### T-02 กรองรายงาน
- รองรับ: FR-REPORTS-002
- ตรวจด้วย: AC-REPORTS-002, TC-REPORTS-002
- ไฟล์ที่แตะ: `frontend/src/pages/ReportPage.jsx`, `frontend/src/api/reportClient.js`, `frontend/src/components/table/StockReportTable.jsx`, `backend/internal/handler/report.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: แสดงผลตามเงื่อนไขที่รองรับ; ช่วงวันที่กลับด้านถูกปฏิเสธ
- สถานะ: เสร็จ

#### จุดตรวจเฟส 2
- test ที่ต้องผ่านทั้งหมด: TC-REPORTS-002
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีข้อมูลหลายช่วงเวลา; When กำหนดช่วงวันที่และดูรายงาน; Then แสดงผลตามเงื่อนไขที่รองรับ; ช่วงวันที่กลับด้านถูกปฏิเสธ
- ยังขาด: ไม่มี

## เฟส 3: จำกัดสิทธิ์ (AC-REPORTS-003)

### T-03 จำกัดสิทธิ์
- รองรับ: FR-REPORTS-003
- ตรวจด้วย: AC-REPORTS-003, TC-REPORTS-003
- ไฟล์ที่แตะ: `frontend/src/pages/ReportPage.jsx`, `frontend/src/api/reportClient.js`, `frontend/src/components/table/StockReportTable.jsx`, `backend/internal/handler/report.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: ได้รับ 403 และไม่เปิดเผยข้อมูลรายงาน
- สถานะ: เสร็จ

#### จุดตรวจเฟส 3
- test ที่ต้องผ่านทั้งหมด: TC-REPORTS-003
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given เข้าสู่ระบบด้วย User; When เรียก API รายงาน; Then ได้รับ 403 และไม่เปิดเผยข้อมูลรายงาน
- ยังขาด: ไม่มี

## เฟสสุดท้าย: รอคำตอบ

- ตรวจรับความสอดคล้องของตัวกรองหน้าจอและ API รวมถึงการส่งออก ไฟล์ Excel/PDF รายละเอียดในไฟล์
