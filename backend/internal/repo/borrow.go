package repo

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"github.com/lib/pq"
	"strings"
	"time"

	"github.com/wrnxc/inventory-service/internal/timeutil"
)

type BorrowRequest struct {
	ID                int
	EquipmentID       int
	CreatedByUserID   int
	BorrowerName      string
	EmpID             sql.NullString
	Department        sql.NullString
	ITRequestNo       sql.NullString
	RequestDate       sql.NullTime
	ApprovedBy        sql.NullInt64
	BorrowType        string
	ReturnDate        sql.NullTime
	Reason            sql.NullString
	Remark            sql.NullString
	Status            string
	RequestedAt       time.Time
	ApprovedAt        sql.NullTime
	ReturnSubmittedAt sql.NullTime
	ReturnedAt        sql.NullTime
}

var (
	ErrBorrowRequestNotFound         = errors.New("borrow request not found")
	ErrBorrowRequestNotPending       = errors.New("borrow request not pending")
	ErrEquipmentAlreadyRequested     = errors.New("equipment already requested")
	ErrEquipmentNotAvailable         = errors.New("equipment not available")
	ErrBorrowRequestNotReturnable    = errors.New("borrow request not returnable")
	ErrBorrowRequestNotPendingReturn = errors.New("borrow request not pending return")
	ErrITRequestNoConflict           = errors.New("IT request number conflict")
)

