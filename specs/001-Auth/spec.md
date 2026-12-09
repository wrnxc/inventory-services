# Feature: เข้าสู่ระบบและออกจากระบบ (001-Auth)

Spec ID: SPEC-AUTH-001 | Source: Proposal UC-001; docs/SPEC.md; Source Code | Status: draftv2 | Updated: 2569-12-09  
Depends on: - | Reviewed by: -

## Goal

ผู้ใช้งานแผนกเซอร์วิสของ EasyBuy สามารถเข้าสู่ระบบและดำเนินงานด้านเข้าสู่ระบบและออกจากระบบได้ตามสิทธิ์ โดยระบบสร้าง session และอนุญาตเข้าหน้าภายใน

## Scope

### In scope

- เข้าสู่ระบบ
- ปฏิเสธข้อมูลเข้าสู่ระบบผิด
- ตรวจสอบตัวตน
- ออกจากระบบ

### Out of scope

- การจัดการข้อมูลส่วนตัวหลังเข้าสู่ระบบ
- การเปลี่ยนรหัสผ่าน
- การจัดการบัญชีในระบบ

## Constraints

- ผู้ใช้ต้องสามารถเข้าถึงหน้าเข้าสู่ระบบได้
- ใช้บัญชีที่มีอยู่และเปิดใช้งานอยู่
- ใช้ session cookie แบบ HttpOnly

## Requirements

### FR-AUTHENTICATION-001: เข้าสู่ระบบ
เมื่อมีบัญชีที่เปิดใช้งาน และกรอกชื่อผู้ใช้และรหัสผ่านถูกต้อง ระบบต้องสร้าง session และอนุญาตเข้าหน้าภายใน

### FR-AUTHENTICATION-002: ปฏิเสธข้อมูลเข้าสู่ระบบผิด
เมื่อมีบัญชีในระบบ และกรอกรหัสผ่านผิด ระบบต้องไม่สร้าง session ที่ใช้งานได้และแจ้งข้อผิดพลาด

### FR-AUTHENTICATION-003: ตรวจสอบตัวตน
เมื่อไม่มี session ที่ใช้ได้ และเรียก API ที่ต้องเข้าสู่ระบบ ระบบต้องปฏิเสธการเข้าถึง

### FR-AUTHENTICATION-004: ออกจากระบบ
เมื่อเข้าสู่ระบบแล้ว และกด Logout ระบบต้องเพิกถอน session เดิมเพื่อไม่ให้ใช้เข้าถึงข้อมูลได้อีก

### Alternative Flow Requirement

- ถ้าผู้ใช้ยังไม่ต้องการเข้าสู่ระบบ สามารถออกจากหน้าจอเข้าสู่ระบบได้โดยไม่ต้องดำเนินการใด ๆ
- หากผู้ใช้เข้าสู่ระบบสำเร็จแล้ว สามารถออกจากระบบผ่านเมนู Logout ได้ทุกเมื่อ

### Exception Flow Requirement

- หากชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง หรือบัญชีผู้ใช้ถูกปิดใช้งาน ระบบต้องปฏิเสธการเข้าสู่ระบบและไม่สร้าง Session ที่สามารถใช้งานได้
- หากผู้ใช้ไม่มี Session หรือ Session หมดอายุ ระบบต้องปฏิเสธการเข้าถึง API ที่ต้องเข้าสู่ระบบ
- หากเกิดข้อผิดพลาดระหว่างการตรวจสอบข้อมูลเข้าสู่ระบบ ระบบต้องแจ้งข้อผิดพลาดโดยไม่เปิดเผยข้อมูลสำคัญของบัญชีผู้ใช้

## Quality Requirements

- NFR-SEC-002: ระบบต้องตรวจสอบตัวตนก่อนอนุญาตให้เข้าถึงข้อมูลภายใน
- NFR-SEC-003: Session Cookie ต้องใช้คุณสมบัติ HttpOnly เพื่อป้องกันการเข้าถึง
- NFR-DATA-002: การเข้าสู่ระบบและออกจากระบบต้องสะท้อนสถานะ Session ที่เกิดขึ้นจริง

## Acceptance Criteria

- [ ] **AC-AUTHENTICATION-001 (FR-AUTHENTICATION-001) — เข้าสู่ระบบ**

  Given มีบัญชีที่เปิดใช้งาน
  When กรอกชื่อผู้ใช้และรหัสผ่านถูกต้อง
  Then ระบบสร้าง session และอนุญาตเข้าหน้าภายใน

- [ ] **AC-AUTHENTICATION-002 (FR-AUTHENTICATION-002) — ปฏิเสธข้อมูลเข้าสู่ระบบผิด**

  Given มีบัญชีในระบบ
  When กรอกรหัสผ่านผิด
  Then ไม่สร้าง session ที่ใช้งานได้และแจ้งข้อผิดพลาด

- [ ] **AC-AUTHENTICATION-003 (FR-AUTHENTICATION-003) — ตรวจสอบตัวตน**

  Given ไม่มี session ที่ใช้ได้
  When เรียก API ที่ต้องเข้าสู่ระบบ
  Then ระบบปฏิเสธการเข้าถึง

- [ ] **AC-AUTHENTICATION-004 (FR-AUTHENTICATION-004) — ออกจากระบบ**

  Given เข้าสู่ระบบแล้ว
  When กด Logout
  Then session เดิมใช้เข้าถึงข้อมูลไม่ได้อีก

## Assumptions and Open Questions

### Assumptions

- ผู้ใช้งานได้รับบัญชีจากผู้ดูแลระบบก่อนเริ่มใช้งาน
- ระบบใช้การยืนยันตัวตนแบบ Local Authentication
- ระบบใช้ Session Cookie แบบ HttpOnly ในการรักษาสถานะการเข้าสู่ระบบ

### Open Questions

- เมื่อเข้าสู่ระบบสำเร็จ ระบบควรนำผู้ใช้ไปยัง Dashboard หรือหน้า Equipment

## Traceability

| SRS / Use Case | spec.md | Acceptance Criteria |
|---|---|---|
| UC-001 | FR-AUTHENTICATION-001 | AC-AUTHENTICATION-001 |
| UC-001 | FR-AUTHENTICATION-002 | AC-AUTHENTICATION-002 |
| UC-001 | FR-AUTHENTICATION-003 | AC-AUTHENTICATION-003 |
| UC-001 | FR-AUTHENTICATION-004 | AC-AUTHENTICATION-004 |


## Changelog

- 2569-12-09: ปรับภาษาจากเอกสารเดิมและแก้ไขเนื้อหา
