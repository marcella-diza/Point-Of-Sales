package controllers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"backend/config"
	"backend/models"
)

func GetReports(c *gin.Context) {

	var transactions []models.Transaction

	config.DB.
		Preload("TransactionDetails.Product").
		Order("id desc").
		Find(&transactions)

	c.JSON(http.StatusOK, transactions)
}

func GetReportByID(c *gin.Context) {

	id := c.Param("id")

	var transaction models.Transaction

	if err := config.DB.
		Preload("TransactionDetails.Product").
		First(&transaction, id).Error; err != nil {

		c.JSON(http.StatusNotFound, gin.H{"error": "Transaction not found"})
		return
	}

	c.JSON(http.StatusOK, transaction)
}