func mapBorrowPostgresError(err error) error {
	pqErr, ok := err.(*pq.Error)
	if !ok {
		return err
	}
	switch pqErr.Code {
	case uniqueViolationCode:
		if pqErr.Constraint == "one_active_borrow_per_equipment" {
			return ErrEquipmentAlreadyRequested
		}
		if pqErr.Constraint == "borrow_records_it_request_no_key" {
			return ErrITRequestNoConflict
		}
	case foreignKeyViolationCode:
		if pqErr.Constraint == "borrow_records_equipment_id_fkey" || pqErr.Constraint == "borrow_records_created_by_user_id_fkey" {
			return ErrEquipmentNotFound
		}
	}
	return err
}
func GetBorrowRequestByID(ctx context.Context, db *sql.DB, id int) (*BorrowRequest, error) {
	var item BorrowRequest
	err := db.QueryRowContext(ctx, `
        SELECT
            id,
            equipment_id,
            created_by_user_id,
            borrower_name,
            emp_id,
            department,
            it_request_no,
            request_date,
            approved_by,
            borrow_type,
            return_date,
            reason,
            remark,
            status,
            requested_at,
            approved_at,
            return_submitted_at,
            returned_at
        FROM borrow_records
        WHERE id = $1
    `, id).Scan(
		&item.ID,
		&item.EquipmentID,
		&item.CreatedByUserID,
		&item.BorrowerName,
		&item.EmpID,
		&item.Department,
		&item.ITRequestNo,
		&item.RequestDate,
		&item.ApprovedBy,
		&item.BorrowType,
		&item.ReturnDate,
		&item.Reason,
		&item.Remark,
		&item.Status,
		&item.RequestedAt,
		&item.ApprovedAt,
		&item.ReturnSubmittedAt,
		&item.ReturnedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrBorrowRequestNotFound
		}
		return nil, err
	}
	// Derived overdue status: temporary borrow that is approved and past return_date
	if item.BorrowType == "เบิกชั่วคราว" && item.Status == "อนุมัติ" && item.ReturnDate.Valid {
		if timeutil.IsPastDate(item.ReturnDate.Time, time.Now()) {
			item.Status = "เกินกำหนดคืน"
		}
	}
	return &item, nil
}
func ListBorrowRequests(ctx context.Context, db *sql.DB, status string, equipmentID *int, borrowerName string) ([]BorrowRequest, error) {
	query := `
        SELECT
            id,
            equipment_id,
            created_by_user_id,
            borrower_name,
            emp_id,
            department,
            it_request_no,
            request_date,
            approved_by,
            borrow_type,
            return_date,
            reason,
            remark,
            status,
            requested_at,
            approved_at,
            return_submitted_at,
            returned_at
        FROM borrow_records
    `
	args := make([]any, 0, 3)
	conditions := make([]string, 0, 3)
	if strings.TrimSpace(status) != "" {
		s := strings.TrimSpace(status)
		// support derived 'เกินกำหนดคืน' status: either stored as such OR computed from temporary approved past return_date
		if s == "เกินกำหนดคืน" {
			conditions = append(conditions, "(status = 'เกินกำหนดคืน' OR (borrow_type = 'เบิกชั่วคราว' AND status = 'อนุมัติ' AND return_date < (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Bangkok')::date))")
		} else {
			conditions = append(conditions, "status = $"+fmt.Sprintf("%d", len(args)+1))
			args = append(args, s)
		}
	}
	if equipmentID != nil && *equipmentID > 0 {
		conditions = append(conditions, "equipment_id = $"+fmt.Sprintf("%d", len(args)+1))
		args = append(args, *equipmentID)
	}
	if strings.TrimSpace(borrowerName) != "" {
		conditions = append(conditions, "borrower_name ILIKE $"+fmt.Sprintf("%d", len(args)+1))
		args = append(args, "%"+strings.TrimSpace(borrowerName)+"%")
	}
	if len(conditions) > 0 {
		query += " WHERE " + strings.Join(conditions, " AND ")
	}
	query += " ORDER BY requested_at DESC, id DESC"
	// debug: log query and args when troubleshooting overdue detection
	// fmt.Printf("ListBorrowRequests QUERY: %s ARGS: %#v\n", query, args)
	rows, err := db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	items := make([]BorrowRequest, 0)
	for rows.Next() {
		var item BorrowRequest
		if err := rows.Scan(
			&item.ID,
			&item.EquipmentID,
			&item.CreatedByUserID,
			&item.BorrowerName,
			&item.EmpID,
			&item.Department,
			&item.ITRequestNo,
			&item.RequestDate,
			&item.ApprovedBy,
			&item.BorrowType,
			&item.ReturnDate,
			&item.Reason,
			&item.Remark,
			&item.Status,
			&item.RequestedAt,
			&item.ApprovedAt,
			&item.ReturnSubmittedAt,
			&item.ReturnedAt,
		); err != nil {
			return nil, err
		}
		// apply derived overdue status when reading rows
		if item.BorrowType == "เบิกชั่วคราว" && item.Status == "อนุมัติ" && item.ReturnDate.Valid {
			if timeutil.IsPastDate(item.ReturnDate.Time, time.Now()) {
				item.Status = "เกินกำหนดคืน"
			}
		}
		items = append(items, item)
	}
	// debug: report number of rows returned
	// fmt.Printf("ListBorrowRequests returned %d rows\n", len(items))
	return items, rows.Err()
}

// GetNextBorrowRequestNo returns a preview only.
// It does not reserve or insert the number.
func GetNextBorrowRequestNo(ctx context.Context, db *sql.DB) (string, error) {
	location, err := time.LoadLocation("Asia/Bangkok")
	if err != nil {
		return "", fmt.Errorf("load Asia/Bangkok timezone: %w", err)
	}

	nowBangkok := time.Now().In(location)
	buddhistYear := nowBangkok.Year() + 543
	prefix := fmt.Sprintf("%02d%02d", buddhistYear%100, int(nowBangkok.Month()))

	var lastSequence int
	err = db.QueryRowContext(ctx, `
		SELECT COALESCE(
			MAX(
				CASE
					WHEN it_request_no ~ ('^' || $1 || '[0-9]{4}$')
					THEN RIGHT(it_request_no, 4)::INTEGER
					ELSE NULL
				END
			),
			0
		)
		FROM borrow_records
		WHERE it_request_no LIKE $1 || '%'
	`, prefix).Scan(&lastSequence)
	if err != nil {
		return "", err
	}

	nextSequence := lastSequence + 1
	if nextSequence > 9999 {
		return "", fmt.Errorf("IT request running number exceeded 9999 for prefix %s", prefix)
	}

	return fmt.Sprintf("%s%04d", prefix, nextSequence), nil
}

