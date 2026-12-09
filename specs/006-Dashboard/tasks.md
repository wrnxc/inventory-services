# งานย่อยสำหรับ Feature: แดชบอร์ด (006-Dashboard)

- Feature: แดชบอร์ด 
- Spec ID: SPEC-DASHBOARD-001
- อ้างอิง: spec.md, plan.md
- วันที่: 2569-12-09

## สรุป

- มี 3 เฟส รวม 3 tasks ตรวจรับตาม Acceptance Criteria

## เฟส 0:

- ตรวจสอบโมเดลข้อมูลและสิทธิ์ตาม plan.md

## เฟส 1: ดูภาพรวมสต็อก (AC-DASHBOARD-001)

### T-01 ดูภาพรวมสต็อก
- รองรับ: FR-DASHBOARD-001
- ตรวจด้วย: AC-DASHBOARD-001, TC-DASHBOARD-001
- ไฟล์ที่แตะ: `frontend/src/pages/DashboardPage.jsx`, `frontend/src/api/dashboardClient.js`, `backend/internal/handler/dashboard.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: เห็นจำนวนอุปกรณ์และตัวชี้วัดที่เกี่ยวข้อง
- สถานะ: เสร็จ

#### จุดตรวจเฟส 1
- test ที่ต้องผ่านทั้งหมด: TC-DASHBOARD-001
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given มีข้อมูลอุปกรณ์และคำขอ; When ผู้ดูแลเปิดแดชบอร์ด; Then เห็นจำนวนอุปกรณ์และตัวชี้วัดที่เกี่ยวข้อง
- ยังขาด: ไม่มี

## เฟส 2: แสดงข้อมูลตามบทบาท (AC-DASHBOARD-002)

### T-02 แสดงข้อมูลตามบทบาท
- รองรับ: FR-DASHBOARD-002
- ตรวจด้วย: AC-DASHBOARD-002, TC-DASHBOARD-002
- ไฟล์ที่แตะ: `frontend/src/pages/DashboardPage.jsx`, `frontend/src/api/dashboardClient.js`, `backend/internal/handler/dashboard.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: แสดงตัวชี้วัดคำขอของผู้ใช้ตามข้อมูลที่ API คืน
- สถานะ: เสร็จ

#### จุดตรวจเฟส 2
- test ที่ต้องผ่านทั้งหมด: TC-DASHBOARD-002
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given เข้าสู่ระบบด้วย User; When เปิดแดชบอร์ด; Then แสดงตัวชี้วัดคำขอของผู้ใช้ตามข้อมูลที่ API คืน
- ยังขาด: ไม่มี

## เฟส 3: แจ้งเมื่อโหลดไม่สำเร็จ (AC-DASHBOARD-003)

### T-03 แจ้งเมื่อโหลดไม่สำเร็จ
- รองรับ: FR-DASHBOARD-003
- ตรวจด้วย: AC-DASHBOARD-003, TC-DASHBOARD-003
- ไฟล์ที่แตะ: `frontend/src/pages/DashboardPage.jsx`, `frontend/src/api/dashboardClient.js`, `backend/internal/handler/dashboard.go`
- แบบหน้าจอ: หน้าจอที่ระบุใน plan.md
- ต้องทำหลัง: เฟส 0
- เสร็จเมื่อ: แสดงข้อผิดพลาด ไม่ถือว่าข้อมูลที่โหลดล้มเหลวเป็นผลสำเร็จ
- สถานะ: เสร็จ

#### จุดตรวจเฟส 3
- test ที่ต้องผ่านทั้งหมด: TC-DASHBOARD-003
- เปิดระบบ: ใช้สภาพแวดล้อม React / Go / PostgreSQL ของโครงงาน
- คนลองเองตาม AC: Given บริการข้อมูลไม่ตอบสนอง; When เปิดแดชบอร์ด; Then แสดงข้อผิดพลาด ไม่ถือว่าข้อมูลที่โหลดล้มเหลวเป็นผลสำเร็จ
- ยังขาด: ไม่มี

## เฟสสุดท้าย: รอคำตอบ

- Proposal ต้องการแยกสาขา HQ/โคราช/ระยอง แต่ users ไม่มีฟิลด์สาขา

