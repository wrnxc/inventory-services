package handler

import (
	"database/sql"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/wrnxc/inventory-service/internal/service"
)

func RequireSystemAdmin() gin.HandlerFunc {
	return func(c *gin.Context) {
		user, ok := CurrentUser(c)
		if !ok {
			WriteError(c, http.StatusUnauthorized, "UNAUTHORIZED", "missing session")
			c.Abort()
			return
		}
		if user.Role != "system_admin" {
			WriteError(c, http.StatusForbidden, "FORBIDDEN", "System Admin role required")
			c.Abort()
			return
		}
		c.Next()
	}
}

func ListManagedUsersHandler(db *sql.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		users, err := service.ListManagedUsers(c.Request.Context(), db)
		if err != nil {
			writeAppError(c, err)
			return
		}
		c.JSON(http.StatusOK, users)
	}
}

type createManagedUserRequest struct {
	Username string `json:"username"`
	Password string `json:"password"`
	Role     string `json:"role"`
}

func CreateManagedUserHandler(db *sql.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		actor, _ := CurrentUser(c)
		var req createManagedUserRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			WriteError(c, 422, "VALIDATION_ERROR", "invalid request body")
			return
		}
		user, err := service.CreateManagedUser(c.Request.Context(), db, actor.ID, req.Username, req.Password, req.Role)
		if err != nil {
			writeAppError(c, err)
			return
		}
		c.JSON(http.StatusCreated, user)
	}
}

type updateManagedUserRequest struct {
	Username string `json:"username"`
	Role     string `json:"role"`
}

func UpdateManagedUserHandler(db *sql.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		actor, _ := CurrentUser(c)
		id, err := strconv.Atoi(c.Param("id"))
		if err != nil || id <= 0 {
			WriteError(c, 422, "VALIDATION_ERROR", "invalid user id")
			return
		}
		var req updateManagedUserRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			WriteError(c, 422, "VALIDATION_ERROR", "invalid request body")
			return
		}
		user, err := service.UpdateManagedUser(c.Request.Context(), db, actor.ID, id, req.Username, req.Role)
		if err != nil {
			writeAppError(c, err)
			return
		}
		c.JSON(http.StatusOK, user)
	}
}

type updateManagedUserStatusRequest struct {
	IsActive *bool `json:"is_active"`
}

func UpdateManagedUserStatusHandler(db *sql.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		actor, _ := CurrentUser(c)
		id, err := strconv.Atoi(c.Param("id"))
		if err != nil || id <= 0 {
			WriteError(c, 422, "VALIDATION_ERROR", "invalid user id")
			return
		}
		var req updateManagedUserStatusRequest
		if err := c.ShouldBindJSON(&req); err != nil || req.IsActive == nil {
			WriteError(c, 422, "VALIDATION_ERROR", "is_active is required")
			return
		}
		user, err := service.SetManagedUserActive(c.Request.Context(), db, actor.ID, id, *req.IsActive)
		if err != nil {
			writeAppError(c, err)
			return
		}
		c.JSON(http.StatusOK, user)
	}
}

type resetManagedUserPasswordRequest struct {
	Password string `json:"password"`
}

func ResetManagedUserPasswordHandler(db *sql.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		actor, _ := CurrentUser(c)
		id, err := strconv.Atoi(c.Param("id"))
		if err != nil || id <= 0 {
			WriteError(c, 422, "VALIDATION_ERROR", "invalid user id")
			return
		}
		var req resetManagedUserPasswordRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			WriteError(c, 422, "VALIDATION_ERROR", "invalid request body")
			return
		}
		if err := service.ResetManagedUserPassword(c.Request.Context(), db, actor.ID, id, req.Password); err != nil {
			writeAppError(c, err)
			return
		}
		c.JSON(http.StatusOK, gin.H{"success": true})
	}
}
