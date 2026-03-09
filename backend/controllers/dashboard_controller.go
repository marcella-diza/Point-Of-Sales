package controllers

import (
	"net/http"
	"strconv"
	"time"

	"backend/config"
	"backend/models"

	"github.com/gin-gonic/gin"
)

func GetDashboard(c *gin.Context) {
	monthStr := c.Query("month")
	yearStr := c.Query("year")

	var selectedMonth int
	var selectedYear int

	// 1. Determine Year
	if yearStr != "" {
		selectedYear, _ = strconv.Atoi(yearStr)
	} else {
		var latest models.Transaction
		if err := config.DB.Order("created_at desc").First(&latest).Error; err == nil {
			selectedYear = latest.CreatedAt.Year()
		} else {
			selectedYear = time.Now().Year()
		}
	}

	// 2. Determine Month (within that Year)
	if monthStr != "" {
		selectedMonth, _ = strconv.Atoi(monthStr)
	} else {
		var latest models.Transaction
		if err := config.DB.Where("EXTRACT(YEAR FROM created_at) = ?", selectedYear).
			Order("created_at desc").First(&latest).Error; err == nil {
			selectedMonth = int(latest.CreatedAt.Month())
		} else {
			selectedMonth = int(time.Now().Month())
		}
	}

	var totalRevenue float64
	var totalTransactions int64
	var totalProducts int64
	var lowStock int64
	var outOfStock int64

	// =========================
	// TRANSACTION SUMMARY (Filtered by month & year)
	// =========================
	config.DB.Model(&models.Transaction{}).
		Where("EXTRACT(MONTH FROM created_at) = ? AND EXTRACT(YEAR FROM created_at) = ?", selectedMonth, selectedYear).
		Select("COALESCE(SUM(total), 0)").
		Scan(&totalRevenue)

	config.DB.Model(&models.Transaction{}).
		Where("EXTRACT(MONTH FROM created_at) = ? AND EXTRACT(YEAR FROM created_at) = ?", selectedMonth, selectedYear).
		Count(&totalTransactions)

	// =========================
	// PRODUCT SUMMARY
	// Total Products  → semua produk aktif (tidak soft-deleted), tanpa peduli status/stock
	// Low Stock       → hanya status 'limited' dengan stock > 0 AND stock <= 10
	// Out of Stock    → hanya status 'limited' dengan stock = 0
	// Produk unlimited TIDAK masuk ke low stock maupun out of stock
	// =========================
	config.DB.Model(&models.Product{}).
		Where("deleted_at IS NULL").
		Count(&totalProducts)

	config.DB.Model(&models.Product{}).
		Where("deleted_at IS NULL AND status = 'limited' AND stock > 0 AND stock <= 10").
		Count(&lowStock)

	config.DB.Model(&models.Product{}).
		Where("deleted_at IS NULL AND status = 'limited' AND stock = 0").
		Count(&outOfStock)

	// =========================
	// CHART DATA (Selected Year)
	// =========================
	type ChartData struct {
		Name    string  `json:"name"`
		Revenue float64 `json:"revenue"`
	}
	monthNames := []string{"JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"}
	monthlyChart := make([]ChartData, 12)
	for i, name := range monthNames {
		monthlyChart[i] = ChartData{Name: name, Revenue: 0}
	}

	type QueryResult struct {
		Month   int
		Revenue float64
	}
	var results []QueryResult
	config.DB.Model(&models.Transaction{}).
		Where("EXTRACT(YEAR FROM created_at) = ?", selectedYear).
		Select("EXTRACT(MONTH FROM created_at) as month, SUM(total) as revenue").
		Group("EXTRACT(MONTH FROM created_at)").
		Scan(&results)

	for _, res := range results {
		if res.Month >= 1 && res.Month <= 12 {
			monthlyChart[res.Month-1].Revenue = res.Revenue
		}
	}

	// =========================
	// RECENT ORDERS (Last 5)
	// =========================
	var recentOrders []models.Transaction
	config.DB.Preload("User").Order("id desc").Limit(5).Find(&recentOrders)

	// =========================
	// AVAILABLE OPTIONS
	// =========================
	var availableYears []int
	config.DB.Model(&models.Transaction{}).
		Select("DISTINCT EXTRACT(YEAR FROM created_at) as year").
		Order("year desc").
		Pluck("year", &availableYears)

	if len(availableYears) == 0 {
		availableYears = []int{time.Now().Year()}
	}

	var availableMonths []int
	config.DB.Model(&models.Transaction{}).
		Where("EXTRACT(YEAR FROM created_at) = ?", selectedYear).
		Select("DISTINCT EXTRACT(MONTH FROM created_at) as month").
		Order("month asc").
		Pluck("month", &availableMonths)

	// Ensure current month is available if looking at current year
	now := time.Now()
	if selectedYear == now.Year() {
		hasCurrentMonth := false
		currentMonth := int(now.Month())
		for _, m := range availableMonths {
			if m == currentMonth {
				hasCurrentMonth = true
				break
			}
		}
		if !hasCurrentMonth {
			availableMonths = append(availableMonths, currentMonth)
			for i := 0; i < len(availableMonths); i++ {
				for j := i + 1; j < len(availableMonths); j++ {
					if availableMonths[i] > availableMonths[j] {
						availableMonths[i], availableMonths[j] = availableMonths[j], availableMonths[i]
					}
				}
			}
		}
	}

	// =========================
	// RESPONSE
	// =========================
	c.JSON(http.StatusOK, gin.H{
		"summary": gin.H{
			"total_revenue":      totalRevenue,
			"total_transactions": totalTransactions,
			"total_products":     totalProducts,
			"low_stock":          lowStock,
			"out_of_stock":       outOfStock,
		},
		"monthly_chart":    monthlyChart,
		"recent_orders":    recentOrders,
		"selected_month":   selectedMonth,
		"selected_year":    selectedYear,
		"available_years":  availableYears,
		"available_months": availableMonths,
	})
}