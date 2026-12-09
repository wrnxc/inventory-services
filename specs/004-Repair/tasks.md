# งานย่อยสำหรับ Feature: แจ้งซ่อมและจัดการการซ่อม (005-Repair)

- Feature: แจ้งซ่อมและจัดการการซ่อม
- Spec ID: SPEC-REPAIR-001
- อ้างอิง: spec.md, plan.md
- วันที่: 2569-12-09

## สรุป

- มี 4 เฟส รวม 4 tasks ตรวจรับตาม Acceptance Criteria

## เฟส 0:

- ตรวจสอบโมเดลข้อมูลและสิทธิ์ตาม plan.md

## เฟส 1: แจ้งซ่อม (AC-REPAIRTICKET-001)

### T-01 แจ้งซ่อม
- รองรับ: FR-REPAIRTICKET-001
- ตรวจด้วย: AC-REPAIRTICKET-001, TC-REPAIRTICKET-001
- ไฟล์ที่แตะ: `frontend/src/pages/RepairTicketPage.jsx`, `frontend/src/pages/RepairTicketFormDialog.jsx`, `frontend/src/api/repairClient.js`, `backend/internal/handler/repair_ticket.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: สร้างรายการสถานะส่งซ่อม
- สถานะ: เสร็จ

#### จุดตรวจเฟส 1
- test ที่ต้องผ่านทั้งหมด: TC-REPAIRTICKET-001
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given User พบอุปกรณ์มีปัญหา; When เลือกอุปกรณ์และระบุอาการเสียแล้วส่ง; Then สร้างรายการสถานะส่งซ่อม
- ยังขาด: ไม่มี

## เฟส 2: ดูรายการซ่อม (AC-REPAIRTICKET-002)

### T-02 ดูรายการซ่อม
- รองรับ: FR-REPAIRTICKET-002
- ตรวจด้วย: AC-REPAIRTICKET-002, TC-REPAIRTICKET-002
- ไฟล์ที่แตะ: `frontend/src/pages/RepairTicketPage.jsx`, `frontend/src/pages/RepairTicketFormDialog.jsx`, `frontend/src/api/repairClient.js`, `backend/internal/handler/repair_ticket.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: เห็นอุปกรณ์ อาการเสีย และสถานะ
- สถานะ: เสร็จ

#### จุดตรวจเฟส 2
- test ที่ต้องผ่านทั้งหมด: TC-REPAIRTICKET-002
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีรายการแจ้งซ่อม; When เปิดรายการและเลือกรายละเอียด; Then เห็นอุปกรณ์ อาการเสีย และสถานะ
- ยังขาด: ไม่มี

## เฟส 3: อัปเดตสถานะซ่อม (AC-REPAIRTICKET-003)

### T-03 อัปเดตสถานะซ่อม
- รองรับ: FR-REPAIRTICKET-003
- ตรวจด้วย: AC-REPAIRTICKET-003, TC-REPAIRTICKET-003
- ไฟล์ที่แตะ: `frontend/src/pages/RepairTicketPage.jsx`, `frontend/src/pages/RepairTicketFormDialog.jsx`, `frontend/src/api/repairClient.js`, `backend/internal/handler/repair_ticket.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: สถานะเปลี่ยนตามเส้นทางที่อนุญาต
- สถานะ: เสร็จ

#### จุดตรวจเฟส 3
- test ที่ต้องผ่านทั้งหมด: TC-REPAIRTICKET-003
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีรายการส่งซ่อม; When ผู้ดูแลดำเนินการตามขั้นตอนและบันทึกสถานะ; Then สถานะเปลี่ยนตามเส้นทางที่อนุญาต
- ยังขาด: ไม่มี

## เฟส 4: ระบุการรับประกัน (AC-REPAIRTICKET-004)

### T-04 ระบุการรับประกัน
- รองรับ: FR-REPAIRTICKET-004
- ตรวจด้วย: AC-REPAIRTICKET-004, TC-REPAIRTICKET-004
- ไฟล์ที่แตะ: `frontend/src/pages/RepairTicketPage.jsx`, `frontend/src/pages/RepairTicketFormDialog.jsx`, `frontend/src/api/repairClient.js`, `backend/internal/handler/repair_ticket.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: บันทึกคู่ข้อมูลที่ถูกต้องและปฏิเสธคู่ที่ขัดกัน
- สถานะ: เสร็จ

#### จุดตรวจเฟส 4
- test ที่ต้องผ่านทั้งหมด: TC-REPAIRTICKET-004
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given ผู้ดูแลตรวจสอบประกันแล้ว; When เลือกสถานะประกันและประเภทซ่อม; Then บันทึกคู่ข้อมูลที่ถูกต้องและปฏิเสธคู่ที่ขัดกัน
- ยังขาด: ไม่มี

## เฟสสุดท้าย: รอคำตอบ

- ยังไม่มีวันที่หมดประกันระบุที่ไหนเลย

