package db

import (
	"context"
	"database/sql/driver"
	"fmt"
)

// sessionConnector initializes every physical SQL connection, including
// replacements opened by database/sql. Use a persistent/session pooler,
// not transaction pooling, because these settings are session-scoped.
type sessionConnector struct {
	driver.Connector
}

func (c sessionConnector) Connect(ctx context.Context) (driver.Conn, error) {
	conn, err := c.Connector.Connect(ctx)
	if err != nil {
		return nil, err
	}
	exec, ok := conn.(driver.ExecerContext)
	if !ok {
		conn.Close()
		return nil, fmt.Errorf("postgres driver does not support session initialization")
	}
	for _, statement := range []string{
		"SET statement_timeout = '5000ms'",
		"SET TIME ZONE 'Asia/Bangkok'",
	} {
		if _, err := exec.ExecContext(ctx, statement, nil); err != nil {
			conn.Close()
			return nil, fmt.Errorf("initialize postgres session: %w", err)
		}
	}
	return conn, nil
}
