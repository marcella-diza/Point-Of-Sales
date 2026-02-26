package controllers

import (
	"net/http"

	"backend/config"
	"backend/models"

	"github.com/gin-gonic/gin"
)

func GetReports(c *gin.Context) {

	var transactions []models.Transaction

	config.DB.
		Preload("User").
		Preload("TransactionDetails.Product").
		Order("id desc").
		Find(&transactions)

	c.JSON(http.StatusOK, transactions)
}

func GetReportByID(c *gin.Context) {

	id := c.Param("id")

	var transaction models.Transaction

	if err := config.DB.
		Preload("User").
		Preload("TransactionDetails.Product").
		First(&transaction, id).Error; err != nil {

		c.JSON(http.StatusNotFound, gin.H{"error": "Transaction not found"})
		return
	}

	c.JSON(http.StatusOK, transaction)
}

func GetReportSummary(c *gin.Context) {

	month := c.Query("month")
	year := c.Query("year")

	db := config.DB.Table("transactions")

	// 🔹 Filter bulan & tahun kalau ada
	if month != "" && year != "" {
		db = db.Where("EXTRACT(MONTH FROM created_at) = ? AND EXTRACT(YEAR FROM created_at) = ?", month, year)
	}

	// =========================
	// TOTAL REVENUE
	// =========================

	var totalRevenue float64
	db.Select("COALESCE(SUM(total),0)").Scan(&totalRevenue)

	// =========================
	// PRODUCTS SOLD (qty)
	// =========================

	var productsSold int64

	detailDB := config.DB.Table("transaction_details").
		Joins("JOIN transactions ON transactions.id = transaction_details.transaction_id")

	if month != "" && year != "" {
		detailDB = detailDB.Where("EXTRACT(MONTH FROM transactions.created_at) = ? AND EXTRACT(YEAR FROM transactions.created_at) = ?", month, year)
	}

	detailDB.Select("COALESCE(SUM(qty),0)").Scan(&productsSold)

	// =========================
	// TOP PAYMENT METHOD
	// =========================

	var topPayment struct {
		Method string
		Count  int64
	}

	paymentDB := config.DB.Table("transactions")

	if month != "" && year != "" {
		paymentDB = paymentDB.Where("EXTRACT(MONTH FROM created_at) = ? AND EXTRACT(YEAR FROM created_at) = ?", month, year)
	}

	paymentDB.
		Select("payment_method as method, COUNT(*) as count").
		Group("payment_method").
		Order("count DESC").
		Limit(1).
		Scan(&topPayment)

	// =========================
	// TOTAL TRANSACTIONS
	// =========================
	var totalTransactions int64
	db.Count(&totalTransactions)

	c.JSON(http.StatusOK, gin.H{
		"total_revenue":      totalRevenue,
		"total_transactions": totalTransactions,
		"products_sold":      productsSold,
		"top_payment_method": gin.H{
			"method": topPayment.Method,
			"count":  topPayment.Count,
		},
	})
}