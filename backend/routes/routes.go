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
	// DASHBOARD (admin + cashier)
	// =========================
	protected.GET("/dashboard",
		middleware.RoleMiddleware("admin", "cashier"),
		controllers.GetDashboard,
	)

	// =========================
	// TRANSACTION (admin + cashier)
	// =========================
	protected.POST("/transactions",
		middleware.RoleMiddleware("admin", "cashier"),
		controllers.CreateTransaction,
	)

	// =========================
	// REPORT (admin + cashier)
	// FIX: /reports/summary harus SEBELUM /reports/:id
	// agar Gin tidak salah parse "summary" sebagai nilai :id
	// =========================
	protected.GET("/reports",
		middleware.RoleMiddleware("admin", "cashier"),
		controllers.GetReports,
	)

	protected.GET("/reports/summary",
		middleware.RoleMiddleware("admin", "cashier"),
		controllers.GetReportSummary,
	)

	protected.GET("/reports/:id",
		middleware.RoleMiddleware("admin", "cashier"),
		controllers.GetReportByID,
	)

	// =========================
	// PRODUCT (admin + cashier read, admin write)
	// FIX: /products/next-sku harus SEBELUM /products/:id
	// agar Gin tidak salah parse "next-sku" sebagai nilai :id
	// =========================
	protected.GET("/products",
		middleware.RoleMiddleware("admin", "cashier"),
		controllers.GetProducts,
	)

	protected.GET("/products/next-sku",
		middleware.RoleMiddleware("admin"),
		controllers.GetNextSKU,
	)

	protected.GET("/products/:id",
		middleware.RoleMiddleware("admin", "cashier"),
		controllers.GetProductByID,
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

	protected.PUT("/users/:id",
		middleware.RoleMiddleware("admin"),
		controllers.UpdateUser,
	)

	protected.DELETE("/users/:id",
		middleware.RoleMiddleware("admin"),
		controllers.DeleteUser,
	)

	// =========================
	// PROFILE (semua user yang login)
	// =========================
	protected.GET("/profile", controllers.GetProfile)
	protected.PUT("/profile", controllers.UpdateProfile)
}