package db

import (
	"context"
	"database/sql"
	"fmt"

	"golang.org/x/crypto/bcrypt"
)

const cloudAdminUsername = "systemadmin"

// SeedCloudAdmin creates only the first System Admin. Unlike SeedUsers, it
// never uses the development passwords or overwrites an existing account.
func SeedCloudAdmin(ctx context.Context, db *sql.DB, password string) error {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return fmt.Errorf("begin administrator bootstrap: %w", err)
	}
	defer tx.Rollback()

	// Serialize bootstrapping if two server instances start together.
	if _, err := tx.ExecContext(ctx, "LOCK TABLE users IN SHARE ROW EXCLUSIVE MODE"); err != nil {
		return fmt.Errorf("lock users for bootstrap: %w", err)
	}
	var exists bool
	if err := tx.QueryRowContext(ctx, "SELECT EXISTS (SELECT 1 FROM users WHERE role = 'system_admin' AND is_active = TRUE)").Scan(&exists); err != nil {
		return fmt.Errorf("check existing System Admin: %w", err)
	}
	if exists {
		return tx.Commit()
	}

	if len(password) < 12 || len(password) > 72 {
		return fmt.Errorf("no active System Admin: set BOOTSTRAP_ADMIN_PASSWORD (12–72 bytes)")
	}
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return fmt.Errorf("hash bootstrap password: %w", err)
	}
	r, err := tx.ExecContext(ctx, `
		INSERT INTO users (username, password_hash, is_active, role)
		VALUES ($1, $2, TRUE, 'system_admin')
		ON CONFLICT (username) DO NOTHING
	`, cloudAdminUsername, string(hash))
	if err != nil {
		return fmt.Errorf("create initial System Admin: %w", err)
	}
	n, err := r.RowsAffected()
	if err != nil {
		return fmt.Errorf("check administrator bootstrap: %w", err)
	}
	if n != 1 {
		return fmt.Errorf("systemadmin username already exists without an active System Admin; resolve manually without deleting accounts")
	}
	return tx.Commit()
}
