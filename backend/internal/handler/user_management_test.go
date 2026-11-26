package handler

import (
	"bytes"
	"context"
	"database/sql"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"testing"

	"github.com/wrnxc/inventory-service/internal/db"
	"github.com/wrnxc/inventory-service/internal/testutil"
	"golang.org/x/crypto/bcrypt"
)

func TestUserManagementLifecycleAndSecurity(t *testing.T) {
	ctx := context.Background()
	postgres := testutil.NewPostgres(t)
	if err := db.Migrate(ctx, postgres); err != nil {
		t.Fatalf("run migrations: %v", err)
	}

	router := NewRouter(postgres)
	login := func(username, password string) *httptest.ResponseRecorder {
		t.Helper()
		return performJSONRequest(t, router, http.MethodPost, "/api/v1/login", map[string]string{
			"username": username,
			"password": password,
		})
	}
	loginCookie := func(username, password string) *http.Cookie {
		t.Helper()
		response := login(username, password)
		if response.Code != http.StatusOK {
			t.Fatalf("login %q: expected %d, got %d; body=%s", username, http.StatusOK, response.Code, strings.TrimSpace(response.Body.String()))
		}
		return firstSessionCookie(t, response)
	}
	request := func(method, path string, payload any, cookie *http.Cookie) *httptest.ResponseRecorder {
		t.Helper()
		var body bytes.Buffer
		if payload != nil {
			if err := json.NewEncoder(&body).Encode(payload); err != nil {
				t.Fatalf("encode %s %s payload: %v", method, path, err)
			}
		}
		req := httptest.NewRequest(method, path, &body)
		req.Header.Set("Content-Type", "application/json")
		if cookie != nil {
			req.AddCookie(cookie)
		}
		response := httptest.NewRecorder()
		router.ServeHTTP(response, req)
		return response
	}
	assertStatus := func(t *testing.T, response *httptest.ResponseRecorder, want int) {
		t.Helper()
		if response.Code != want {
			t.Fatalf("expected status %d, got %d; body=%s", want, response.Code, strings.TrimSpace(response.Body.String()))
		}
	}
	assertErrorCode := func(t *testing.T, response *httptest.ResponseRecorder, wantStatus int, wantCode string) {
		t.Helper()
		assertStatus(t, response, wantStatus)
		var payload struct {
			Error struct {
				Code string `json:"code"`
			} `json:"error"`
		}
		if err := json.Unmarshal(response.Body.Bytes(), &payload); err != nil {
			t.Fatalf("decode error response: %v; body=%s", err, response.Body.String())
		}
		if payload.Error.Code != wantCode {
			t.Fatalf("expected error code %q, got %q; body=%s", wantCode, payload.Error.Code, response.Body.String())
		}
	}
	assertNoCredentialFields := func(t *testing.T, body []byte) {
		t.Helper()
		var value any
		if err := json.Unmarshal(body, &value); err != nil {
			t.Fatalf("decode response: %v; body=%s", err, body)
		}
		var visit func(any)
		visit = func(current any) {
			switch item := current.(type) {
			case map[string]any:
				for key, nested := range item {
					if key == "password" || key == "password_hash" {
						t.Errorf("response must not include credential field %q", key)
					}
					visit(nested)
				}
			case []any:
				for _, nested := range item {
					visit(nested)
				}
			}
		}
		visit(value)
	}

	systemAdminCookie := loginCookie("systemadmin", "system123")
	adminCookie := loginCookie("admin", "admin123")
	userCookie := loginCookie("user", "user123")

	var systemAdminID int
	if err := postgres.QueryRowContext(ctx, `SELECT id FROM users WHERE username = 'systemadmin'`).Scan(&systemAdminID); err != nil {
		t.Fatalf("lookup seeded system admin: %v", err)
	}

	operations := []struct {
		method  string
		path    string
		payload any
	}{
		{method: http.MethodGet, path: "/api/v1/users"},
		{method: http.MethodPost, path: "/api/v1/users", payload: map[string]any{"username": "forged-user", "password": "valid-password", "role": "user"}},
		{method: http.MethodPut, path: "/api/v1/users/1", payload: map[string]any{"username": "forged-name", "role": "admin"}},
		{method: http.MethodPut, path: "/api/v1/users/1/status", payload: map[string]any{"is_active": false}},
		{method: http.MethodPut, path: "/api/v1/users/1/password", payload: map[string]any{"password": "forged-password"}},
	}

	t.Run("requires a valid session and System Admin role on every endpoint", func(t *testing.T) {
		for _, operation := range operations {
			for _, role := range []struct {
				name   string
				cookie *http.Cookie
				status int
			}{
				{name: "unauthenticated", cookie: nil, status: http.StatusUnauthorized},
				{name: "admin", cookie: adminCookie, status: http.StatusForbidden},
				{name: "user", cookie: userCookie, status: http.StatusForbidden},
			} {
				t.Run(role.name+" "+operation.method+" "+operation.path, func(t *testing.T) {
					response := request(operation.method, operation.path, operation.payload, role.cookie)
					assertStatus(t, response, role.status)
				})
			}
		}

		req := httptest.NewRequest(http.MethodGet, "/api/v1/users", nil)
		req.Header.Set("X-Session-User", "systemadmin")
		response := httptest.NewRecorder()
		router.ServeHTTP(response, req)
		assertStatus(t, response, http.StatusUnauthorized)
	})

	t.Run("System Admin lists managed users without credential fields", func(t *testing.T) {
		response := request(http.MethodGet, "/api/v1/users", nil, systemAdminCookie)
		assertStatus(t, response, http.StatusOK)
		assertNoCredentialFields(t, response.Body.Bytes())

		var users []map[string]any
		if err := json.Unmarshal(response.Body.Bytes(), &users); err != nil {
			t.Fatalf("decode managed users: %v; body=%s", err, response.Body.String())
		}
		if len(users) < 3 {
			t.Fatalf("expected seeded users in list, got %d", len(users))
		}
		for _, field := range []string{"id", "username", "role", "is_active", "created_at", "updated_at"} {
			if _, ok := users[0][field]; !ok {
				t.Errorf("managed user response missing %q: %#v", field, users[0])
			}
		}
	})

	var createdUserID int
	const initialPassword = "Temp-User-Password-123"
	const resetPassword = "Reset-User-Password-456"

	t.Run("System Admin creates users and validation rejects invalid input", func(t *testing.T) {
		response := request(http.MethodPost, "/api/v1/users", map[string]any{
			"username": "managed-user",
			"password": initialPassword,
			"role":     "user",
			"user_id":  systemAdminID,
			"role_id":  "system_admin",
		}, systemAdminCookie)
		assertStatus(t, response, http.StatusCreated)
		assertNoCredentialFields(t, response.Body.Bytes())
		if strings.Contains(response.Body.String(), initialPassword) {
			t.Fatal("create response exposed the submitted password")
		}

		if err := postgres.QueryRowContext(ctx, `SELECT id, password_hash FROM users WHERE username = 'managed-user'`).Scan(&createdUserID, new(string)); err != nil {
			t.Fatalf("created user was not persisted: %v", err)
		}
		var storedHash string
		if err := postgres.QueryRowContext(ctx, `SELECT password_hash FROM users WHERE id = $1`, createdUserID).Scan(&storedHash); err != nil {
			t.Fatalf("read created password hash: %v", err)
		}
		if storedHash == initialPassword {
			t.Fatal("password was stored as plain text")
		}
		if err := bcrypt.CompareHashAndPassword([]byte(storedHash), []byte(initialPassword)); err != nil {
			t.Fatalf("created password hash does not match submitted password: %v", err)
		}

		newUserLogin := login("managed-user", initialPassword)
		assertStatus(t, newUserLogin, http.StatusOK)

		assertErrorCode(t, request(http.MethodPost, "/api/v1/users", map[string]any{
			"username": "admin", "password": "another-password", "role": "user",
		}, systemAdminCookie), http.StatusConflict, "USERNAME_DUPLICATED")
		assertStatus(t, request(http.MethodPost, "/api/v1/users", map[string]any{
			"username": "   ", "password": "another-password", "role": "user",
		}, systemAdminCookie), http.StatusUnprocessableEntity)
		assertStatus(t, request(http.MethodPost, "/api/v1/users", map[string]any{
			"username": "empty-password", "password": "", "role": "user",
		}, systemAdminCookie), http.StatusUnprocessableEntity)
		assertStatus(t, request(http.MethodPost, "/api/v1/users", map[string]any{
			"username": "invalid-role", "password": "another-password", "role": "auditor",
		}, systemAdminCookie), http.StatusUnprocessableEntity)
	})

	t.Run("System Admin updates user fields and rejects invalid or missing users", func(t *testing.T) {
		if createdUserID == 0 {
			t.Skip("user creation did not succeed")
		}

		response := request(http.MethodPut, "/api/v1/users/"+intString(createdUserID), map[string]any{
			"username": "managed-user-renamed",
			"role":     "admin",
			"user_id":  systemAdminID,
		}, systemAdminCookie)
		assertStatus(t, response, http.StatusOK)
		assertNoCredentialFields(t, response.Body.Bytes())

		var updatedRole string
		if err := postgres.QueryRowContext(ctx, `SELECT role FROM users WHERE id = $1`, createdUserID).Scan(&updatedRole); err != nil {
			t.Fatalf("read updated role: %v", err)
		}
		if updatedRole != "admin" {
			t.Fatalf("expected updated role admin, got %q", updatedRole)
		}

		assertErrorCode(t, request(http.MethodPut, "/api/v1/users/"+intString(createdUserID), map[string]any{
			"username": "admin", "role": "admin",
		}, systemAdminCookie), http.StatusConflict, "USERNAME_DUPLICATED")
		assertStatus(t, request(http.MethodPut, "/api/v1/users/"+intString(createdUserID), map[string]any{
			"username": "   ", "role": "admin",
		}, systemAdminCookie), http.StatusUnprocessableEntity)
		assertStatus(t, request(http.MethodPut, "/api/v1/users/"+intString(createdUserID), map[string]any{
			"username": "managed-user-renamed", "role": "invalid-role",
		}, systemAdminCookie), http.StatusUnprocessableEntity)
		assertErrorCode(t, request(http.MethodPut, "/api/v1/users/999999", map[string]any{
			"username": "missing-user", "role": "user",
		}, systemAdminCookie), http.StatusNotFound, "USER_NOT_FOUND")
		assertErrorCode(t, request(http.MethodPut, "/api/v1/users/"+intString(systemAdminID), map[string]any{
			"username": "systemadmin", "role": "admin",
		}, systemAdminCookie), http.StatusConflict, "SELF_ROLE_CHANGE_NOT_ALLOWED")
	})

	t.Run("System Admin changes user status and inactive accounts cannot login", func(t *testing.T) {
		if createdUserID == 0 {
			t.Skip("user creation did not succeed")
		}

		response := request(http.MethodPut, "/api/v1/users/"+intString(createdUserID)+"/status", map[string]any{"is_active": false}, systemAdminCookie)
		assertStatus(t, response, http.StatusOK)
		assertNoCredentialFields(t, response.Body.Bytes())
		assertStatus(t, login("managed-user-renamed", initialPassword), http.StatusForbidden)

		response = request(http.MethodPut, "/api/v1/users/"+intString(createdUserID)+"/status", map[string]any{"is_active": true}, systemAdminCookie)
		assertStatus(t, response, http.StatusOK)
		assertStatus(t, login("managed-user-renamed", initialPassword), http.StatusOK)

		assertStatus(t, request(http.MethodPut, "/api/v1/users/"+intString(createdUserID)+"/status", map[string]any{"is_active": "invalid"}, systemAdminCookie), http.StatusUnprocessableEntity)
		assertErrorCode(t, request(http.MethodPut, "/api/v1/users/999999/status", map[string]any{"is_active": false}, systemAdminCookie), http.StatusNotFound, "USER_NOT_FOUND")
		assertErrorCode(t, request(http.MethodPut, "/api/v1/users/"+intString(systemAdminID)+"/status", map[string]any{"is_active": false}, systemAdminCookie), http.StatusConflict, "SELF_DISABLE_NOT_ALLOWED")

		var activeSystemAdmins int
		if err := postgres.QueryRowContext(ctx, `SELECT COUNT(*) FROM users WHERE role = 'system_admin' AND is_active = TRUE`).Scan(&activeSystemAdmins); err != nil {
			t.Fatalf("count active system admins: %v", err)
		}
		if activeSystemAdmins < 1 {
			t.Fatal("user management must not leave the system without an active System Admin")
		}
	})

	t.Run("System Admin resets passwords without exposing secrets", func(t *testing.T) {
		if createdUserID == 0 {
			t.Skip("user creation did not succeed")
		}

		response := request(http.MethodPut, "/api/v1/users/"+intString(createdUserID)+"/password", map[string]any{"password": resetPassword}, systemAdminCookie)
		assertStatus(t, response, http.StatusOK)
		assertNoCredentialFields(t, response.Body.Bytes())
		if strings.Contains(response.Body.String(), resetPassword) {
			t.Fatal("password reset response exposed the submitted password")
		}

		var storedHash string
		if err := postgres.QueryRowContext(ctx, `SELECT password_hash FROM users WHERE id = $1`, createdUserID).Scan(&storedHash); err != nil {
			t.Fatalf("read reset password hash: %v", err)
		}
		if storedHash == resetPassword {
			t.Fatal("reset password was stored as plain text")
		}
		if err := bcrypt.CompareHashAndPassword([]byte(storedHash), []byte(resetPassword)); err != nil {
			t.Fatalf("reset password hash does not match submitted password: %v", err)
		}
		assertStatus(t, login("managed-user-renamed", initialPassword), http.StatusUnauthorized)
		assertStatus(t, login("managed-user-renamed", resetPassword), http.StatusOK)
		assertStatus(t, request(http.MethodPut, "/api/v1/users/"+intString(createdUserID)+"/password", map[string]any{"password": ""}, systemAdminCookie), http.StatusUnprocessableEntity)
		assertErrorCode(t, request(http.MethodPut, "/api/v1/users/999999/password", map[string]any{"password": resetPassword}, systemAdminCookie), http.StatusNotFound, "USER_NOT_FOUND")
	})

	t.Run("System Admin can update own username but cannot expose secrets", func(t *testing.T) {
		response := request(http.MethodPut, "/api/v1/users/"+intString(systemAdminID), map[string]any{
			"username": "systemadmin-renamed",
			"role":     "system_admin",
		}, systemAdminCookie)
		assertStatus(t, response, http.StatusOK)
		assertNoCredentialFields(t, response.Body.Bytes())
	})

	t.Run("all mutations write logs without credentials in metadata", func(t *testing.T) {
		var count int
		if err := postgres.QueryRowContext(ctx, `
			SELECT COUNT(*)
			FROM activity_logs
			WHERE resource_type = 'user'
		`).Scan(&count); err != nil {
			t.Fatalf("count user activity logs: %v", err)
		}
		if count < 5 {
			t.Fatalf("expected create/update/status/password/self-update activity logs, got %d", count)
		}

		rows, err := postgres.QueryContext(ctx, `
			SELECT metadata::text FROM activity_logs WHERE resource_type = 'user'
		`)
		if err != nil {
			t.Fatalf("query user activity log metadata: %v", err)
		}
		defer rows.Close()
		for rows.Next() {
			var metadata string
			if err := rows.Scan(&metadata); err != nil {
				t.Fatalf("scan activity metadata: %v", err)
			}
			if strings.Contains(metadata, initialPassword) || strings.Contains(metadata, resetPassword) || strings.Contains(metadata, "password_hash") {
				t.Errorf("activity metadata contains credential material: %s", metadata)
			}
		}
		if err := rows.Err(); err != nil {
			t.Fatalf("iterate activity metadata: %v", err)
		}
	})
}

func intString(value int) string {
	return strconv.Itoa(value)
}

var _ = sql.ErrNoRows
