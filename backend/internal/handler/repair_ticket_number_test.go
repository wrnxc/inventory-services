package handler

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
	"github.com/wrnxc/inventory-service/internal/testutil"
)

func TestRepairTicketPreviewRoute(t *testing.T) {
	gin.SetMode(gin.TestMode)
	db := testutil.NewPostgres(t)
	seedAuthTables(t, db)
	seedAuthUsers(t, db)
	if _, err := db.ExecContext(context.Background(), `CREATE TABLE repair_records (id SERIAL PRIMARY KEY)`); err != nil {
		t.Fatal(err)
	}
	router := NewRouter(db)
	path := "/api/v1/repair-tickets/next-ticket-no"
	w := httptest.NewRecorder()
	router.ServeHTTP(w, httptest.NewRequest(http.MethodGet, path, nil))
	if w.Code != http.StatusUnauthorized {
		t.Fatalf("unauthenticated preview status = %d", w.Code)
	}
	login := performJSONRequest(t, router, http.MethodPost, "/api/v1/login", map[string]string{"username": "active-user", "password": "correct-password"})
	if login.Code != http.StatusOK {
		t.Fatalf("login status = %d", login.Code)
	}
	cookie := firstSessionCookie(t, login)
	for i := 0; i < 2; i++ {
		w = performCookieRequest(t, router, http.MethodGet, path, cookie)
		var body struct { NextID int64 `json:"next_id"` }
		if w.Code != http.StatusOK || json.Unmarshal(w.Body.Bytes(), &body) != nil || body.NextID != 1 {
			t.Fatalf("preview status = %d, body = %s", w.Code, w.Body.String())
		}
		if w.Header().Get("Cache-Control") != "no-store" {
			t.Fatal("preview must not be cached")
		}
	}
}