func InsertBorrowRequest(
	ctx context.Context,
	db *sql.DB,
	equipmentID, createdByUserID int,
	borrowerName, empID, department, borrowType, returnDate, reason string,
) (*BorrowRequest, error) {
	location, err := time.LoadLocation("Asia/Bangkok")
	if err != nil {
		return nil, fmt.Errorf("load Asia/Bangkok timezone: %w", err)
	}
	now := time.Now().In(location)
	requestDate := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, location)

	var returnDateValue interface{}
	if strings.TrimSpace(returnDate) != "" {
		parsed, err := time.ParseInLocation("2006-01-02", strings.TrimSpace(returnDate), location)
		if err != nil {
			return nil, fmt.Errorf("parse return date: %w", err)
		}
		returnDateValue = parsed
	}

	buddhistYear := now.Year() + 543
	prefix := fmt.Sprintf("%02d%02d", buddhistYear%100, int(now.Month()))

	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()

	// Serialize running-number generation for this Buddhist year/month.
	lockKey := buddhistYear*100 + int(now.Month())
	if _, err := tx.ExecContext(ctx, `SELECT pg_advisory_xact_lock($1)`, lockKey); err != nil {
		return nil, err
	}

	var lastSequence int
	if err := tx.QueryRowContext(ctx, `
        SELECT COALESCE(MAX(RIGHT(it_request_no, 4)::INTEGER), 0)
        FROM borrow_records
        WHERE it_request_no ~ ('^' || $1 || '[0-9]{4}$')
    `, prefix).Scan(&lastSequence); err != nil {
		return nil, err
	}

	nextSequence := lastSequence + 1
	if nextSequence > 9999 {
		return nil, fmt.Errorf("IT request running number exceeded 9999 for prefix %s", prefix)
	}
	itRequestNo := fmt.Sprintf("%s%04d", prefix, nextSequence)

	item := BorrowRequest{}
	err = tx.QueryRowContext(ctx, `
        INSERT INTO borrow_records (
            equipment_id, created_by_user_id, borrower_name,
            emp_id, department, it_request_no, request_date,
            borrow_type, return_date, reason, status
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'รออนุมัติ')
        RETURNING id, equipment_id, created_by_user_id, borrower_name,
            emp_id, department, it_request_no, request_date, approved_by,
            borrow_type, return_date, reason, remark, status,
            requested_at, approved_at, return_submitted_at, returned_at
    `, equipmentID, createdByUserID, strings.TrimSpace(borrowerName), strings.TrimSpace(empID),
		strings.TrimSpace(department), itRequestNo, requestDate, borrowType,
		returnDateValue, strings.TrimSpace(reason)).Scan(
		&item.ID, &item.EquipmentID, &item.CreatedByUserID, &item.BorrowerName,
		&item.EmpID, &item.Department, &item.ITRequestNo, &item.RequestDate,
		&item.ApprovedBy, &item.BorrowType, &item.ReturnDate, &item.Reason,
		&item.Remark, &item.Status, &item.RequestedAt, &item.ApprovedAt,
		&item.ReturnSubmittedAt, &item.ReturnedAt,
	)
	if err != nil {
		return nil, mapBorrowPostgresError(err)
	}
	if err := tx.Commit(); err != nil {
		return nil, err
	}
	return &item, nil
}

