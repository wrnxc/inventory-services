# งานย่อยสำหรับ Feature: เบิกและคืนอุปกรณ์ (004-BorrowRequest)

- Feature: เบิกและคืนอุปกรณ์
- Spec ID: SPEC-BORROWREQUEST-001
- อ้างอิง: spec.md, plan.md
- วันที่: 2569-12-09

## สรุป

- มี 5 เฟส รวม 5 tasks ตรวจรับตาม Acceptance Criteria

## เฟส 0: 

- ตรวจสอบโมเดลข้อมูลและสิทธิ์ตาม plan.md

## เฟส 1: สร้างคำขอเบิก (AC-BORROWREQUEST-001)

### T-01 สร้างคำขอเบิก
- รองรับ: FR-BORROWREQUEST-001
- ตรวจด้วย: AC-BORROWREQUEST-001, TC-BORROWREQUEST-001
- ไฟล์ที่แตะ: `frontend/src/pages/BorrowRequestPage.jsx`, `frontend/src/pages/BorrowRequestFormDialog.jsx`, `frontend/src/api/borrowClient.js`, `backend/internal/handler/borrow.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: สร้างคำขอหนึ่งชิ้น สถานะรออนุมัติ; เบิกชั่วคราวมีวันคืน
- สถานะ: เสร็จ

#### จุดตรวจเฟส 1
- test ที่ต้องผ่านทั้งหมด: TC-BORROWREQUEST-001
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given User เลือกอุปกรณ์ในคลัง; When ส่งคำขอพร้อมข้อมูลผู้เบิกและประเภทการเบิก; Then สร้างคำขอหนึ่งชิ้น สถานะรออนุมัติ; เบิกชั่วคราวมีวันคืน
- ยังขาด: ไม่มี

## เฟส 2: ป้องกันคำขอซ้ำ (AC-BORROWREQUEST-002)

### T-02 ป้องกันคำขอซ้ำ
- รองรับ: FR-BORROWREQUEST-002
- ตรวจด้วย: AC-BORROWREQUEST-002, TC-BORROWREQUEST-002
- ไฟล์ที่แตะ: `frontend/src/pages/BorrowRequestPage.jsx`, `frontend/src/pages/BorrowRequestFormDialog.jsx`, `frontend/src/api/borrowClient.js`, `backend/internal/handler/borrow.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: ปฏิเสธคำขอซ้ำ
- สถานะ: เสร็จ

#### จุดตรวจเฟส 2
- test ที่ต้องผ่านทั้งหมด: TC-BORROWREQUEST-002
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given อุปกรณ์มีคำขอรออนุมัติ อนุมัติ รอตรวจรับคืน หรือเกินกำหนดคืน; When ส่งคำขอใหม่สำหรับอุปกรณ์เดิม; Then ปฏิเสธคำขอซ้ำ
- ยังขาด: ไม่มี

## เฟส 3: พิจารณาคำขอ (AC-BORROWREQUEST-003)

### T-03 พิจารณาคำขอ
- รองรับ: FR-BORROWREQUEST-003
- ตรวจด้วย: AC-BORROWREQUEST-003, TC-BORROWREQUEST-003
- ไฟล์ที่แตะ: `frontend/src/pages/BorrowRequestPage.jsx`, `frontend/src/pages/BorrowRequestFormDialog.jsx`, `frontend/src/api/borrowClient.js`, `backend/internal/handler/borrow.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: สถานะเปลี่ยนตามผลพิจารณา
- สถานะ: เสร็จ

#### จุดตรวจเฟส 3
- test ที่ต้องผ่านทั้งหมด: TC-BORROWREQUEST-003
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีคำขอรออนุมัติ; When ผู้ดูแลอนุมัติหรือไม่อนุมัติ; Then สถานะเปลี่ยนตามผลพิจารณา
- ยังขาด: ไม่มี

## เฟส 4: แจ้งคืนและตรวจรับ (AC-BORROWREQUEST-004)

### T-04 แจ้งคืนและตรวจรับ
- รองรับ: FR-BORROWREQUEST-004
- ตรวจด้วย: AC-BORROWREQUEST-004, TC-BORROWREQUEST-004
- ไฟล์ที่แตะ: `frontend/src/pages/BorrowRequestPage.jsx`, `frontend/src/pages/BorrowRequestFormDialog.jsx`, `frontend/src/api/borrowClient.js`, `backend/internal/handler/borrow.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: สถานะเปลี่ยนเป็นรอตรวจรับคืน แล้วคืนแล้ว พร้อมอัปเดตอุปกรณ์
- สถานะ: เสร็จ

#### จุดตรวจเฟส 4
- test ที่ต้องผ่านทั้งหมด: TC-BORROWREQUEST-004
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีคำขอเบิกชั่วคราวที่คืนได้; When User แจ้งคืนและผู้ดูแลยืนยันรับคืน; Then สถานะเปลี่ยนเป็นรอตรวจรับคืน แล้วคืนแล้ว พร้อมอัปเดตอุปกรณ์
- ยังขาด: ไม่มี

## เฟส 5: ติดตามกำหนดคืน (AC-BORROWREQUEST-005)

### T-05 ติดตามกำหนดคืน
- รองรับ: FR-BORROWREQUEST-005
- ตรวจด้วย: AC-BORROWREQUEST-005, TC-BORROWREQUEST-005
- ไฟล์ที่แตะ: `frontend/src/pages/BorrowRequestPage.jsx`, `frontend/src/pages/BorrowRequestFormDialog.jsx`, `frontend/src/api/borrowClient.js`, `backend/internal/handler/borrow.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: เห็นวันคืนและสถานะเกินกำหนดคืนเมื่อเข้าเงื่อนไข
- สถานะ: เสร็จ

#### จุดตรวจเฟส 5
- test ที่ต้องผ่านทั้งหมด: TC-BORROWREQUEST-005
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีรายการเบิกชั่วคราว; When เปิดรายการคำขอหลังถึงกำหนดคืน; Then เห็นวันคืนและสถานะเกินกำหนดคืนเมื่อเข้าเงื่อนไข
- ยังขาด: ไม่มี

## เฟสสุดท้าย: รอคำตอบ

- ทำ field form validate
