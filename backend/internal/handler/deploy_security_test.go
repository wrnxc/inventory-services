package handler

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestDeploymentCORSAllowlist(t *testing.T) {
	router := NewRouterWithOrigins(nil, []string{"https://inventory.example.test"})
	for _, tc := range []struct{ origin string; status int }{
		{"https://inventory.example.test", http.StatusNoContent},
		{"https://untrusted.example.test", http.StatusForbidden},
	} {
		req := httptest.NewRequest(http.MethodOptions, "/api/v1/me", nil)
		req.Header.Set("Origin", tc.origin)
		req.Header.Set("Access-Control-Request-Method", "GET")
		w := httptest.NewRecorder()
		router.ServeHTTP(w, req)
		if w.Code != tc.status {
			t.Fatalf("origin %s: got %d want %d", tc.origin, w.Code, tc.status)
		}
		if tc.status == http.StatusNoContent && (w.Header().Get("Access-Control-Allow-Origin") != tc.origin || w.Header().Get("Access-Control-Allow-Credentials") != "true") {
			t.Fatal("missing exact CORS origin or credentials")
		}
	}
}

func TestActivityLogsRejectUnauthenticated(t *testing.T) {
	router := NewRouter(nil)
	req := httptest.NewRequest(http.MethodGet, "/api/v1/activity-logs", nil)
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)
	if w.Code != http.StatusUnauthorized {
		t.Fatalf("expected 401, got %d", w.Code)
	}
}
