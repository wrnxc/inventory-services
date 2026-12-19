package repo

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"time"
)

type RepairTicket struct {
	ID                                                     int
	EquipmentID                                            int
	ReporterID                                             int
	Issue                                                  string
	Urgency                                                string
	Status                                                 string
	CreatedAt                                              time.Time
	UpdatedAt                                              time.Time
	WarrantyStatus, RepairType, RepairProvider, RepairNote sql.NullString
	BorrowRecordID                                         sql.NullInt64
	InspectedAt, RepairedAt, ReturnedAt                    sql.NullTime
}

var (
	ErrRepairTicketNotFound      = errors.New("repair ticket not found")
	ErrRepairTicketAlreadyClosed = errors.New("repair ticket already closed")
	ErrEquipmentDecommissioned   = errors.New("equipment decommissioned")
)

// GetNextRepairTicketID previews the next SERIAL id without advancing it.
// The existing INSERT remains the only operation allocating a ticket id.
func GetNextRepairTicketID(ctx context.Context, db *sql.DB) (int64, error) {
	var sequence sql.NullString
	// PostgreSQL returns a safely quoted, schema-qualified sequence relation.
	// The table/column names are constants, never request parameters.
	if err := db.QueryRowContext(ctx, `SELECT pg_get_serial_sequence('repair_records', 'id')`).Scan(&sequence); err != nil {
		return 0, fmt.Errorf("lookup repair id sequence: %w", err)
	}
	if !sequence.Valid || sequence.String == "" {
		return 0, fmt.Errorf("repair_records.id has no sequence")
	}

	var lastValue int64
	var isCalled bool
	if err := db.QueryRowContext(ctx, `SELECT last_value, is_called FROM `+sequence.String).Scan(&lastValue, &isCalled); err != nil {
		return 0, fmt.Errorf("read repair id sequence: %w", err)
	}

	// repair_records.id is SERIAL (increment 1).
	if isCalled {
		lastValue++
	}
	if lastValue < 1 || lastValue > 2147483647 {
		return 0, fmt.Errorf("repair id sequence outside SERIAL range")
	}
	return lastValue, nil
}

func GetRepairTicketByID(ctx context.Context, db *sql.DB, id int, reporterID *int) (*RepairTicket, error) {
	var item RepairTicket
	query := `SELECT id, equipment_id, reporter_id, issue, COALESCE(remark,''), status, created_at, updated_at, warranty_status, repair_type, repair_provider, repair_note, borrow_record_id, inspected_at, repaired_at, returned_at FROM repair_records WHERE id = $1`
	args := []any{id}
	if reporterID != nil {
		query += ` AND reporter_id = $2`
		args = append(args, *reporterID)
	}
	if err := db.QueryRowContext(ctx, query, args...).Scan(&item.ID, &item.EquipmentID, &item.ReporterID, &item.Issue, &item.Urgency, &item.Status, &item.CreatedAt, &item.UpdatedAt, &item.WarrantyStatus, &item.RepairType, &item.RepairProvider, &item.RepairNote, &item.BorrowRecordID, &item.InspectedAt, &item.RepairedAt, &item.ReturnedAt); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrRepairTicketNotFound
		}
		return nil, err
	}
	return &item, nil
}
func ListRepairTickets(ctx context.Context, db *sql.DB, status string, equipmentID *int, reporterID *int) ([]RepairTicket, error) {
	query := `SELECT id, equipment_id, reporter_id, issue, COALESCE(remark,''), status, created_at, updated_at, warranty_status, repair_type, repair_provider, repair_note, borrow_record_id, inspected_at, repaired_at, returned_at FROM repair_records`
	args := make([]any, 0, 4)
	conditions := make([]string, 0, 3)
	if strings.TrimSpace(status) != "" {
		conditions = append(conditions, "status = $"+fmt.Sprintf("%d", len(args)+1))
		args = append(args, strings.TrimSpace(status))
	}
	if equipmentID != nil && *equipmentID > 0 {
		conditions = append(conditions, "equipment_id = $"+fmt.Sprintf("%d", len(args)+1))
		args = append(args, *equipmentID)
	}
	// User เห็นเฉพาะใบแจ้งซ่อมที่ตนเองเป็นผู้แจ้ง ส่วน Admin ไม่ส่ง reporterID มา
	if reporterID != nil {
		conditions = append(conditions, "reporter_id = $"+fmt.Sprintf("%d", len(args)+1))
		args = append(args, *reporterID)
	}
	if len(conditions) > 0 {
		query += " WHERE " + strings.Join(conditions, " AND ")
	}
	query += " ORDER BY created_at DESC, id DESC"
	rows, err := db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	items := make([]RepairTicket, 0)
	for rows.Next() {
		var item RepairTicket
		if err := rows.Scan(&item.ID, &item.EquipmentID, &item.ReporterID, &item.Issue, &item.Urgency, &item.Status, &item.CreatedAt, &item.UpdatedAt, &item.WarrantyStatus, &item.RepairType, &item.RepairProvider, &item.RepairNote, &item.BorrowRecordID, &item.InspectedAt, &item.RepairedAt, &item.ReturnedAt); err != nil {
			return nil, err
		}
		items = append(items, item)
	}
	return items, rows.Err()
}

