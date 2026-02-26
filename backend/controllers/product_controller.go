package controllers

import (
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"backend/config"
	"backend/models"

	"github.com/gin-gonic/gin"
)

func GetProducts(c *gin.Context) {
	var products []models.Product
	if err := config.DB.Order("id DESC").Find(&products).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, products)
}

func GetProductByID(c *gin.Context) {
	id := c.Param("id")
	var product models.Product
	if err := config.DB.First(&product, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "Product not found"})
		return
	}
	c.JSON(http.StatusOK, product)
}

func CreateProduct(c *gin.Context) {
	productName := c.PostForm("product_name")
	priceStr := c.PostForm("price")
	category := c.PostForm("category")
	stockStr := c.PostForm("stock")

	price, _ := strconv.ParseFloat(priceStr, 64)
	stock, _ := strconv.Atoi(stockStr)

	file, err := c.FormFile("image")
	imagePath := ""

	if err == nil {
		// Validasi ukuran (10MB)
		if file.Size > 10*1024*1024 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Ukuran gambar maksimal 10MB"})
			return
		}

		// Buat direktori jika belum ada
		uploadDir := "uploads/products"
		if _, err := os.Stat(uploadDir); os.IsNotExist(err) {
			os.MkdirAll(uploadDir, os.ModePerm)
		}

		// Auto rename sesuai product_name (hapus timestamp)
		ext := filepath.Ext(file.Filename)
		cleanName := strings.ToLower(strings.ReplaceAll(productName, " ", "-"))
		filename := fmt.Sprintf("%s%s", cleanName, ext)
		imagePath = filepath.Join(uploadDir, filename)

		if err := c.SaveUploadedFile(file, imagePath); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal simpan gambar"})
			return
		}
		// Simpan HANYA nama file agar konsisten dengan seeder
		imagePath = filename
	}

	product := models.Product{
		ProductName: productName,
		Image:       imagePath,
		Price:       price,
		Category:    category,
		Stock:       stock,
		CreatedAt:   time.Now(),
	}

	if err := config.DB.Create(&product).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"data": product})
}

func UpdateProduct(c *gin.Context) {
	id := c.Param("id")
	var product models.Product
	if err := config.DB.First(&product, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "Product not found"})
		return
	}

	productName := c.PostForm("product_name")
	priceStr := c.PostForm("price")
	category := c.PostForm("category")
	stockStr := c.PostForm("stock")

	price, _ := strconv.ParseFloat(priceStr, 64)
	stock, _ := strconv.Atoi(stockStr)

	file, err := c.FormFile("image")
	imagePath := product.Image

	if err == nil {
		if file.Size > 10*1024*1024 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Ukuran gambar maksimal 10MB"})
			return
		}

		uploadDir := "uploads/products"
		if _, err := os.Stat(uploadDir); os.IsNotExist(err) {
			os.MkdirAll(uploadDir, os.ModePerm)
		}

		ext := filepath.Ext(file.Filename)
		cleanName := strings.ToLower(strings.ReplaceAll(productName, " ", "-"))
		filename := fmt.Sprintf("%s%s", cleanName, ext)
		newPath := filepath.Join(uploadDir, filename)

		if err := c.SaveUploadedFile(file, newPath); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal simpan gambar baru"})
			return
		}

		// Hapus gambar lama jika ada dan berbeda path-nya
		oldLocalPath := strings.TrimPrefix(product.Image, "/")
		// Jika path lama tidak mengandung directory, tambahkan directory untuk pengecekan file
		if !strings.Contains(oldLocalPath, "/") && oldLocalPath != "" {
			oldLocalPath = filepath.Join(uploadDir, oldLocalPath)
		}

		if oldLocalPath != "" && oldLocalPath != newPath {
			os.Remove(oldLocalPath)
		}

		imagePath = filename
	}

	loc, _ := time.LoadLocation("Asia/Jakarta")
	now := time.Now().In(loc)

	updates := map[string]interface{}{
		"product_name": productName,
		"image":        imagePath,
		"price":        price,
		"category":     category,
		"stock":        stock,
		"updated_at":   &now,
	}

	if err := config.DB.Model(&product).Updates(updates).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	config.DB.First(&product, id)
	c.JSON(http.StatusOK, product)
}

func DeleteProduct(c *gin.Context) {
	id := c.Param("id")
	var product models.Product
	if err := config.DB.First(&product, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "Product not found"})
		return
	}

	// Optional: Hapus file gambar jika ada
	if product.Image != "" {
		os.Remove(strings.TrimPrefix(product.Image, "/"))
	}

	if err := config.DB.Delete(&product).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Product deleted"})
}
