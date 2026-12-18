package main

import (
	"context"
	"log"
	"os"
	"strconv"
	"time"

	"github.com/joho/godotenv"
	"github.com/wrnxc/inventory-service/internal/db"
	"github.com/wrnxc/inventory-service/internal/handler"
)

func main() {
	// โหลดค่าจากไฟล์ .env
	if err := godotenv.Load(); err != nil && !os.IsNotExist(err) {
		log.Fatal("Unable to load .env file")
	}

	// อ่านค่าการตั้งค่าระบบ
	cfg, err := loadConfig(os.Getenv)
	if err != nil {
		log.Fatal(err)
	}

	// เชื่อมต่อฐานข้อมูล
	ctx, cancel := context.WithTimeout(
		context.Background(),
		90*time.Second,
	)

	dbConn, err := db.Open(ctx, db.Config{
		DSN:                    cfg.DSN,
		MaxOpenConns:           5,
		MaxIdleConns:           2,
		ConnMaxLifetime:        30 * time.Minute,
		DevelopmentSeeds:       cfg.Development,
		BootstrapAdminPassword: cfg.BootstrapPassword,
	})

	cancel()

	if err != nil {
		log.Fatalf("database startup: %v", err)
	}

	defer dbConn.Close()

	// กำหนดอายุ Session
	if hours := os.Getenv("SESSION_TTL_HOURS"); hours != "" {
		if parsedHours, err := strconv.Atoi(hours); err == nil && parsedHours > 0 {
			handler.ConfigureSessionTTL(
				time.Duration(parsedHours) * time.Hour,
			)
		}
	}

	// สร้าง Router
	router := handler.NewRouterWithOrigins(dbConn, cfg.AllowedOrigins)
	if err := router.SetTrustedProxies(nil); err != nil {
		log.Fatal(err)
	}

	log.Fatal(router.Run("0.0.0.0:" + cfg.Port))
}