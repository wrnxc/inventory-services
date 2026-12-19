package handler

import (
	"database/sql"
	"net/http"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func NewRouter(db *sql.DB) *gin.Engine {
	return NewRouterWithOrigins(db, []string{"http://localhost:3000"})
}

// NewRouterWithOrigins preserves all routes and restricts credentialed CORS.
func NewRouterWithOrigins(db *sql.DB, origins []string) *gin.Engine {
	router := gin.Default()
	// Do not trust client-supplied forwarded IP headers by default.
	if err := router.SetTrustedProxies(nil); err != nil {
		panic(err)
	}

	router.Use(cors.New(cors.Config{
		AllowOrigins: origins,
		AllowMethods: []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		// X-Session-User ไม่ใช้แล้ว - session มากับ httpOnly cookie อัตโนมัติ
		// AllowCredentials: true คือตัวที่สำคัญ ทำให้ browser แนบ cookie ข้าม origin ได้
		AllowHeaders:     []string{"Content-Type"},
		AllowCredentials: true,
	}))

	router.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	})

	router.POST("/api/v1/login", LoginHandler(db))
	router.POST("/api/v1/logout", LogoutHandler(db))

	api := router.Group("/api/v1")
	api.Use(RequireAuth(db))
	{
		api.GET("/me", MeHandler())
		api.GET("/equipment-types", ListEquipmentTypesHandler(db))
		api.GET("/equipment", ListEquipmentHandler(db))
		api.POST("/equipment", CreateEquipmentHandler(db))
		api.POST("/import/preview", PreviewImportEquipmentHandler(db))
		api.POST("/import", ImportEquipmentHandler(db))
		api.GET("/import/history", ListImportHistoryHandler(db))
		api.GET("/dashboard", DashboardHandler(db))
		api.GET("/reports", ReportsHandler(db))
		api.PUT("/equipment/:id", UpdateEquipmentHandler(db))
		api.DELETE("/equipment/:id", DeleteEquipmentHandler(db))

		api.GET("/borrow-requests", ListBorrowRequestsHandler(db))
		api.GET("/borrow-requests/next-request-no", GetNextBorrowRequestNoHandler(db))
		api.GET("/borrow-requests/:id", GetBorrowRequestHandler(db))
		api.POST("/borrow-requests", CreateBorrowRequestHandler(db))
		api.PUT("/borrow-requests/:id/approve", ApproveBorrowRequestHandler(db))
		api.PUT("/borrow-requests/:id/reject", RejectBorrowRequestHandler(db))
		api.POST("/borrow-requests/:id/return", ReturnBorrowRequestHandler(db))
		api.PUT("/borrow-requests/:id/confirm-return", ConfirmReturnBorrowRequestHandler(db))

		api.GET("/repair-tickets", ListRepairTicketsHandler(db))
		api.POST("/repair-tickets", CreateRepairTicketHandler(db))
		api.GET("/repair-tickets/next-ticket-no", GetNextRepairTicketIDHandler(db))
		api.GET("/repair-tickets/:id", GetRepairTicketHandler(db))
		api.PUT("/repair-tickets/:id/status", UpdateRepairTicketStatusHandler(db))
		api.GET("/activity-logs", ListActivityLogsHandler(db))
	}

	// User Management: ต้องผ่านทั้ง RequireAuth และ System Admin authorization
	users := api.Group("/users")
	users.Use(RequireSystemAdmin())
	{
		users.GET("", ListManagedUsersHandler(db))
		users.POST("", CreateManagedUserHandler(db))
		users.PUT("/:id", UpdateManagedUserHandler(db))
		users.PUT("/:id/status", UpdateManagedUserStatusHandler(db))
		users.PUT("/:id/password", ResetManagedUserPasswordHandler(db))
	}

	return router
}

func WriteError(c *gin.Context, status int, code, message string) {
	c.JSON(status, gin.H{
		"error": gin.H{"code": code, "message": message},
	})
}
