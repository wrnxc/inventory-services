package db

import (
	"context"
	"database/sql"
	"fmt"
	"time"

	"github.com/lib/pq"
)

// Config captures the database settings used by the migration layer.
type Config struct {
	DSN                    string
	MaxOpenConns           int
	MaxIdleConns           int
	ConnMaxLifetime        time.Duration
	DevelopmentSeeds       bool
	BootstrapAdminPassword string
}

// Open opens a PostgreSQL connection and applies the schema migration.
func Open(ctx context.Context, cfg Config) (*sql.DB, error) {
	connector, err := pq.NewConnector(cfg.DSN)
	if err != nil {
		return nil, fmt.Errorf("open postgres database: invalid connection configuration")
	}
	db := sql.OpenDB(sessionConnector{Connector: connector})

	if cfg.MaxOpenConns > 0 {
		db.SetMaxOpenConns(cfg.MaxOpenConns)
	}
	if cfg.MaxIdleConns > 0 {
		db.SetMaxIdleConns(cfg.MaxIdleConns)
	}
	if cfg.ConnMaxLifetime > 0 {
		db.SetConnMaxLifetime(cfg.ConnMaxLifetime)
	}

	if err := db.PingContext(ctx); err != nil {
		db.Close()
		return nil, fmt.Errorf("ping postgres database failed; check host, port, credentials, TLS and network")
	}

	seed := SeedUsers
	if !cfg.DevelopmentSeeds {
		seed = func(ctx context.Context, db *sql.DB) error {
			return SeedCloudAdmin(ctx, db, cfg.BootstrapAdminPassword)
		}
	}
	if err := migrate(ctx, db, seed); err != nil {
		db.Close()
		return nil, err
	}

	return db, nil
}

// Migrate applies backward-compatible schema changes and seed data.
// IMPORTANT: the development database contains existing data.
// Do not DROP/TRUNCATE/recreate users or overwrite existing user identity/auth data.
func Migrate(ctx context.Context, db *sql.DB) error {
	return migrate(ctx, db, SeedUsers)
}

