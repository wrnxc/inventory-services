package repo

import (
	"context"
	"testing"

	"github.com/wrnxc/inventory-service/internal/testutil"
)

func TestPreviewRepairTicketIDDoesNotAllocate(t *testing.T) {
	ctx := context.Background()
	db := testutil.NewPostgres(t)

	exec := func(query string) {
		t.Helper()
		if _, err := db.ExecContext(ctx, query); err != nil {
			t.Fatal(err)
		}
	}
	preview := func(want int64) {
		t.Helper()
		got, err := GetNextRepairTicketID(ctx, db)
		if err != nil || got != want {
			t.Fatalf("preview ID = %d, want %d, err=%v", got, want, err)
		}
	}
	exec(`CREATE TABLE repair_records (id SERIAL PRIMARY KEY)`)
	preview(1)
	preview(1) // opening and cancelling does not consume an ID

	var inserted int64
	if err := db.QueryRowContext(ctx, `INSERT INTO repair_records DEFAULT VALUES RETURNING id`).Scan(&inserted); err != nil || inserted != 1 {
		t.Fatalf("insert ID = %d, err=%v", inserted, err)
	}
	preview(2)

	exec(`DELETE FROM repair_records`)
	preview(2) // deletion must not reuse an existing sequence value
	exec(`TRUNCATE repair_records RESTART IDENTITY`)
	preview(1)
	exec(`ALTER SEQUENCE repair_records_id_seq RESTART WITH 42`)
	preview(42)
}