func ApproveBorrowRequest(ctx context.Context, db *sql.DB, id int, approverID int) (*BorrowRequest, error) {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer func() {
		if err != nil {
			tx.Rollback()
		}
	}()
	defer tx.Rollback()
	var equipmentStatus string
	if err = tx.QueryRowContext(ctx, `SELECT e.status FROM equipment e JOIN borrow_records b ON b.equipment_id=e.id WHERE b.id=$1 FOR UPDATE OF e`, id).Scan(&equipmentStatus); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrBorrowRequestNotFound
		}
		return nil, err
	}
	var borrowStatus string
	if err = tx.QueryRowContext(ctx, `SELECT status FROM borrow_records WHERE id=$1`, id).Scan(&borrowStatus); err != nil {
		return nil, err
	}
	if borrowStatus != "รออนุมัติ" {
		return nil, ErrBorrowRequestNotPending
	}
	if equipmentStatus != "ในคลัง" {
		return nil, ErrEquipmentNotAvailable
	}
	// Update borrow_records only when status is pending ('รออนุมัติ')
	var item BorrowRequest
	err = tx.QueryRowContext(ctx, `
        UPDATE borrow_records
        SET status = 'อนุมัติ', approved_by = $2, approved_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND status = 'รออนุมัติ'
        RETURNING id, equipment_id, created_by_user_id, borrower_name, emp_id, department, it_request_no, request_date, approved_by, borrow_type, return_date, reason, remark, status, requested_at, approved_at, return_submitted_at, returned_at
    `, id, approverID).Scan(
		&item.ID,
		&item.EquipmentID,
		&item.CreatedByUserID,
		&item.BorrowerName,
		&item.EmpID,
		&item.Department,
		&item.ITRequestNo,
		&item.RequestDate,
		&item.ApprovedBy,
		&item.BorrowType,
		&item.ReturnDate,
		&item.Reason,
		&item.Remark,
		&item.Status,
		&item.RequestedAt,
		&item.ApprovedAt,
		&item.ReturnSubmittedAt,
		&item.ReturnedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			// determine whether not found or not pending
			var curStatus string
			if err2 := tx.QueryRowContext(ctx, `SELECT status FROM borrow_records WHERE id = $1`, id).Scan(&curStatus); err2 != nil {
				if errors.Is(err2, sql.ErrNoRows) {
					tx.Rollback()
					return nil, ErrBorrowRequestNotFound
				}
				tx.Rollback()
				return nil, err2
			}
			tx.Rollback()
			return nil, ErrBorrowRequestNotPending
		}
		tx.Rollback()
		return nil, err
	}
	// update equipment status to 'กำลังใช้งาน'
	if _, err := tx.ExecContext(ctx, `UPDATE equipment SET status = 'กำลังใช้งาน' WHERE id = $1`, item.EquipmentID); err != nil {
		tx.Rollback()
		return nil, err
	}
	if err := tx.Commit(); err != nil {
		return nil, err
	}
	return &item, nil
}
func RejectBorrowRequest(ctx context.Context, db *sql.DB, id int, approverID int) (*BorrowRequest, error) {
	// reject does not change equipment status
	var item BorrowRequest
	err := db.QueryRowContext(ctx, `
        UPDATE borrow_records
        SET status = 'ไม่อนุมัติ', approved_by = $2, approved_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND status = 'รออนุมัติ'
        RETURNING id, equipment_id, created_by_user_id, borrower_name, emp_id, department, it_request_no, request_date, approved_by, borrow_type, return_date, reason, remark, status, requested_at, approved_at, return_submitted_at, returned_at
    `, id, approverID).Scan(
		&item.ID,
		&item.EquipmentID,
		&item.CreatedByUserID,
		&item.BorrowerName,
		&item.EmpID,
		&item.Department,
		&item.ITRequestNo,
		&item.RequestDate,
		&item.ApprovedBy,
		&item.BorrowType,
		&item.ReturnDate,
		&item.Reason,
		&item.Remark,
		&item.Status,
		&item.RequestedAt,
		&item.ApprovedAt,
		&item.ReturnSubmittedAt,
		&item.ReturnedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			var curStatus string
			if err2 := db.QueryRowContext(ctx, `SELECT status FROM borrow_records WHERE id = $1`, id).Scan(&curStatus); err2 != nil {
				if errors.Is(err2, sql.ErrNoRows) {
					return nil, ErrBorrowRequestNotFound
				}
				return nil, err2
			}
			return nil, ErrBorrowRequestNotPending
		}
		return nil, err
	}
	return &item, nil
}
func RequestReturnBorrow(ctx context.Context, db *sql.DB, id int) (*BorrowRequest, error) {
	var item BorrowRequest
	err := db.QueryRowContext(ctx, `
        UPDATE borrow_records
        SET status = 'รอตรวจรับคืน', return_submitted_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND status IN ('อนุมัติ', 'เกินกำหนดคืน')
        RETURNING id, equipment_id, created_by_user_id, borrower_name, emp_id, department, it_request_no, request_date, approved_by, borrow_type, return_date, reason, remark, status, requested_at, approved_at, return_submitted_at, returned_at
    `, id).Scan(
		&item.ID,
		&item.EquipmentID,
		&item.CreatedByUserID,
		&item.BorrowerName,
		&item.EmpID,
		&item.Department,
		&item.ITRequestNo,
		&item.RequestDate,
		&item.ApprovedBy,
		&item.BorrowType,
		&item.ReturnDate,
		&item.Reason,
		&item.Remark,
		&item.Status,
		&item.RequestedAt,
		&item.ApprovedAt,
		&item.ReturnSubmittedAt,
		&item.ReturnedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			var curStatus string
			if err2 := db.QueryRowContext(ctx, `SELECT status FROM borrow_records WHERE id = $1`, id).Scan(&curStatus); err2 != nil {
				if errors.Is(err2, sql.ErrNoRows) {
					return nil, ErrBorrowRequestNotFound
				}
				return nil, err2
			}
			return nil, ErrBorrowRequestNotReturnable
		}
		return nil, err
	}
	return &item, nil
}
func ConfirmReturnBorrowRequest(ctx context.Context, db *sql.DB, id int, approverID int) (*BorrowRequest, error) {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer func() {
		if err != nil {
			tx.Rollback()
		}
	}()
	defer tx.Rollback()
	var equipmentStatus string
	if err = tx.QueryRowContext(ctx, `SELECT e.status FROM equipment e JOIN borrow_records b ON b.equipment_id=e.id WHERE b.id=$1 FOR UPDATE OF e`, id).Scan(&equipmentStatus); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrBorrowRequestNotFound
		}
		return nil, err
	}
	var item BorrowRequest
	err = tx.QueryRowContext(ctx, `
        UPDATE borrow_records
        SET status = 'คืนแล้ว', returned_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND status = 'รอตรวจรับคืน'
        RETURNING id, equipment_id, created_by_user_id, borrower_name, emp_id, department, it_request_no, request_date, approved_by, borrow_type, return_date, reason, remark, status, requested_at, approved_at, return_submitted_at, returned_at
    `, id).Scan(
		&item.ID,
		&item.EquipmentID,
		&item.CreatedByUserID,
		&item.BorrowerName,
		&item.EmpID,
		&item.Department,
		&item.ITRequestNo,
		&item.RequestDate,
		&item.ApprovedBy,
		&item.BorrowType,
		&item.ReturnDate,
		&item.Reason,
		&item.Remark,
		&item.Status,
		&item.RequestedAt,
		&item.ApprovedAt,
		&item.ReturnSubmittedAt,
		&item.ReturnedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			var curStatus string
			if err2 := tx.QueryRowContext(ctx, `SELECT status FROM borrow_records WHERE id = $1`, id).Scan(&curStatus); err2 != nil {
				if errors.Is(err2, sql.ErrNoRows) {
					tx.Rollback()
					return nil, ErrBorrowRequestNotFound
				}
				tx.Rollback()
				return nil, err2
			}
			tx.Rollback()
			return nil, ErrBorrowRequestNotPendingReturn
		}
		tx.Rollback()
		return nil, err
	}
	// set equipment back to 'ในคลัง'
	if _, err := tx.ExecContext(ctx, `UPDATE equipment SET status = 'ในคลัง' WHERE id = $1 AND status NOT IN ('เสียหาย','เลิกใช้งาน')`, item.EquipmentID); err != nil {
		tx.Rollback()
		return nil, err
	}
	if err := tx.Commit(); err != nil {
		return nil, err
	}
	return &item, nil
}
