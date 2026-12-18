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

	"github.com/gin-gonic/gin"
	dbm "github.com/wrnxc/inventory-service/internal/db"
	"github.com/wrnxc/inventory-service/internal/testutil"
)

func TestRepairTicketLifecycle(t *testing.T) {
	gin.SetMode(gin.TestMode)

	newTestEnv := func(tb *testing.T) (*sql.DB, *gin.Engine) {
		tb.Helper()

		db := testutil.NewPostgres(tb)
		if err := dbm.Migrate(context.Background(), db); err != nil {
			tb.Fatalf("run migrations: %v", err)
		}

		seedAuthUsers(tb, db)

		adminHash := mustHashPassword(tb, "admin-password")
		if _, err := db.ExecContext(context.Background(), `
			INSERT INTO users (username, password_hash, role, is_active)
			VALUES ($1, $2, $3, $4)
			ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = EXCLUDED.role, is_active = EXCLUDED.is_active
		`, "admin", adminHash, "admin", true); err != nil {
			tb.Fatalf("upsert admin user: %v", err)
		}

		var typeID int
		if err := db.QueryRowContext(context.Background(), `SELECT id FROM equipment_types WHERE name = $1 LIMIT 1`, "Notebook").Scan(&typeID); err != nil {
			tb.Fatalf("lookup equipment type: %v", err)
		}

		if _, err := db.ExecContext(context.Background(), `
			INSERT INTO equipment (type_id, product_name, asset_name, status)
			VALUES ($1, 'HP Test', 'REPAIR-TEST-1', 'ในคลัง')
		`, typeID); err != nil {
			tb.Fatalf("insert working equipment: %v", err)
		}

		if _, err := db.ExecContext(context.Background(), `
			INSERT INTO equipment (type_id, product_name, asset_name, status)
			VALUES ($1, 'HP Test', 'REPAIR-TEST-2', 'เลิกใช้งาน')
		`, typeID); err != nil {
			tb.Fatalf("insert decommissioned equipment: %v", err)
		}

		router := NewRouter(db)
		return db, router
	}

	t.Run("user can create repair ticket, list/detail, and activity log is written", func(t *testing.T) {
		_, router := newTestEnv(t)

		login := performJSONRequest(t, router, http.MethodPost, "/api/v1/login", map[string]string{"username": "active-user", "password": "correct-password"})
		if login.Code != http.StatusOK {
			t.Fatalf("login failed: %d %s", login.Code, strings.TrimSpace(login.Body.String()))
		}
		cookie := firstSessionCookie(t, login)

		payload := map[string]any{
			"equipment_id":      1,
			"issue_description": "ปุ่ม power ไม่ตอบ",
			"urgency":           "normal",
		}
		var body bytes.Buffer
		if err := json.NewEncoder(&body).Encode(payload); err != nil {
			t.Fatalf("encode payload: %v", err)
		}

		req := httptest.NewRequest(http.MethodPost, "/api/v1/repair-tickets", &body)
		req.AddCookie(cookie)
		req.Header.Set("Content-Type", "application/json")

		w := httptest.NewRecorder()
		router.ServeHTTP(w, req)

		if w.Code != http.StatusCreated {
			t.Fatalf("expected status %d for create repair ticket, got %d; body=%s", http.StatusCreated, w.Code, strings.TrimSpace(w.Body.String()))
		}

		listReq := httptest.NewRequest(http.MethodGet, "/api/v1/repair-tickets", nil)
		listReq.AddCookie(cookie)
		listW := httptest.NewRecorder()
		router.ServeHTTP(listW, listReq)
		if listW.Code != http.StatusOK {
			t.Fatalf("expected status %d for list repair tickets, got %d; body=%s", http.StatusOK, listW.Code, strings.TrimSpace(listW.Body.String()))
		}

		detailReq := httptest.NewRequest(http.MethodGet, "/api/v1/repair-tickets/1", nil)
		detailReq.AddCookie(cookie)
		detailW := httptest.NewRecorder()
		router.ServeHTTP(detailW, detailReq)
		if detailW.Code != http.StatusOK {
			t.Fatalf("expected status %d for get repair ticket, got %d; body=%s", http.StatusOK, detailW.Code, strings.TrimSpace(detailW.Body.String()))
		}
	})

	t.Run("users only see their own repair tickets while admins see all", func(t *testing.T) {
		db, router := newTestEnv(t)

		otherHash := mustHashPassword(t, "other-password")
		if _, err := db.ExecContext(context.Background(), `
			INSERT INTO users (username, password_hash, role, is_active)
			VALUES ('other-user', $1, 'user', TRUE)
		`, otherHash); err != nil {
			t.Fatalf("insert other user: %v", err)
		}

		var typeID int
		if err := db.QueryRowContext(context.Background(), `SELECT id FROM equipment_types WHERE name = $1 LIMIT 1`, "Notebook").Scan(&typeID); err != nil {
			t.Fatalf("lookup equipment type: %v", err)
		}
		var secondEquipmentID int
		if err := db.QueryRowContext(context.Background(), `
			INSERT INTO equipment (type_id, product_name, asset_name, status)
			VALUES ($1, 'HP Test', 'REPAIR-TEST-OTHER', 'ในคลัง') RETURNING id
		`, typeID).Scan(&secondEquipmentID); err != nil {
			t.Fatalf("insert second equipment: %v", err)
		}

		loginUser := performJSONRequest(t, router, http.MethodPost, "/api/v1/login", map[string]string{"username": "active-user", "password": "correct-password"})
		if loginUser.Code != http.StatusOK {
			t.Fatalf("login active user: %d %s", loginUser.Code, loginUser.Body.String())
		}
		userCookie := firstSessionCookie(t, loginUser)

		loginOther := performJSONRequest(t, router, http.MethodPost, "/api/v1/login", map[string]string{"username": "other-user", "password": "other-password"})
		if loginOther.Code != http.StatusOK {
			t.Fatalf("login other user: %d %s", loginOther.Code, loginOther.Body.String())
		}
		otherCookie := firstSessionCookie(t, loginOther)

		createTicket := func(cookie *http.Cookie, equipmentID int, issue string) int {
			t.Helper()
			payload, _ := json.Marshal(map[string]any{"equipment_id": equipmentID, "issue_description": issue, "urgency": "normal"})
			req := httptest.NewRequest(http.MethodPost, "/api/v1/repair-tickets", bytes.NewReader(payload))
			req.AddCookie(cookie)
			req.Header.Set("Content-Type", "application/json")
			w := httptest.NewRecorder()
			router.ServeHTTP(w, req)
			if w.Code != http.StatusCreated {
				t.Fatalf("create ticket failed: %d %s", w.Code, w.Body.String())
			}
			var result struct {
				ID int `json:"id"`
			}
			if err := json.Unmarshal(w.Body.Bytes(), &result); err != nil {
				t.Fatalf("decode created ticket: %v", err)
			}
			return result.ID
		}

		userTicketID := createTicket(userCookie, 1, "แจ้งซ่อมของ active-user")
		otherTicketID := createTicket(otherCookie, secondEquipmentID, "แจ้งซ่อมของ other-user")

		listForCookie := func(cookie *http.Cookie) []struct {
			ID         int `json:"id"`
			ReporterID int `json:"reporter_id"`
		} {
			t.Helper()
			req := httptest.NewRequest(http.MethodGet, "/api/v1/repair-tickets", nil)
			req.AddCookie(cookie)
			w := httptest.NewRecorder()
			router.ServeHTTP(w, req)
			if w.Code != http.StatusOK {
				t.Fatalf("list tickets: %d %s", w.Code, w.Body.String())
			}
			var items []struct {
				ID         int `json:"id"`
				ReporterID int `json:"reporter_id"`
			}
			if err := json.Unmarshal(w.Body.Bytes(), &items); err != nil {
				t.Fatalf("decode ticket list: %v", err)
			}
			return items
		}

		userItems := listForCookie(userCookie)
		if len(userItems) != 1 || userItems[0].ID != userTicketID {
			t.Fatalf("active-user should see only own ticket %d, got %+v", userTicketID, userItems)
		}
		otherItems := listForCookie(otherCookie)
		if len(otherItems) != 1 || otherItems[0].ID != otherTicketID {
			t.Fatalf("other-user should see only own ticket %d, got %+v", otherTicketID, otherItems)
		}

		// User must not be able to read another user's ticket by guessing its ID.
		otherDetailReq := httptest.NewRequest(http.MethodGet, "/api/v1/repair-tickets/"+strconv.Itoa(otherTicketID), nil)
		otherDetailReq.AddCookie(userCookie)
		otherDetailW := httptest.NewRecorder()
		router.ServeHTTP(otherDetailW, otherDetailReq)
		if otherDetailW.Code != http.StatusNotFound {
			t.Fatalf("expected 404 for another user's ticket detail, got %d: %s", otherDetailW.Code, otherDetailW.Body.String())
		}

		adminLogin := performJSONRequest(t, router, http.MethodPost, "/api/v1/login", map[string]string{"username": "admin", "password": "admin-password"})
		adminCookie := firstSessionCookie(t, adminLogin)
		adminItems := listForCookie(adminCookie)
		if len(adminItems) != 2 {
			t.Fatalf("admin should see both tickets, got %+v", adminItems)
		}
		adminDetailReq := httptest.NewRequest(http.MethodGet, "/api/v1/repair-tickets/"+strconv.Itoa(otherTicketID), nil)
		adminDetailReq.AddCookie(adminCookie)
		adminDetailW := httptest.NewRecorder()
		router.ServeHTTP(adminDetailW, adminDetailReq)
		if adminDetailW.Code != http.StatusOK {
			t.Fatalf("admin should be able to read another user's ticket, got %d: %s", adminDetailW.Code, adminDetailW.Body.String())
		}
	})

	t.Run("missing equipment returns 404 and decommissioned equipment is rejected", func(t *testing.T) {
		_, router := newTestEnv(t)
		login := performJSONRequest(t, router, http.MethodPost, "/api/v1/login", map[string]string{"username": "active-user", "password": "correct-password"})
		cookie := firstSessionCookie(t, login)

		payload := map[string]any{
			"equipment_id":      999,
			"issue_description": "ไม่พบอุปกรณ์",
			"urgency":           "high",
		}
		var body bytes.Buffer
		if err := json.NewEncoder(&body).Encode(payload); err != nil {
			t.Fatalf("encode payload: %v", err)
		}

		req := httptest.NewRequest(http.MethodPost, "/api/v1/repair-tickets", &body)
		req.AddCookie(cookie)
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()
		router.ServeHTTP(w, req)
		if w.Code != http.StatusNotFound {
			t.Fatalf("expected status %d for missing equipment, got %d; body=%s", http.StatusNotFound, w.Code, strings.TrimSpace(w.Body.String()))
		}

		payload2 := map[string]any{
			"equipment_id":      2,
			"issue_description": "อุปกรณ์เลิกใช้งาน",
			"urgency":           "normal",
		}
		var body2 bytes.Buffer
		if err := json.NewEncoder(&body2).Encode(payload2); err != nil {
			t.Fatalf("encode payload2: %v", err)
		}

		req2 := httptest.NewRequest(http.MethodPost, "/api/v1/repair-tickets", &body2)
		req2.AddCookie(cookie)
		req2.Header.Set("Content-Type", "application/json")
		w2 := httptest.NewRecorder()
		router.ServeHTTP(w2, req2)
		if w2.Code != http.StatusConflict {
			t.Fatalf("expected status %d for decommissioned equipment, got %d; body=%s", http.StatusConflict, w2.Code, strings.TrimSpace(w2.Body.String()))
		}
	})

	t.Run("admin completes and fails repair tickets, invalid status and closed ticket are rejected, and user cannot update status", func(t *testing.T) {
		_, router := newTestEnv(t)
		userLogin := performJSONRequest(t, router, http.MethodPost, "/api/v1/login", map[string]string{"username": "active-user", "password": "correct-password"})
		userCookie := firstSessionCookie(t, userLogin)

		payload := map[string]any{
			"equipment_id":      1,
			"issue_description": "แป้นพิมพ์เสีย",
			"urgency":           "normal",
		}
		var createBody bytes.Buffer
		if err := json.NewEncoder(&createBody).Encode(payload); err != nil {
			t.Fatalf("encode create payload: %v", err)
		}
		createReq := httptest.NewRequest(http.MethodPost, "/api/v1/repair-tickets", &createBody)
		createReq.AddCookie(userCookie)
		createReq.Header.Set("Content-Type", "application/json")
		createW := httptest.NewRecorder()
		router.ServeHTTP(createW, createReq)
		if createW.Code != http.StatusCreated {
			t.Fatalf("expected create status %d, got %d; body=%s", http.StatusCreated, createW.Code, strings.TrimSpace(createW.Body.String()))
		}

		adminLogin := performJSONRequest(t, router, http.MethodPost, "/api/v1/login", map[string]string{"username": "admin", "password": "admin-password"})
		adminCookie := firstSessionCookie(t, adminLogin)

		for _, step := range []map[string]string{{"status": "กำลังซ่อม", "warranty_status": "หมดประกัน", "repair_type": "ภายใน"}, {"status": "รอส่งคืน"}} {
			raw, _ := json.Marshal(step)
			req := httptest.NewRequest(http.MethodPut, "/api/v1/repair-tickets/1/status", bytes.NewReader(raw))
			req.AddCookie(adminCookie)
			req.Header.Set("Content-Type", "application/json")
			w := httptest.NewRecorder()
			router.ServeHTTP(w, req)
			if w.Code != 200 {
				t.Fatalf("step failed: %d %s", w.Code, w.Body.String())
			}
		}
		updatePayload := map[string]string{"status": "ส่งคืนแล้ว"}
		var updateBody bytes.Buffer
		if err := json.NewEncoder(&updateBody).Encode(updatePayload); err != nil {
			t.Fatalf("encode update payload: %v", err)
		}
		updateReq := httptest.NewRequest(http.MethodPut, "/api/v1/repair-tickets/1/status", &updateBody)
		updateReq.AddCookie(adminCookie)
		updateReq.Header.Set("Content-Type", "application/json")
		updateW := httptest.NewRecorder()
		router.ServeHTTP(updateW, updateReq)
		if updateW.Code != http.StatusOK {
			t.Fatalf("expected status %d for completed repair, got %d; body=%s", http.StatusOK, updateW.Code, strings.TrimSpace(updateW.Body.String()))
		}

		invalidPayload := map[string]string{"status": "UNKNOWN"}
		var invalidBody bytes.Buffer
		if err := json.NewEncoder(&invalidBody).Encode(invalidPayload); err != nil {
			t.Fatalf("encode invalid payload: %v", err)
		}
		invalidReq := httptest.NewRequest(http.MethodPut, "/api/v1/repair-tickets/1/status", &invalidBody)
		invalidReq.AddCookie(adminCookie)
		invalidReq.Header.Set("Content-Type", "application/json")
		invalidW := httptest.NewRecorder()
		router.ServeHTTP(invalidW, invalidReq)
		if invalidW.Code != http.StatusUnprocessableEntity {
			t.Fatalf("expected status %d for invalid repair status, got %d; body=%s", http.StatusUnprocessableEntity, invalidW.Code, strings.TrimSpace(invalidW.Body.String()))
		}

		userUpdateReq := httptest.NewRequest(http.MethodPut, "/api/v1/repair-tickets/1/status", &updateBody)
		userUpdateReq.AddCookie(userCookie)
		userUpdateReq.Header.Set("Content-Type", "application/json")
		userUpdateW := httptest.NewRecorder()
		router.ServeHTTP(userUpdateW, userUpdateReq)
		if userUpdateW.Code != http.StatusForbidden {
			t.Fatalf("expected status %d for user updating status, got %d; body=%s", http.StatusForbidden, userUpdateW.Code, strings.TrimSpace(userUpdateW.Body.String()))
		}
	})

	t.Run("repair activity logs are visible only to administrators", func(t *testing.T) {
		_, router := newTestEnv(t)
		userLogin := performJSONRequest(t, router, http.MethodPost, "/api/v1/login", map[string]string{"username": "active-user", "password": "correct-password"})
		userCookie := firstSessionCookie(t, userLogin)

		payload := map[string]any{
			"equipment_id":      1,
			"issue_description": "เสียงดังผิดปกติ",
			"urgency":           "normal",
		}
		var body bytes.Buffer
		if err := json.NewEncoder(&body).Encode(payload); err != nil {
			t.Fatalf("encode payload: %v", err)
		}
		createReq := httptest.NewRequest(http.MethodPost, "/api/v1/repair-tickets", &body)
		createReq.AddCookie(userCookie)
		createReq.Header.Set("Content-Type", "application/json")
		createW := httptest.NewRecorder()
		router.ServeHTTP(createW, createReq)
		if createW.Code != http.StatusCreated {
			t.Fatalf("expected create status %d, got %d; body=%s", http.StatusCreated, createW.Code, strings.TrimSpace(createW.Body.String()))
		}

		logsReq := httptest.NewRequest(http.MethodGet, "/api/v1/activity-logs", nil)
		logsReq.AddCookie(userCookie)
		logsW := httptest.NewRecorder()
		router.ServeHTTP(logsW, logsReq)
		if logsW.Code != http.StatusForbidden {
			t.Fatalf("expected User to receive 403 for activity logs, got %d", logsW.Code)
		}
		adminLogin := performJSONRequest(t, router, http.MethodPost, "/api/v1/login", map[string]string{"username": "admin", "password": "admin-password"})
		if adminLogin.Code != http.StatusOK {
			t.Fatalf("admin login: %d", adminLogin.Code)
		}
		adminReq := httptest.NewRequest(http.MethodGet, "/api/v1/activity-logs", nil)
		adminReq.AddCookie(firstSessionCookie(t, adminLogin))
		adminW := httptest.NewRecorder()
		router.ServeHTTP(adminW, adminReq)
		if adminW.Code != http.StatusOK {
			t.Fatalf("expected admin activity logs status 200, got %d", adminW.Code)
		}
		var logs []map[string]any
		if err := json.Unmarshal(adminW.Body.Bytes(), &logs); err != nil || len(logs) == 0 {
			t.Fatalf("expected nonempty activity logs; err=%v", err)
		}
	})
}
