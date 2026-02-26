package controllers

import (
	"fmt"
	"net/http"

	"backend/config"
	"backend/models"

	"github.com/gin-gonic/gin"
)

func CreateTransaction(c *gin.Context) {

	var req struct {
		PaymentMethod string  `json:"payment_method" binding:"required"`
		CustomerName  string  `json:"customer_name"`
		Pay           float64 `json:"pay" binding:"required"`
		Items []struct {
			ProductID int64 `json:"product_id"`
			Qty       int   `json:"qty"`
		} `json:"items" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// 🔥 ambil user_id dari JWT
	userIDValue, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}
	userID := userIDValue.(int64)

	db := config.DB.Begin()

	var subTotal float64
	var details []models.TransactionDetail

	// ambil last id untuk invoice
	var last models.Transaction
	config.DB.Order("id desc").First(&last)
	invoice := fmt.Sprintf("ORD-%d", last.ID+1)

	for _, item := range req.Items {

		var product models.Product
		if err := db.First(&product, item.ProductID).Error; err != nil {
			db.Rollback()
			c.JSON(http.StatusBadRequest, gin.H{"error": "Product not found"})
			return
		}

		if product.Stock < item.Qty {
			db.Rollback()
			c.JSON(http.StatusBadRequest, gin.H{"error": "Stock not enough"})
			return
		}

		itemSubTotal := float64(item.Qty) * product.Price
		subTotal += itemSubTotal

		details = append(details, models.TransactionDetail{
			ProductID: product.ID,
			Qty:       item.Qty,
			Price:     product.Price,
			SubTotal:  itemSubTotal,
		})

		product.Stock -= item.Qty
		db.Save(&product)
	}

	tax := subTotal * 0.10
	total := subTotal + tax
	change := req.Pay - total

	if change < 0 {
		db.Rollback()
		c.JSON(http.StatusBadRequest, gin.H{"error": "Payment not enough"})
		return
	}

	transaction := models.Transaction{
		InvoiceNumber: invoice,
		SubTotal:      subTotal,
		Tax:           tax,
		Total:         total,
		Pay:           req.Pay,
		Return:        change,
		PaymentMethod: req.PaymentMethod,
		CustomerName:  req.CustomerName,
		UserID:        userID, // 🔥 dari token
	}

	if err := db.Create(&transaction).Error; err != nil {
		db.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	for i := range details {
		details[i].TransactionID = transaction.ID
	}

	if err := db.Create(&details).Error; err != nil {
		db.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	db.Commit()

	c.JSON(http.StatusCreated, gin.H{
		"message":        "Transaction success",
		"invoice_number": transaction.InvoiceNumber,
	})
}