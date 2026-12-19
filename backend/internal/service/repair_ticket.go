package service

import (
	"context"
	"database/sql"
	"encoding/json"
	"github.com/wrnxc/inventory-service/internal/repo"
	"strings"
	"time"
)

type RepairTicketInput struct {
	EquipmentID      int
	IssueDescription string
	Urgency          string
}
type RepairTicket struct {
	ID               int        `json:"id"`
	EquipmentID      int        `json:"equipment_id"`
	ReporterID       int        `json:"reporter_id"`
	IssueDescription string     `json:"issue_description"`
	Urgency          string     `json:"urgency"`
	Status           string     `json:"status"`
	CreatedAt        time.Time  `json:"created_at"`
	UpdatedAt        time.Time  `json:"updated_at"`
	WarrantyStatus   *string    `json:"warranty_status"`
	RepairType       *string    `json:"repair_type"`
	RepairProvider   *string    `json:"repair_provider"`
	RepairNote       *string    `json:"repair_note"`
	BorrowRecordID   *int64     `json:"borrow_record_id"`
	InspectedAt      *time.Time `json:"inspected_at"`
	RepairedAt       *time.Time `json:"repaired_at"`
	ReturnedAt       *time.Time `json:"returned_at"`
}

var validRepairTicketStatuses = map[string]bool{"กำลังซ่อม": true, "รอส่งคืน": true, "ส่งคืนแล้ว": true, "รอพิจารณาเลิกใช้งาน": true, "ซ่อมไม่ได้": true}

func repairString(v sql.NullString) *string {
	if !v.Valid {
		return nil
	}
	return &v.String
}
func repairTime(v sql.NullTime) *time.Time {
	if !v.Valid {
		return nil
	}
	return &v.Time
}
func repairID(v sql.NullInt64) *int64 {
	if !v.Valid {
		return nil
	}
	return &v.Int64
}

func validateRepairTicketInput(input RepairTicketInput) error {
	if input.EquipmentID <= 0 {
		return NewAppError(422, "VALIDATION_ERROR", "equipment_id is required")
	}
	if strings.TrimSpace(input.IssueDescription) == "" {
		return NewAppError(422, "VALIDATION_ERROR", "issue_description is required")
	}
	if strings.TrimSpace(input.Urgency) == "" {
		return NewAppError(422, "VALIDATION_ERROR", "urgency is required")
	}
	return nil
}
func fromRepoRepairTicket(item *repo.RepairTicket) *RepairTicket {
	if item == nil {
		return nil
	}
	return &RepairTicket{ID: item.ID, EquipmentID: item.EquipmentID, ReporterID: item.ReporterID, IssueDescription: item.Issue, Urgency: item.Urgency, Status: item.Status, CreatedAt: item.CreatedAt, UpdatedAt: item.UpdatedAt, WarrantyStatus: repairString(item.WarrantyStatus), RepairType: repairString(item.RepairType), RepairProvider: repairString(item.RepairProvider), RepairNote: repairString(item.RepairNote), BorrowRecordID: repairID(item.BorrowRecordID), InspectedAt: repairTime(item.InspectedAt), RepairedAt: repairTime(item.RepairedAt), ReturnedAt: repairTime(item.ReturnedAt)}
}
func GetNextRepairTicketID(ctx context.Context, db *sql.DB, role string) (int64, error) {
	// Same permission as CreateRepairTicket.
	if role != "user" {
		return 0, NewAppError(403, "FORBIDDEN", "only user can create repair tickets")
	}
	return repo.GetNextRepairTicketID(ctx, db)
}