var ErrRepairConflict = errors.New("repair conflict")
var ErrRepairValidation = errors.New("invalid warranty or repair type")

type RepairUpdate struct{ Status, WarrantyStatus, RepairType, RepairProvider, RepairNote string }

func allowedRepairTransition(from, to string) bool {
	switch from {
	case "ส่งซ่อม":
		return to == "กำลังซ่อม"
	case "กำลังซ่อม":
		return to == "รอส่งคืน" || to == "รอพิจารณาเลิกใช้งาน"
	case "รอส่งคืน":
		return to == "ส่งคืนแล้ว"
	case "รอพิจารณาเลิกใช้งาน":
		return to == "ซ่อมไม่ได้"
	}
	return false
}
func repairLog(ctx context.Context, tx *sql.Tx, actor int, action string, item RepairTicket) error {
	meta, err := json.Marshal(map[string]any{"equipment_id": item.EquipmentID, "status": item.Status, "repair_type": item.RepairType.String, "warranty_status": item.WarrantyStatus.String, "issue_description": item.Issue, "urgency": item.Urgency})
	if err != nil {
		return err
	}
	_, err = tx.ExecContext(ctx, `INSERT INTO activity_logs(user_id,action,resource_type,resource_id,metadata) VALUES($1,$2,'repair',$3,$4)`, actor, action, item.ID, string(meta))
	return err
}
func InsertRepairTicket(ctx context.Context, db *sql.DB, equipmentID, reporterID int, issueDescription, urgency string) (*RepairTicket, error) {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()
	var status string
	if err = tx.QueryRowContext(ctx, `SELECT status FROM equipment WHERE id=$1 FOR UPDATE`, equipmentID).Scan(&status); err != nil {
		return nil, err
	}
	if status == "เลิกใช้งาน" {
		return nil, ErrEquipmentDecommissioned
	}
	var exists bool
	if err = tx.QueryRowContext(ctx, `SELECT EXISTS(SELECT 1 FROM repair_records WHERE equipment_id=$1 AND status IN ('ส่งซ่อม', 'กำลังซ่อม', 'รอส่งคืน', 'รอพิจารณาเลิกใช้งาน'))`, equipmentID).Scan(&exists); err != nil {
		return nil, err
	}
	if exists {
		return nil, ErrRepairConflict
	}
	var item RepairTicket
	err = tx.QueryRowContext(ctx, `INSERT INTO repair_records(equipment_id,reporter_id,issue,remark,status,borrow_record_id) VALUES($1,$2,$3,$4,'ส่งซ่อม',(SELECT id FROM borrow_records WHERE equipment_id=$1 AND status IN ('อนุมัติ','เกินกำหนดคืน','รอตรวจรับคืน') ORDER BY id DESC LIMIT 1)) RETURNING id, equipment_id, reporter_id, issue, COALESCE(remark,''), status, created_at, updated_at, warranty_status, repair_type, repair_provider, repair_note, borrow_record_id, inspected_at, repaired_at, returned_at`, equipmentID, reporterID, strings.TrimSpace(issueDescription), strings.TrimSpace(urgency)).Scan(&item.ID, &item.EquipmentID, &item.ReporterID, &item.Issue, &item.Urgency, &item.Status, &item.CreatedAt, &item.UpdatedAt, &item.WarrantyStatus, &item.RepairType, &item.RepairProvider, &item.RepairNote, &item.BorrowRecordID, &item.InspectedAt, &item.RepairedAt, &item.ReturnedAt)
	if err != nil {
		return nil, err
	}
	if _, err = tx.ExecContext(ctx, `UPDATE equipment SET status='เสียหาย',updated_at=NOW() WHERE id=$1`, equipmentID); err != nil {
		return nil, err
	}
	if err = repairLog(ctx, tx, reporterID, "created", item); err != nil {
		return nil, err
	}
	if err = tx.Commit(); err != nil {
		return nil, err
	}
	return &item, nil
}
func UpdateRepairTicketStatus(ctx context.Context, db *sql.DB, id, actor int, u RepairUpdate) (*RepairTicket, error) {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return nil, fmt.Errorf("begin repair transaction: %w", err)
	}
	defer tx.Rollback()
	var item RepairTicket
	var eid int
	if err = tx.QueryRowContext(ctx, `SELECT equipment_id FROM repair_records WHERE id=$1`, id).Scan(&eid); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrRepairTicketNotFound
		}
		return nil, fmt.Errorf("read repair or equipment state: %w", err)
	}
	var equipmentStatus string
	if err = tx.QueryRowContext(ctx, `SELECT status FROM equipment WHERE id=$1 FOR UPDATE`, eid).Scan(&equipmentStatus); err != nil {
		return nil, fmt.Errorf("read repair or equipment state: %w", err)
	}
	if err = tx.QueryRowContext(ctx, `SELECT id, equipment_id, reporter_id, issue, COALESCE(remark,''), status, created_at, updated_at, warranty_status, repair_type, repair_provider, repair_note, borrow_record_id, inspected_at, repaired_at, returned_at FROM repair_records WHERE id=$1 FOR UPDATE`, id).Scan(&item.ID, &item.EquipmentID, &item.ReporterID, &item.Issue, &item.Urgency, &item.Status, &item.CreatedAt, &item.UpdatedAt, &item.WarrantyStatus, &item.RepairType, &item.RepairProvider, &item.RepairNote, &item.BorrowRecordID, &item.InspectedAt, &item.RepairedAt, &item.ReturnedAt); err != nil {
		return nil, fmt.Errorf("read repair or equipment state: %w", err)
	}
	if item.Status == "ส่งคืนแล้ว" || item.Status == "ซ่อมเสร็จ" || item.Status == "ซ่อมไม่ได้" {
		return nil, ErrRepairTicketAlreadyClosed
	}
	if !allowedRepairTransition(item.Status, u.Status) && !(item.Status == "กำลังซ่อม" && u.Status == "กำลังซ่อม" && !item.WarrantyStatus.Valid) {
		return nil, ErrRepairConflict
	}
	if u.Status == "กำลังซ่อม" && !((u.WarrantyStatus == "อยู่ในประกัน" && u.RepairType == "ภายนอก") || (u.WarrantyStatus == "หมดประกัน" && u.RepairType == "ภายใน")) {
		return nil, ErrRepairValidation
	}
	if u.Status != "กำลังซ่อม" && (u.WarrantyStatus != "" || u.RepairType != "" || u.RepairProvider != "") {
		return nil, ErrRepairValidation
	}
	if (u.Status == "รอส่งคืน" || u.Status == "รอพิจารณาเลิกใช้งาน") && !item.WarrantyStatus.Valid {
		return nil, ErrRepairValidation
	}
	err = tx.QueryRowContext(ctx, `UPDATE repair_records SET status=$2::text,updated_at=NOW(), warranty_status=COALESCE(NULLIF($3::text,''),warranty_status),repair_type=COALESCE(NULLIF($4::text,''),repair_type),repair_provider=COALESCE(NULLIF($5::text,''),repair_provider),repair_note=COALESCE(NULLIF($6::text,''),repair_note),inspected_at=CASE WHEN $2::text='กำลังซ่อม' THEN NOW() ELSE inspected_at END,repaired_at=CASE WHEN $2::text='รอส่งคืน' THEN NOW() ELSE repaired_at END,returned_at=CASE WHEN $2::text='ส่งคืนแล้ว' THEN NOW() ELSE returned_at END WHERE id=$1 RETURNING id, equipment_id, reporter_id, issue, COALESCE(remark,''), status, created_at, updated_at, warranty_status, repair_type, repair_provider, repair_note, borrow_record_id, inspected_at, repaired_at, returned_at`, id, u.Status, u.WarrantyStatus, u.RepairType, u.RepairProvider, u.RepairNote).Scan(&item.ID, &item.EquipmentID, &item.ReporterID, &item.Issue, &item.Urgency, &item.Status, &item.CreatedAt, &item.UpdatedAt, &item.WarrantyStatus, &item.RepairType, &item.RepairProvider, &item.RepairNote, &item.BorrowRecordID, &item.InspectedAt, &item.RepairedAt, &item.ReturnedAt)
	if err != nil {
		return nil, fmt.Errorf("update repair record: %w", err)
	}
	equipmentStatus = "เสียหาย"
	if u.Status == "ส่งคืนแล้ว" {
		equipmentStatus = "ในคลัง"
		var pending bool
		if err = tx.QueryRowContext(ctx, `SELECT EXISTS(SELECT 1 FROM borrow_records WHERE equipment_id=$1 AND status='รอตรวจรับคืน')`, eid).Scan(&pending); err != nil {
			return nil, fmt.Errorf("read repair or equipment state: %w", err)
		}
		if pending {
			return nil, ErrRepairConflict
		}
		var held bool
		if err = tx.QueryRowContext(ctx, `SELECT EXISTS(SELECT 1 FROM borrow_records WHERE id=$1 AND equipment_id=$2 AND status IN ('อนุมัติ','เกินกำหนดคืน','รอตรวจรับคืน'))`, item.BorrowRecordID, eid).Scan(&held); err != nil {
			return nil, fmt.Errorf("read repair or equipment state: %w", err)
		}
		if held {
			equipmentStatus = "กำลังใช้งาน"
		}
	}
	if u.Status == "ซ่อมไม่ได้" {
		equipmentStatus = "เลิกใช้งาน"
	}
	if _, err = tx.ExecContext(ctx, `UPDATE equipment SET status=$2,updated_at=NOW() WHERE id=$1`, eid, equipmentStatus); err != nil {
		return nil, fmt.Errorf("update equipment: %w", err)
	}
	if err = repairLog(ctx, tx, actor, "status_updated", item); err != nil {
		return nil, fmt.Errorf("write activity log: %w", err)
	}
	if err = tx.Commit(); err != nil {
		return nil, fmt.Errorf("commit repair transaction: %w", err)
	}
	return &item, nil
}

type ActivityLog struct {
	ID           int
	UserID       int
	Username     string
	Role         string
	Action       string
	ResourceType string
	ResourceID   int
	Metadata     []byte
	CreatedAt    time.Time
}

func ListActivityLogs(ctx context.Context, db *sql.DB) ([]ActivityLog, error) {
	rows, err := db.QueryContext(ctx, `
 SELECT al.id, al.user_id, COALESCE(u.username, ''), COALESCE(u.role, ''), al.action, al.resource_type, al.resource_id, al.metadata, al.created_at
 FROM activity_logs al LEFT JOIN users u ON al.user_id = u.id
 ORDER BY al.created_at DESC, al.id DESC`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	items := make([]ActivityLog, 0)
	for rows.Next() {
		var item ActivityLog
		if err := rows.Scan(&item.ID, &item.UserID, &item.Username, &item.Role, &item.Action, &item.ResourceType, &item.ResourceID, &item.Metadata, &item.CreatedAt); err != nil {
			return nil, err
		}
		items = append(items, item)
	}
	return items, rows.Err()
}
