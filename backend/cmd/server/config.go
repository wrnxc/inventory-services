package main

import (
	"fmt"
	"net"
	"net/url"
	"strconv"
	"strings"
)

type serverConfig struct {
	DSN               string
	Port              string
	Development       bool
	AllowedOrigins    []string
	BootstrapPassword string
}

func loadConfig(getenv func(string) string) (serverConfig, error) {
	var cfg serverConfig
	mode := strings.TrimSpace(getenv("APP_ENV"))
	switch mode {
	case "", "production":
	case "development":
		cfg.Development = true
	default:
		return cfg, fmt.Errorf("APP_ENV must be production or development")
	}
	dsn := strings.TrimSpace(getenv("DATABASE_URL"))
	if dsn == "" {
		return cfg, fmt.Errorf("DATABASE_URL is required; set it before starting the server")
	}
	u, err := url.Parse(dsn)
	if err != nil || (u.Scheme != "postgresql" && u.Scheme != "postgres") || u.Hostname() == "" || u.User == nil || u.User.Username() == "" || u.Opaque != "" || u.Fragment != "" || u.Path == "" || u.Path == "/" {
		return cfg, fmt.Errorf("DATABASE_URL must be a PostgreSQL URI with username, host and database")
	}
	q, err := url.ParseQuery(u.RawQuery)
	if err != nil {
		return cfg, fmt.Errorf("DATABASE_URL has invalid query parameters")
	}
	// Reject connection overrides in the query string: the checked host and
	// credentials must be the ones actually used by the PostgreSQL driver.
	for key := range q {
		switch key {
		case "sslmode", "sslrootcert", "connect_timeout":
		default:
			return cfg, fmt.Errorf("DATABASE_URL contains unsupported connection option")
		}
		if len(q[key]) != 1 {
			return cfg, fmt.Errorf("DATABASE_URL contains duplicate connection options")
		}
	}
	if cfg.Development {
		host := u.Hostname()
		ip := net.ParseIP(host)
		if host != "localhost" && (ip == nil || !ip.IsLoopback()) {
			return cfg, fmt.Errorf("development seed users are allowed only with a loopback database host")
		}
	} else {
		switch q.Get("sslmode") {
		case "require", "verify-ca", "verify-full":
		case "":
			q.Set("sslmode", "require")
		default:
			return cfg, fmt.Errorf("cloud DATABASE_URL requires SSL")
		}
	}
	if q.Get("connect_timeout") == "" {
		q.Set("connect_timeout", "10")
	}
	u.RawQuery = q.Encode()
	cfg.DSN = u.String()
	cfg.Port = strings.TrimSpace(getenv("PORT"))
	if cfg.Port == "" {
		cfg.Port = "8080"
	}
	port, err := strconv.Atoi(cfg.Port)
	if err != nil || port < 1 || port > 65535 {
		return cfg, fmt.Errorf("PORT must be an integer between 1 and 65535")
	}
	origins := strings.TrimSpace(getenv("CORS_ALLOWED_ORIGINS"))
	if origins == "" {
		// The development frontend remains usable when testing against Supabase.
		cfg.AllowedOrigins = []string{"http://localhost:3000"}
	} else {
		for _, entry := range strings.Split(origins, ",") {
			origin := strings.TrimSpace(entry)
			o, err := url.Parse(origin)
			if err != nil || (o.Scheme != "https" && o.Scheme != "http") || o.Hostname() == "" || o.User != nil || o.Path != "" || o.RawQuery != "" || o.Fragment != "" || strings.Contains(origin, "*") {
				return cfg, fmt.Errorf("CORS_ALLOWED_ORIGINS must contain exact origins, not paths or wildcards")
			}
			if o.Scheme == "http" && o.Hostname() != "localhost" && o.Hostname() != "127.0.0.1" && o.Hostname() != "::1" {
				return cfg, fmt.Errorf("non-local CORS origins must use HTTPS")
			}
			cfg.AllowedOrigins = append(cfg.AllowedOrigins, origin)
		}
	}
	cfg.BootstrapPassword = getenv("BOOTSTRAP_ADMIN_PASSWORD")
	return cfg, nil
}