func CreateRepairTicket(ctx context.Context, db *sql.DB, actorUserID int, role string, input RepairTicketInput) (*RepairTicket, error) {
	if role != "user" {
		return nil, NewAppError(403, "FORBIDDEN", "only user can create repair tickets")
	}
	if err := validateRepairTicketInput(input); err != nil {
		return nil, err
	}
	var equipmentStatus string
	if err := db.QueryRowContext(ctx, `SELECT status FROM equipment WHERE id = $1`, input.EquipmentID).Scan(&equipmentStatus); err != nil {
		if err == sql.ErrNoRows {
			return nil, NewAppError(404, "EQUIPMENT_NOT_FOUND", "equipment not found")
		}
		return nil, err
	}
	if equipmentStatus == "เลิกใช้งาน" {
		return nil, NewAppError(409, "EQUIPMENT_DECOMMISSIONED", "equipment is decommissioned")
	}
	created, err := repo.InsertRepairTicket(ctx, db, input.EquipmentID, actorUserID, input.IssueDescription, input.Urgency)
	if err != nil {
		switch err {
		case repo.ErrRepairConflict:
			return nil, NewAppError(409, "REPAIR_CONFLICT", "active repair exists")
		case repo.ErrEquipmentDecommissioned:
			return nil, NewAppError(409, "EQUIPMENT_DECOMMISSIONED", "equipment is decommissioned")
		case sql.ErrNoRows:
			return nil, NewAppError(404, "EQUIPMENT_NOT_FOUND", "equipment not found")
		}
		return nil, err
	}
	return fromRepoRepairTicket(created), nil
}
func ListRepairTickets(ctx context.Context, db *sql.DB, actorUserID int, role, status string, equipmentID *int) ([]RepairTicket, error) {
	var reporterID *int
	if role == "user" {
		reporterID = &actorUserID
	} else if role != "admin" && role != "system_admin" {
		return nil, NewAppError(403, "FORBIDDEN", "role cannot view repair tickets")
	}
	rows, err := repo.ListRepairTickets(ctx, db, status, equipmentID, reporterID)
	if err != nil {
		return nil, err
	}
	items := make([]RepairTicket, 0, len(rows))
	for _, row := range rows {
		items = append(items, *fromRepoRepairTicket(&row))
	}
	return items, nil
}
func GetRepairTicket(ctx context.Context, db *sql.DB, actorUserID int, role string, id int) (*RepairTicket, error) {
	var reporterID *int
	if role == "user" {
		reporterID = &actorUserID
	} else if role != "admin" && role != "system_admin" {
		return nil, NewAppError(403, "FORBIDDEN", "role cannot view repair tickets")
	}
	item, err := repo.GetRepairTicketByID(ctx, db, id, reporterID)
	if err != nil {
		if err == repo.ErrRepairTicketNotFound {
			return nil, NewAppError(404, "REPAIR_TICKET_NOT_FOUND", "repair ticket not found")
		}
		return nil, err
	}
	return fromRepoRepairTicket(item), nil
}
func UpdateRepairTicketStatus(ctx context.Context, db *sql.DB, actorUserID int, role string, id int, update repo.RepairUpdate) (*RepairTicket, error) {
	if role != "admin" && role != "system_admin" {
		return nil, NewAppError(403, "FORBIDDEN", "only admin or system admin can update repair ticket status")
	}
	if !validRepairTicketStatuses[update.Status] {
		return nil, NewAppError(422, "INVALID_STATUS", "invalid repair ticket status")
	}
	item, err := repo.UpdateRepairTicketStatus(ctx, db, id, actorUserID, update)
	if err != nil {
		switch err {
		case repo.ErrRepairTicketNotFound:
			return nil, NewAppError(404, "REPAIR_TICKET_NOT_FOUND", "repair ticket not found")
		case repo.ErrRepairValidation:
			return nil, NewAppError(422, "VALIDATION_ERROR", "invalid warranty or repair type")
		case repo.ErrRepairConflict:
			return nil, NewAppError(409, "REPAIR_CONFLICT", "invalid transition")
		case repo.ErrRepairTicketAlreadyClosed:
			return nil, NewAppError(409, "REPAIR_TICKET_ALREADY_CLOSED", "repair ticket is already closed")
		default:
			return nil, err
		}
	}
	return fromRepoRepairTicket(item), nil
}
func ListActivityLogs(ctx context.Context, db *sql.DB) ([]ActivityLog, error) {
	rows, err := repo.ListActivityLogs(ctx, db)
	if err != nil {
		return nil, err
	}
	items := make([]ActivityLog, 0, len(rows))
	for _, row := range rows {
		meta := map[string]any{}
		if len(row.Metadata) > 0 && string(row.Metadata) != "null" {
			if err := json.Unmarshal(row.Metadata, &meta); err != nil {
				return nil, err
			}
		}
		items = append(items, ActivityLog{ID: row.ID, UserID: row.UserID, Username: row.Username, Role: row.Role, Action: row.Action, ResourceType: row.ResourceType, ResourceID: row.ResourceID, Metadata: meta, CreatedAt: row.CreatedAt})
	}
	return items, nil
}

type ActivityLog struct {
	ID           int            `json:"id"`
	UserID       int            `json:"user_id"`
	Username     string         `json:"username"`
	Role         string         `json:"role"`
	Action       string         `json:"action"`
	ResourceType string         `json:"resource_type"`
	ResourceID   int            `json:"resource_id"`
	Metadata     map[string]any `json:"metadata"`
	CreatedAt    time.Time      `json:"created_at"`
}
