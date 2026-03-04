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

// resolveImagePath: nama file → path fisik di disk
func resolveImagePath(image string) string {
	if image == "" {
		return ""
	}
	if strings.Contains(image, "/") || strings.Contains(image, string(os.PathSeparator)) {
		return strings.TrimPrefix(image, "/")
	}
	return filepath.Join("uploads", "products", image)
}

// ─────────────────────────────────────────────────────────────
// GET /products  — hanya yang belum dihapus (deleted_at IS NULL)
// ─────────────────────────────────────────────────────────────
func GetProducts(c *gin.Context) {
	var products []models.Product
	if err := config.DB.
		Where("deleted_at IS NULL").
		Order("id DESC").
		Find(&products).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, products)
}

// ─────────────────────────────────────────────────────────────
// GET /products/:id  — hanya yang aktif
// ─────────────────────────────────────────────────────────────
func GetProductByID(c *gin.Context) {
	id := c.Param("id")
	var product models.Product
	if err := config.DB.
		Where("id = ? AND deleted_at IS NULL", id).
		First(&product).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "Product not found"})
		return
	}
	c.JSON(http.StatusOK, product)
}

// ─────────────────────────────────────────────────────────────
// POST /products  — buat produk baru
// Cek duplikat nama hanya di produk aktif
// ─────────────────────────────────────────────────────────────
func CreateProduct(c *gin.Context) {
	productName := c.PostForm("product_name")
	priceStr    := c.PostForm("price")
	category    := c.PostForm("category")
	stockStr    := c.PostForm("stock")

	price, _ := strconv.ParseFloat(priceStr, 64)
	stock, _ := strconv.Atoi(stockStr)

	// Cek duplikat nama hanya di produk aktif
	var existing models.Product
	if err := config.DB.
		Where("product_name = ? AND deleted_at IS NULL", productName).
		First(&existing).Error; err == nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "products_product_name_key: product name already exists"})
		return
	}

	imagePath := ""
	file, err := c.FormFile("image")
	if err == nil {
		if file.Size > 10*1024*1024 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Ukuran gambar maksimal 10MB"})
			return
		}
		uploadDir := "uploads/products"
		if _, err := os.Stat(uploadDir); os.IsNotExist(err) {
			os.MkdirAll(uploadDir, os.ModePerm)
		}
		ext      := filepath.Ext(file.Filename)
		cleanName := strings.ToLower(strings.ReplaceAll(productName, " ", "-"))
		filename  := fmt.Sprintf("%s%s", cleanName, ext)
		if err := c.SaveUploadedFile(file, filepath.Join(uploadDir, filename)); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal simpan gambar"})
			return
		}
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

// ─────────────────────────────────────────────────────────────
// PUT /products/:id  — update produk aktif
// ─────────────────────────────────────────────────────────────
func UpdateProduct(c *gin.Context) {
	id := c.Param("id")
	var product models.Product
	if err := config.DB.
		Where("id = ? AND deleted_at IS NULL", id).
		First(&product).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "Product not found"})
		return
	}

	productName := c.PostForm("product_name")
	priceStr    := c.PostForm("price")
	category    := c.PostForm("category")
	stockStr    := c.PostForm("stock")

	price, _ := strconv.ParseFloat(priceStr, 64)
	stock, _ := strconv.Atoi(stockStr)

	// Cek duplikat nama di produk aktif LAIN (bukan dirinya)
	var dup models.Product
	if err := config.DB.
		Where("product_name = ? AND deleted_at IS NULL AND id != ?", productName, product.ID).
		First(&dup).Error; err == nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "products_product_name_key: product name already exists"})
		return
	}

	imagePath := product.Image
	file, err := c.FormFile("image")
	if err == nil {
		if file.Size > 10*1024*1024 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Ukuran gambar maksimal 10MB"})
			return
		}
		uploadDir := "uploads/products"
		if _, err := os.Stat(uploadDir); os.IsNotExist(err) {
			os.MkdirAll(uploadDir, os.ModePerm)
		}
		ext      := filepath.Ext(file.Filename)
		cleanName := strings.ToLower(strings.ReplaceAll(productName, " ", "-"))
		filename  := fmt.Sprintf("%s%s", cleanName, ext)
		newPath   := filepath.Join(uploadDir, filename)
		if err := c.SaveUploadedFile(file, newPath); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal simpan gambar baru"})
			return
		}
		// Hapus gambar lama jika berbeda
		oldPath := resolveImagePath(product.Image)
		if oldPath != "" && oldPath != newPath {
			os.Remove(oldPath)
		}
		imagePath = filename
	}

	loc, _ := time.LoadLocation("Asia/Jakarta")
	now := time.Now().In(loc)

	if err := config.DB.Model(&product).Updates(map[string]interface{}{
		"product_name": productName,
		"image":        imagePath,
		"price":        price,
		"category":     category,
		"stock":        stock,
		"updated_at":   &now,
	}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	config.DB.Where("id = ? AND deleted_at IS NULL", id).First(&product)
	c.JSON(http.StatusOK, product)
}

// ─────────────────────────────────────────────────────────────
// DELETE /products/:id  — SOFT DELETE
//
// Set deleted_at = now()  →  produk tidak muncul di list.
// Tidak ada FK violation karena row tidak dihapus dari DB.
// Nama produk bisa dipakai lagi karena partial unique index
// hanya berlaku WHERE deleted_at IS NULL.
// ─────────────────────────────────────────────────────────────
func DeleteProduct(c *gin.Context) {
	id := c.Param("id")
	var product models.Product

	if err := config.DB.
		Where("id = ? AND deleted_at IS NULL", id).
		First(&product).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "Product not found"})
		return
	}

	loc, _ := time.LoadLocation("Asia/Jakarta")
	now := time.Now().In(loc)

	if err := config.DB.Model(&product).
		Update("deleted_at", &now).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menghapus produk: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Product deleted"})
}