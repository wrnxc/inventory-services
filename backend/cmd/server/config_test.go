package main

import (
	"net/url"
	"strings"
	"testing"
)

func TestLoadConfigCloud(t *testing.T) {
	values := map[string]string{
		"DATABASE_URL": "postgresql://postgres.project:fake-password@pooler.example.test:5432/postgres",
		"PORT": "10000",
		"CORS_ALLOWED_ORIGINS": "https://inventory.example.test,http://localhost:3000",
	}
	cfg, err := loadConfig(func(k string) string { return values[k] })
	if err != nil {
		t.Fatal(err)
	}
	u, err := url.Parse(cfg.DSN)
	if err != nil || u.Query().Get("sslmode") != "require" || cfg.Development || cfg.Port != "10000" || len(cfg.AllowedOrigins) != 2 {
		t.Fatal("unexpected cloud config")
	}
}

func TestLoadConfigRejectsUnsafeSettings(t *testing.T) {
	for name, values := range map[string]map[string]string{
		"missing URI": {},
		"remote development seeds": {"DATABASE_URL":"postgresql://user:pw@pooler.example.test/postgres", "APP_ENV":"development"},
		"cloud without SSL": {"DATABASE_URL":"postgresql://user:pw@pooler.example.test/postgres?sslmode=disable"},
		"wildcard origin": {"DATABASE_URL":"postgresql://user:pw@pooler.example.test/postgres", "CORS_ALLOWED_ORIGINS":"*"},
		"host override": {"DATABASE_URL":"postgresql://user:pw@localhost/postgres?host=remote.example.test", "APP_ENV":"development"},
		"bad port": {"DATABASE_URL":"postgresql://user:pw@pooler.example.test/postgres", "PORT":"0"},
	} {
		t.Run(name, func(t *testing.T) {
			if _, err := loadConfig(func(k string) string { return values[k] }); err == nil {
				t.Fatal("unsafe configuration was accepted")
			}
		})
	}
}

func TestLoadConfigLocal(t *testing.T) {
	values := map[string]string{"DATABASE_URL":"postgresql://admin:fake-password@localhost:5432/inventory_service?sslmode=disable", "APP_ENV":"development"}
	cfg, err := loadConfig(func(k string) string { return values[k] })
	if err != nil || !cfg.Development || cfg.Port != "8080" || !strings.Contains(cfg.DSN, "sslmode=disable") {
		t.Fatalf("unexpected local config: %v", err)
	}
}
