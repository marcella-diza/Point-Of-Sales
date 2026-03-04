package routes

import (
	"backend/controllers"
	"backend/middleware"

	"github.com/gin-gonic/gin"
)

func SetupRoutes(r *gin.Engine) {

	api := r.Group("/api")

	// AUTH (public)
	api.POST("/login", controllers.Login)
	api.POST("/forgot-password", controllers.ForgotPassword)
	api.POST("/verify-otp", controllers.VerifyOTP)
	api.POST("/reset-password", controllers.ResetPassword)

	// Semua route di bawah ini wajib login
	protected := api.Group("/")
	protected.Use(middleware.AuthMiddleware())

	// =========================
	// DASHBOARD (admin only)
	// =========================
	protected.GET("/dashboard",
		middleware.RoleMiddleware("admin", "cashier"),
		controllers.GetDashboard,
	)

	// =========================
	// TRANSACTION (cashier + admin)
	// =========================
	protected.POST("/transactions",
		middleware.RoleMiddleware("admin", "cashier"),
		controllers.CreateTransaction,
	)

	// =========================
	// REPORT (admin only)
	// =========================
	protected.GET("/reports",
		middleware.RoleMiddleware("admin", "cashier"),
		controllers.GetReports,
	)

	protected.GET("/reports/:id",
		middleware.RoleMiddleware("admin", "cashier"),
		controllers.GetReportByID,
	)

	protected.GET("/reports/summary",
		middleware.RoleMiddleware("admin", "cashier"),
		controllers.GetReportSummary,
	)

	// =========================
	// PRODUCT (admin only)
	// =========================
	protected.GET("/products",
		middleware.RoleMiddleware("admin", "cashier"),
		controllers.GetProducts,
	)

	protected.POST("/products",
		middleware.RoleMiddleware("admin"),
		controllers.CreateProduct,
	)

	protected.PUT("/products/:id",
		middleware.RoleMiddleware("admin"),
		controllers.UpdateProduct,
	)

	protected.DELETE("/products/:id",
		middleware.RoleMiddleware("admin"),
		controllers.DeleteProduct,
	)

	// =========================
	// USER (admin only)
	// =========================
	protected.GET("/users",
		middleware.RoleMiddleware("admin"),
		controllers.GetUsers,
	)

	protected.POST("/users",
		middleware.RoleMiddleware("admin"),
		controllers.CreateUser,
	)

	protected.DELETE("/users/:id",
		middleware.RoleMiddleware("admin"),
		controllers.DeleteUser,
	)

	protected.PUT("/users/:id",
		middleware.RoleMiddleware("admin"),
		controllers.UpdateUser,
	)
}
