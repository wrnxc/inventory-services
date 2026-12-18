package repo

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"strings"
	"time"

	"github.com/lib/pq"
)

type ManagedUser struct {
	ID        int       `json:"id"`
	Username  string    `json:"username"`
	Role      string    `json:"role"`
	IsActive  bool      `json:"is_active"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

var (
	ErrUserNotFound       = errors.New("user not found")
	ErrUsernameDuplicated = errors.New("username duplicated")
	ErrSelfRoleChange     = errors.New("cannot change own role")
	ErrSelfDisable        = errors.New("cannot disable own account")
	ErrLastSystemAdmin    = errors.New("cannot remove the last active system admin")
)

func mapUserError(err error) error {
	var pgErr *pq.Error
	if errors.As(err, &pgErr) && pgErr.Code == "23505" {
		return ErrUsernameDuplicated
	}
	return err
}

func ListManagedUsers(ctx context.Context, db *sql.DB) ([]ManagedUser, error) {
	rows, err := db.QueryContext(ctx, `
        SELECT id, username, role, is_active, created_at, updated_at
        FROM users ORDER BY id ASC
    `)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	users := make([]ManagedUser, 0)
	for rows.Next() {
		var u ManagedUser
		if err := rows.Scan(&u.ID, &u.Username, &u.Role, &u.IsActive, &u.CreatedAt, &u.UpdatedAt); err != nil {
			return nil, err
		}
		users = append(users, u)
	}
	return users, rows.Err()
}

func CreateManagedUser(ctx context.Context, db *sql.DB, actorID int, username, passwordHash, role string) (*ManagedUser, error) {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()

	// Serialize user-management mutations so the last-System-Admin invariant is reliable.
	if _, err = tx.ExecContext(ctx, `SELECT pg_advisory_xact_lock(781204)`); err != nil {
		return nil, err
	}
	var duplicate bool
	if err = tx.QueryRowContext(ctx, `SELECT EXISTS(SELECT 1 FROM users WHERE LOWER(username)=LOWER($1))`, username).Scan(&duplicate); err != nil {
		return nil, err
	}
	if duplicate {
		return nil, ErrUsernameDuplicated
	}
	var u ManagedUser
	err = tx.QueryRowContext(ctx, `
        INSERT INTO users (username, password_hash, is_active, role)
        VALUES ($1, $2, TRUE, $3)
        RETURNING id, username, role, is_active, created_at, updated_at
    `, username, passwordHash, role).Scan(&u.ID, &u.Username, &u.Role, &u.IsActive, &u.CreatedAt, &u.UpdatedAt)
	if err != nil {
		return nil, mapUserError(err)
	}
	if err = insertUserActivity(ctx, tx, actorID, "create", u.ID, map[string]any{"username": u.Username, "role": u.Role}); err != nil {
		return nil, err
	}
	if err = tx.Commit(); err != nil {
		return nil, err
	}
	return &u, nil
}

func UpdateManagedUser(ctx context.Context, db *sql.DB, actorID, targetID int, username, role string) (*ManagedUser, error) {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()
	if _, err = tx.ExecContext(ctx, `SELECT pg_advisory_xact_lock(781204)`); err != nil {
		return nil, err
	}

	var currentRole string
	var active bool
	err = tx.QueryRowContext(ctx, `SELECT role, is_active FROM users WHERE id=$1 FOR UPDATE`, targetID).Scan(&currentRole, &active)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrUserNotFound
	}
	if err != nil {
		return nil, err
	}
	if actorID == targetID && currentRole != role {
		return nil, ErrSelfRoleChange
	}
	var duplicate bool
	if err = tx.QueryRowContext(ctx, `SELECT EXISTS(SELECT 1 FROM users WHERE LOWER(username)=LOWER($1) AND id<>$2)`, username, targetID).Scan(&duplicate); err != nil {
		return nil, err
	}
	if duplicate {
		return nil, ErrUsernameDuplicated
	}
	if active && currentRole == "system_admin" && role != "system_admin" {
		var count int
		if err = tx.QueryRowContext(ctx, `SELECT COUNT(*) FROM users WHERE role='system_admin' AND is_active=TRUE`).Scan(&count); err != nil {
			return nil, err
		}
		if count <= 1 {
			return nil, ErrLastSystemAdmin
		}
	}
	var u ManagedUser
	err = tx.QueryRowContext(ctx, `
        UPDATE users SET username=$1, role=$2, updated_at=now()
        WHERE id=$3
        RETURNING id, username, role, is_active, created_at, updated_at
    `, username, role, targetID).Scan(&u.ID, &u.Username, &u.Role, &u.IsActive, &u.CreatedAt, &u.UpdatedAt)
	if err != nil {
		return nil, mapUserError(err)
	}
	if err = insertUserActivity(ctx, tx, actorID, "update", u.ID, map[string]any{"username": u.Username, "role": u.Role}); err != nil {
		return nil, err
	}
	if err = tx.Commit(); err != nil {
		return nil, err
	}
	return &u, nil
}

func SetManagedUserActive(ctx context.Context, db *sql.DB, actorID, targetID int, active bool) (*ManagedUser, error) {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()
	if _, err = tx.ExecContext(ctx, `SELECT pg_advisory_xact_lock(781204)`); err != nil {
		return nil, err
	}

	var role string
	var currentActive bool
	err = tx.QueryRowContext(ctx, `SELECT role, is_active FROM users WHERE id=$1 FOR UPDATE`, targetID).Scan(&role, &currentActive)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrUserNotFound
	}
	if err != nil {
		return nil, err
	}
	if actorID == targetID && !active {
		return nil, ErrSelfDisable
	}
	if !active && currentActive && role == "system_admin" {
		var count int
		if err = tx.QueryRowContext(ctx, `SELECT COUNT(*) FROM users WHERE role='system_admin' AND is_active=TRUE`).Scan(&count); err != nil {
			return nil, err
		}
		if count <= 1 {
			return nil, ErrLastSystemAdmin
		}
	}
	var u ManagedUser
	err = tx.QueryRowContext(ctx, `
        UPDATE users SET is_active=$1, updated_at=now()
        WHERE id=$2
        RETURNING id, username, role, is_active, created_at, updated_at
    `, active, targetID).Scan(&u.ID, &u.Username, &u.Role, &u.IsActive, &u.CreatedAt, &u.UpdatedAt)
	if err != nil {
		return nil, err
	}
	action := "update_status"
	if err = insertUserActivity(ctx, tx, actorID, action, u.ID, map[string]any{"username": u.Username, "is_active": u.IsActive}); err != nil {
		return nil, err
	}
	if !active {
		// Revoke all sessions immediately when an account is suspended.
		if _, err = tx.ExecContext(ctx, `DELETE FROM sessions WHERE user_id=$1`, targetID); err != nil {
			return nil, err
		}
	}
	if err = tx.Commit(); err != nil {
		return nil, err
	}
	return &u, nil
}

func ResetManagedUserPassword(ctx context.Context, db *sql.DB, actorID, targetID int, passwordHash string) error {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	var username string
	err = tx.QueryRowContext(ctx, `UPDATE users SET password_hash=$1, updated_at=now() WHERE id=$2 RETURNING username`, passwordHash, targetID).Scan(&username)
	if errors.Is(err, sql.ErrNoRows) {
		return ErrUserNotFound
	}
	if err != nil {
		return err
	}
	if err = insertUserActivity(ctx, tx, actorID, "reset_password", targetID, map[string]any{"username": username}); err != nil {
		return err
	}
	if _, err = tx.ExecContext(ctx, `DELETE FROM sessions WHERE user_id=$1`, targetID); err != nil {
		return err
	}
	return tx.Commit()
}

func insertUserActivity(ctx context.Context, tx *sql.Tx, actorID int, action string, targetID int, metadata map[string]any) error {
	payload, err := json.Marshal(metadata)
	if err != nil {
		return err
	}
	_, err = tx.ExecContext(ctx, `
        INSERT INTO activity_logs (user_id, action, resource_type, resource_id, metadata)
        VALUES ($1, $2, 'user', $3, $4)
    `, actorID, action, targetID, string(payload))
	return err
}

// Keep this helper available to callers that need normalized usernames.
func NormalizeUsername(value string) string { return strings.TrimSpace(value) }
