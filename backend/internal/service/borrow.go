package service

import (
	"context"
	"database/sql"
	"github.com/wrnxc/inventory-service/internal/repo"
	"strings"
	"time"
)

type BorrowRequestInput struct {
	EquipmentID                          int
	BorrowType, ReturnDate, BorrowerName string
	EmpID, Department, Reason            string
}
type BorrowRequest struct {
	ID                int        `json:"id"`
	EquipmentID       int        `json:"equipment_id"`
	CreatedByUserID   int        `json:"created_by_user_id"`
	BorrowerName      string     `json:"borrower_name"`
	EmpID             string     `json:"emp_id"`
	Department        string     `json:"department"`
	ITRequestNo       string     `json:"it_request_no"`
	RequestDate       string     `json:"request_date"`
	BorrowType        string     `json:"borrow_type"`
	ReturnDate        string     `json:"return_date,omitempty"`
	Reason            string     `json:"reason"`
	Status            string     `json:"status"`
	ApprovedBy        *int       `json:"approved_by,omitempty"`
	ReturnSubmittedAt *time.Time `json:"return_submitted_at,omitempty"`
	ReturnedAt        *time.Time `json:"returned_at,omitempty"`
}

func validateBorrowRequestInput(input BorrowRequestInput) error {
	if input.EquipmentID <= 0 {
		return NewAppError(422, "VALIDATION_ERROR", "equipment_id is required")
	}
	if strings.TrimSpace(input.BorrowerName) == "" {
		return NewAppError(422, "VALIDATION_ERROR", "borrower_name is required")
	}
	if strings.TrimSpace(input.EmpID) == "" {
		return NewAppError(422, "VALIDATION_ERROR", "emp_id is required")
	}
	if strings.TrimSpace(input.Department) == "" {
		return NewAppError(422, "VALIDATION_ERROR", "department is required")
	}
	if strings.TrimSpace(input.Reason) == "" {
		return NewAppError(422, "VALIDATION_ERROR", "reason is required")
	}
	if input.BorrowType != "เบิกถาวร" && input.BorrowType != "เบิกชั่วคราว" {
		return NewAppError(422, "INVALID_BORROW_TYPE", "invalid borrow type")
	}
	if input.BorrowType == "เบิกชั่วคราว" && strings.TrimSpace(input.ReturnDate) == "" {
		return NewAppError(422, "VALIDATION_ERROR", "return_date is required for temporary borrow")
	}
	if input.BorrowType == "เบิกชั่วคราว" {
		if _, err := time.Parse("2006-01-02", strings.TrimSpace(input.ReturnDate)); err != nil {
			return NewAppError(422, "VALIDATION_ERROR", "return_date must use YYYY-MM-DD")
		}
	}
	return nil
}
func formatReturnDate(v sql.NullTime) string {
	if !v.Valid {
		return ""
	}
	return v.Time.Format("2006-01-02")
}
func formatRequestDate(v sql.NullTime) string {
	if !v.Valid {
		return ""
	}
	return v.Time.Format("2006-01-02")
}
func nullString(v sql.NullString) string {
	if !v.Valid {
		return ""
	}
	return v.String
}
func toBorrowRequestSummary(item *repo.BorrowRequest) *BorrowRequest {
	if item == nil {
		return nil
	}
	r := &BorrowRequest{ID: item.ID, EquipmentID: item.EquipmentID, CreatedByUserID: item.CreatedByUserID, BorrowerName: item.BorrowerName, EmpID: nullString(item.EmpID), Department: nullString(item.Department), ITRequestNo: nullString(item.ITRequestNo), RequestDate: formatRequestDate(item.RequestDate), BorrowType: item.BorrowType, ReturnDate: formatReturnDate(item.ReturnDate), Reason: nullString(item.Reason), Status: item.Status}
	if item.ApprovedBy.Valid {
		v := int(item.ApprovedBy.Int64)
		r.ApprovedBy = &v
	}
	// ผู้ใช้กด "คืนอุปกรณ์" (RequestReturnBorrow ตั้งค่าคอลัมน์นี้ตอน UPDATE)
	if item.ReturnSubmittedAt.Valid {
		v := item.ReturnSubmittedAt.Time
		r.ReturnSubmittedAt = &v
	}
	// แอดมินกด "ยืนยันรับคืน" (ConfirmReturnBorrowRequest ตั้งค่าคอลัมน์นี้ตอน UPDATE)
	if item.ReturnedAt.Valid {
		v := item.ReturnedAt.Time
		r.ReturnedAt = &v
	}
	return r
}

