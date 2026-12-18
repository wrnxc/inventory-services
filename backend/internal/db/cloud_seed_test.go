package db

import (
	"context"
	"database/sql"
	"testing"

	"github.com/wrnxc/inventory-service/internal/testutil"
	"golang.org/x/crypto/bcrypt"
)

func TestCloudBootstrapDoesNotCreateDevelopmentAccounts(t *testing.T) {
	ctx := context.Background()
	conn := testutil.NewPostgres(t)
	if err := migrate(ctx, conn, func(ctx context.Context, db *sql.DB) error {
		return SeedCloudAdmin(ctx, db, "")
	}); err == nil {
		t.Fatal("expected fresh cloud database to require a bootstrap password")
	}
	var count int
	if err := conn.QueryRowContext(ctx, "SELECT COUNT(*) FROM users").Scan(&count); err != nil || count != 0 {
		t.Fatalf("expected zero users after missing password: count=%d err=%v", count, err)
	}
	const password = "test-only-long-password"
	if err := SeedCloudAdmin(ctx, conn, password); err != nil {
		t.Fatal(err)
	}
	var hash, role string
	var active bool
	if err := conn.QueryRowContext(ctx, "SELECT password_hash, role, is_active FROM users WHERE username='systemadmin'").Scan(&hash, &role, &active); err != nil {
		t.Fatal(err)
	}
	if role != "system_admin" || !active || bcrypt.CompareHashAndPassword([]byte(hash), []byte(password)) != nil {
		t.Fatal("bootstrap did not create an active System Admin with the chosen password")
	}
	if err := migrate(ctx, conn, func(ctx context.Context, db *sql.DB) error {
		return SeedCloudAdmin(ctx, db, "different-password-not-applied")
	}); err != nil {
		t.Fatal(err)
	}
	var after string
	if err := conn.QueryRowContext(ctx, "SELECT password_hash FROM users WHERE username='systemadmin'").Scan(&after); err != nil || after != hash {
		t.Fatal("restart changed the existing password")
	}
	if err := conn.QueryRowContext(ctx, "SELECT COUNT(*) FROM users").Scan(&count); err != nil || count != 1 {
		t.Fatalf("expected exactly one account after restart: count=%d err=%v", count, err)
	}
}