// migrate keeps the original schema and takes an explicit user-seeding policy.
func migrate(ctx context.Context, db *sql.DB, seed func(context.Context, *sql.DB) error) error {
	statements := []string{
		`CREATE TABLE IF NOT EXISTS users (
			id SERIAL PRIMARY KEY,
			username TEXT NOT NULL UNIQUE CHECK (length(trim(username)) > 0),
			password_hash TEXT NOT NULL DEFAULT '',
			is_active BOOLEAN NOT NULL DEFAULT TRUE,
			role TEXT NOT NULL CHECK (role IN ('system_admin', 'admin', 'user')),
			created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
			updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
		)`,

		// Existing databases already contain users. Add missing columns only;
		// PostgreSQL fills existing rows with the migration-time default.
		`ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE`,
		`ALTER TABLE users ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`,
		`ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`,

		`CREATE TABLE IF NOT EXISTS equipment_types (
			id SERIAL PRIMARY KEY,
			name TEXT NOT NULL UNIQUE CHECK (length(trim(name)) > 0),
			min_quantity INTEGER NOT NULL DEFAULT 0 CHECK (min_quantity >= 0)
		)`,

		`CREATE TABLE IF NOT EXISTS equipment (
			id SERIAL PRIMARY KEY,
			type_id INTEGER NOT NULL REFERENCES equipment_types(id),
			product_name VARCHAR(255) NOT NULL CHECK (length(trim(product_name)) > 0),
			asset_name VARCHAR(255) UNIQUE NOT NULL CHECK (length(trim(asset_name)) > 0),
			asset_tag VARCHAR(255),
			asset_serial_no VARCHAR(100) UNIQUE,
			bar_code VARCHAR(255),
			vendor_name VARCHAR(255),
			location VARCHAR(255),
			assigned_to_department VARCHAR(255),
			site VARCHAR(255),
			asset_no VARCHAR(255),
			budget VARCHAR(10),
			remark TEXT,
			username VARCHAR(255),
			req_no TEXT,
			status VARCHAR(20) NOT NULL DEFAULT 'ในคลัง'
				CHECK (status IN ('กำลังใช้งาน', 'ในคลัง', 'เสียหาย', 'เลิกใช้งาน')),
			created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
			updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
		)`,

		`ALTER TABLE equipment ADD COLUMN IF NOT EXISTS product_name VARCHAR(255)`,

		`ALTER TABLE equipment
			ALTER COLUMN product_name SET NOT NULL`,

		`DO $$
		BEGIN
			IF NOT EXISTS (
				SELECT 1
				FROM pg_constraint
				WHERE conname = 'equipment_product_name_not_blank'
				  AND conrelid = 'equipment'::regclass
			) THEN
				ALTER TABLE equipment
				ADD CONSTRAINT equipment_product_name_not_blank
				CHECK (length(trim(product_name)) > 0);
			END IF;
		END
		$$`,

		`CREATE TABLE IF NOT EXISTS borrow_records (
			id SERIAL PRIMARY KEY,
			equipment_id INTEGER NOT NULL REFERENCES equipment(id),
			created_by_user_id INTEGER NOT NULL REFERENCES users(id),
			borrower_name VARCHAR(255) NOT NULL CHECK (length(trim(borrower_name)) > 0),
			emp_id VARCHAR(100),
			department VARCHAR(255),
			it_request_no VARCHAR(255),
			request_date DATE,
			approved_by INTEGER REFERENCES users(id),
			borrow_type VARCHAR(20) NOT NULL
				CHECK (borrow_type IN ('เบิกถาวร', 'เบิกชั่วคราว')),
			return_date DATE,
			reason TEXT,
			remark VARCHAR(255),
			status VARCHAR(30) NOT NULL DEFAULT 'รออนุมัติ'
				CHECK (status IN (
					'รออนุมัติ',
					'อนุมัติ',
					'ไม่อนุมัติ',
					'รอตรวจรับคืน',
					'คืนแล้ว',
					'เกินกำหนดคืน'
				)),
			requested_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
			approved_at TIMESTAMPTZ,
			returned_at TIMESTAMPTZ,
			CONSTRAINT chk_return_date_matches_type CHECK (
				(borrow_type = 'เบิกชั่วคราว' AND return_date IS NOT NULL)
				OR
				(borrow_type = 'เบิกถาวร' AND return_date IS NULL)
			)
		)`,

		`ALTER TABLE borrow_records ADD COLUMN IF NOT EXISTS emp_id VARCHAR(100)`,
		`ALTER TABLE borrow_records ADD COLUMN IF NOT EXISTS department VARCHAR(255)`,
		`ALTER TABLE borrow_records ADD COLUMN IF NOT EXISTS it_request_no VARCHAR(255)`,
		`ALTER TABLE borrow_records ADD COLUMN IF NOT EXISTS request_date DATE`,

		// ผู้ใช้กด "คืนอุปกรณ์" (สถานะ -> รอตรวจรับคืน) แยกจาก returned_at
		// ซึ่งหมายถึงตอนแอดมินกดยืนยันรับคืนแล้ว (สถานะ -> คืนแล้ว)
		`ALTER TABLE borrow_records ADD COLUMN IF NOT EXISTS return_submitted_at TIMESTAMPTZ`,

		`CREATE UNIQUE INDEX IF NOT EXISTS borrow_records_it_request_no_key
			ON borrow_records (it_request_no)
			WHERE it_request_no IS NOT NULL
			  AND BTRIM(it_request_no) <> ''`,

		`CREATE UNIQUE INDEX IF NOT EXISTS one_active_borrow_per_equipment
			ON borrow_records (equipment_id)
			WHERE status IN (
				'รออนุมัติ',
				'อนุมัติ',
				'รอตรวจรับคืน',
				'เกินกำหนดคืน'
			)`,

		`CREATE TABLE IF NOT EXISTS repair_records (
			id SERIAL PRIMARY KEY,
			equipment_id INTEGER NOT NULL REFERENCES equipment(id),
			reporter_id INTEGER NOT NULL REFERENCES users(id),
			issue TEXT NOT NULL,
			remark TEXT,
			status VARCHAR(20) NOT NULL DEFAULT 'ส่งซ่อม'
				CHECK (status IN ('ส่งซ่อม', 'กำลังซ่อม', 'ซ่อมเสร็จ', 'ซ่อมไม่ได้')),
			created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
			updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
		)`,

		`DO $$ BEGIN
        ALTER TABLE repair_records DROP CONSTRAINT IF EXISTS repair_records_status_check;
        ALTER TABLE repair_records ALTER COLUMN status TYPE VARCHAR(40);
        ALTER TABLE repair_records ADD CONSTRAINT repair_records_status_check CHECK (status IN ('ส่งซ่อม', 'กำลังซ่อม', 'รอส่งคืน', 'รอพิจารณาเลิกใช้งาน', 'ส่งคืนแล้ว','ซ่อมไม่ได้','ซ่อมเสร็จ'));
        ALTER TABLE repair_records ADD COLUMN IF NOT EXISTS warranty_status TEXT;
        ALTER TABLE repair_records ADD COLUMN IF NOT EXISTS repair_type TEXT;
        ALTER TABLE repair_records ADD COLUMN IF NOT EXISTS repair_provider TEXT;
        ALTER TABLE repair_records ADD COLUMN IF NOT EXISTS repair_note TEXT;
        ALTER TABLE repair_records ADD COLUMN IF NOT EXISTS borrow_record_id INTEGER REFERENCES borrow_records(id);
        ALTER TABLE repair_records ADD COLUMN IF NOT EXISTS inspected_at TIMESTAMPTZ;
        ALTER TABLE repair_records ADD COLUMN IF NOT EXISTS repaired_at TIMESTAMPTZ;
        ALTER TABLE repair_records ADD COLUMN IF NOT EXISTS returned_at TIMESTAMPTZ;
        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='repair_warranty_type_check' AND conrelid='repair_records'::regclass) THEN
          ALTER TABLE repair_records ADD CONSTRAINT repair_warranty_type_check CHECK ((warranty_status IS NULL AND repair_type IS NULL) OR (warranty_status IS NOT NULL AND repair_type IS NOT NULL AND ((warranty_status='อยู่ในประกัน' AND repair_type='ภายนอก') OR (warranty_status='หมดประกัน' AND repair_type='ภายใน'))));
        END IF;
        IF EXISTS (SELECT 1 FROM repair_records WHERE status IN ('ส่งซ่อม','กำลังซ่อม','รอส่งคืน','รอพิจารณาเลิกใช้งาน') GROUP BY equipment_id HAVING COUNT(*)>1) THEN RAISE EXCEPTION 'Duplicate active repair records: resolve manually before migration'; END IF;
        CREATE UNIQUE INDEX IF NOT EXISTS one_active_repair_per_equipment ON repair_records(equipment_id) WHERE status IN ('ส่งซ่อม', 'กำลังซ่อม', 'รอส่งคืน', 'รอพิจารณาเลิกใช้งาน');
        END $$`,
		`CREATE TABLE IF NOT EXISTS activity_logs (
			id SERIAL PRIMARY KEY,
			user_id INTEGER NOT NULL REFERENCES users(id),
			action TEXT NOT NULL,
			resource_type TEXT NOT NULL,
			resource_id INTEGER NOT NULL,
			metadata JSONB,
			created_at TIMESTAMPTZ NOT NULL DEFAULT now()
		)`,

		`CREATE TABLE IF NOT EXISTS import_history (
			id SERIAL PRIMARY KEY,
			file_name VARCHAR(255) NOT NULL,
			total INTEGER NOT NULL DEFAULT 0 CHECK (total >= 0),
			success INTEGER NOT NULL DEFAULT 0 CHECK (success >= 0),
			failed INTEGER NOT NULL DEFAULT 0 CHECK (failed >= 0),
			imported_by INTEGER NOT NULL REFERENCES users(id),
			imported_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
		)`,

		`ALTER TABLE import_history
			ADD COLUMN IF NOT EXISTS duplicate INTEGER NOT NULL DEFAULT 0`,

		`CREATE TABLE IF NOT EXISTS sessions (
			token TEXT PRIMARY KEY,
			user_id INTEGER NOT NULL REFERENCES users(id),
			expires_at TIMESTAMPTZ NOT NULL,
			created_at TIMESTAMPTZ NOT NULL DEFAULT now()
		)`,
	}

	// Apply the existing schema atomically and serialize concurrent server starts.
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return fmt.Errorf("begin schema migration: %w", err)
	}
	defer tx.Rollback()
	if _, err := tx.ExecContext(ctx, "SET LOCAL statement_timeout = '5000ms'"); err != nil {
		return fmt.Errorf("configure migration timeout: %w", err)
	}
	if _, err := tx.ExecContext(ctx, "SELECT pg_advisory_xact_lock(781205)"); err != nil {
		return fmt.Errorf("lock schema migration: %w", err)
	}
	for _, statement := range statements {
		if _, err := tx.ExecContext(ctx, statement); err != nil {
			return fmt.Errorf("execute migration statement: %w", err)
		}
	}
	if err := tx.Commit(); err != nil {
		return fmt.Errorf("commit schema migration: %w", err)
	}

	if err := SeedEquipmentTypes(ctx, db); err != nil {
		return err
	}
	if err := seed(ctx, db); err != nil {
		return err
	}

	return nil
}