func GetNextBorrowRequestNo(ctx context.Context, db *sql.DB, role string) (string, error) {
	if role != "user" {
		return "", NewAppError(403, "FORBIDDEN", "only user can preview the next borrow request number")
	}
	return repo.GetNextBorrowRequestNo(ctx, db)
}

func CreateBorrowRequest(ctx context.Context, db *sql.DB, actorUserID int, role string, input BorrowRequestInput) (*BorrowRequest, error) {
	if role != "user" {
		return nil, NewAppError(403, "FORBIDDEN", "only user can create borrow requests")
	}
	if err := validateBorrowRequestInput(input); err != nil {
		return nil, err
	}
	var status string
	if err := db.QueryRowContext(ctx, `SELECT status FROM equipment WHERE id=$1`, input.EquipmentID).Scan(&status); err != nil {
		if err == sql.ErrNoRows {
			return nil, NewAppError(404, "EQUIPMENT_NOT_FOUND", "equipment not found")
		}
		return nil, err
	}
	if status != "ในคลัง" {
		return nil, NewAppError(409, "EQUIPMENT_NOT_AVAILABLE", "equipment is not available")
	}
	created, err := repo.InsertBorrowRequest(ctx, db, input.EquipmentID, actorUserID, input.BorrowerName, input.EmpID, input.Department, input.BorrowType, input.ReturnDate, input.Reason)
	if err != nil {
		switch err {
		case repo.ErrEquipmentAlreadyRequested:
			return nil, NewAppError(409, "EQUIPMENT_ALREADY_REQUESTED", "equipment already has an active borrow request")
		case repo.ErrEquipmentNotFound:
			return nil, NewAppError(404, "EQUIPMENT_NOT_FOUND", "equipment not found")
		case repo.ErrITRequestNoConflict:
			return nil, NewAppError(409, "IT_REQUEST_NO_CONFLICT", "could not generate a unique IT request number; please retry")
		default:
			return nil, err
		}
	}
	if err := RecordActivityLog(ctx, db, actorUserID, "created", "borrow", created.ID, map[string]any{"equipment_id": created.EquipmentID, "borrow_type": created.BorrowType, "borrower_name": created.BorrowerName, "it_request_no": nullString(created.ITRequestNo)}); err != nil {
		return nil, err
	}
	return toBorrowRequestSummary(created), nil
}
func GetBorrowRequest(ctx context.Context, db *sql.DB, id int) (*BorrowRequest, error) {
	item, err := repo.GetBorrowRequestByID(ctx, db, id)
	if err != nil {
		if err == repo.ErrBorrowRequestNotFound {
			return nil, NewAppError(404, "BORROW_REQUEST_NOT_FOUND", "borrow request not found")
		}
		return nil, err
	}
	return toBorrowRequestSummary(item), nil
}
func ListBorrowRequests(ctx context.Context, db *sql.DB, status string, equipmentID *int, borrowerName string) ([]BorrowRequest, error) {
	rows, err := repo.ListBorrowRequests(ctx, db, status, equipmentID, borrowerName)
	if err != nil {
		return nil, err
	}
	items := make([]BorrowRequest, 0, len(rows))
	for _, row := range rows {
		items = append(items, *toBorrowRequestSummary(&row))
	}
	return items, nil
}
func ApproveBorrowRequest(ctx context.Context, db *sql.DB, actorUserID int, role string, id int) (*BorrowRequest, error) {
	if role != "admin" && role != "system_admin" {
		return nil, NewAppError(403, "FORBIDDEN", "only admin or system_admin can approve borrow requests")
	}
	item, err := repo.ApproveBorrowRequest(ctx, db, id, actorUserID)
	if err != nil {
		switch err {
		case repo.ErrBorrowRequestNotFound:
			return nil, NewAppError(404, "BORROW_REQUEST_NOT_FOUND", "borrow request not found")
		case repo.ErrEquipmentNotAvailable:
			return nil, NewAppError(409, "EQUIPMENT_NOT_AVAILABLE", "equipment is not available")
		case repo.ErrBorrowRequestNotPending:
			return nil, NewAppError(409, "BORROW_REQUEST_ALREADY_APPROVED", "borrow request already approved or not pending")
		default:
			return nil, err
		}
	}
	if err := RecordActivityLog(ctx, db, actorUserID, "approved", "borrow", item.ID, map[string]any{"equipment_id": item.EquipmentID}); err != nil {
		return nil, err
	}
	return toBorrowRequestSummary(item), nil
}
func RejectBorrowRequest(ctx context.Context, db *sql.DB, actorUserID int, role string, id int) (*BorrowRequest, error) {
	if role != "admin" && role != "system_admin" {
		return nil, NewAppError(403, "FORBIDDEN", "only admin or system_admin can reject borrow requests")
	}
	item, err := repo.RejectBorrowRequest(ctx, db, id, actorUserID)
	if err != nil {
		switch err {
		case repo.ErrBorrowRequestNotFound:
			return nil, NewAppError(404, "BORROW_REQUEST_NOT_FOUND", "borrow request not found")
		case repo.ErrBorrowRequestNotPending:
			return nil, NewAppError(409, "BORROW_REQUEST_NOT_PENDING", "borrow request is not pending and cannot be rejected")
		default:
			return nil, err
		}
	}
	if err := RecordActivityLog(ctx, db, actorUserID, "rejected", "borrow", item.ID, map[string]any{"equipment_id": item.EquipmentID}); err != nil {
		return nil, err
	}
	return toBorrowRequestSummary(item), nil
}
func RequestReturnBorrowRequest(ctx context.Context, db *sql.DB, actorUserID int, role string, id int) (*BorrowRequest, error) {
	if role != "user" {
		return nil, NewAppError(403, "FORBIDDEN", "only user can request return of borrow requests")
	}
	item, err := repo.GetBorrowRequestByID(ctx, db, id)
	if err != nil {
		if err == repo.ErrBorrowRequestNotFound {
			return nil, NewAppError(404, "BORROW_REQUEST_NOT_FOUND", "borrow request not found")
		}
		return nil, err
	}
	if item.CreatedByUserID != actorUserID {
		return nil, NewAppError(403, "FORBIDDEN", "only owner can request return")
	}
	updated, err := repo.RequestReturnBorrow(ctx, db, id)
	if err != nil {
		switch err {
		case repo.ErrBorrowRequestNotFound:
			return nil, NewAppError(404, "BORROW_REQUEST_NOT_FOUND", "borrow request not found")
		case repo.ErrBorrowRequestNotReturnable:
			return nil, NewAppError(409, "BORROW_REQUEST_NOT_RETURNABLE", "borrow request is not returnable")
		default:
			return nil, err
		}
	}
	if err := RecordActivityLog(ctx, db, actorUserID, "returned", "borrow", updated.ID, map[string]any{"equipment_id": updated.EquipmentID}); err != nil {
		return nil, err
	}
	return toBorrowRequestSummary(updated), nil
}
func ConfirmReturnBorrowRequest(ctx context.Context, db *sql.DB, actorUserID int, role string, id int) (*BorrowRequest, error) {
	if role != "admin" && role != "system_admin" {
		return nil, NewAppError(403, "FORBIDDEN", "only admin or system_admin can confirm return")
	}
	item, err := repo.ConfirmReturnBorrowRequest(ctx, db, id, actorUserID)
	if err != nil {
		switch err {
		case repo.ErrBorrowRequestNotFound:
			return nil, NewAppError(404, "BORROW_REQUEST_NOT_FOUND", "borrow request not found")
		case repo.ErrBorrowRequestNotPendingReturn:
			return nil, NewAppError(409, "BORROW_REQUEST_NOT_PENDING_RETURN", "borrow request is not pending return")
		default:
			return nil, err
		}
	}
	if err := RecordActivityLog(ctx, db, actorUserID, "confirmed_return", "borrow", item.ID, map[string]any{"equipment_id": item.EquipmentID}); err != nil {
		return nil, err
	}
	return toBorrowRequestSummary(item), nil
}
