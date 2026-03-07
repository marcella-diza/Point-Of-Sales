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

// allowedImageExts: semua format gambar yang diterima
var allowedImageExts = map[string]bool{
	".jpg":  true,
	".jpeg": true,
	".png":  true,
	".gif":  true,
	".webp": true,
	".bmp":  true,
	".tiff": true,
	".tif":  true,
	".svg":  true,
	".ico":  true,
	".avif": true,
	".heic": true,
	".heif": true,
}

func isAllowedImage(filename string) bool {
	ext := strings.ToLower(filepath.Ext(filename))
	return allowedImageExts[ext]
}

func removeOldImages(uploadDir, cleanProductName, keepFile string) {
	for ext := range allowedImageExts {
		candidate := filepath.Join(uploadDir, cleanProductName+ext)
		if candidate != keepFile {
			os.Remove(candidate)
		}
	}
}

// categoryPrefix: mapping category → prefix SKU
var categoryPrefix = map[string]string{
	"food":    "FOOD",
	"drink":   "DRNK",
	"snack":   "SNCK",
	"dessert": "DSRT",
}

// generateSKU: buat SKU otomatis berdasarkan category
// Format: PREFIX-N  (N = max existing number + 1)
func generateSKU(category string) (string, error) {
	prefix, ok := categoryPrefix[strings.ToLower(category)]
	if !ok {
		prefix = "PROD"
	}

	// Ambil semua SKU yang diawali prefix ini (termasuk yang sudah di-soft-delete
	// agar nomor tidak terpakai ulang)
	var skus []string
	config.DB.Model(&models.Product{}).
		Where("sku LIKE ?", prefix+"-%").
		Pluck("sku", &skus)

	maxNum := 0
	for _, sku := range skus {
		// SKU format: PREFIX-N
		parts := strings.SplitN(sku, "-", 2)
		if len(parts) == 2 {
			n, err := strconv.Atoi(parts[1])
			if err == nil && n > maxNum {
				maxNum = n
			}
		}
	}

	candidate := fmt.Sprintf("%s-%d", prefix, maxNum+1)

	// Pastikan tidak collision (meskipun sangat kecil kemungkinannya)
	var count int64
	config.DB.Model(&models.Product{}).
		Where("sku = ?", candidate).
		Count(&count)
	if count > 0 {
		// Fallback: cari nomor berikutnya yang benar-benar kosong
		for i := maxNum + 2; i < maxNum+1000; i++ {
			candidate = fmt.Sprintf("%s-%d", prefix, i)
			config.DB.Model(&models.Product{}).Where("sku = ?", candidate).Count(&count)
			if count == 0 {
				break
			}
		}
	}

	return candidate, nil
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
// GET /products/:id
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
// GET /products/next-sku?category=food
// Kembalikan SKU berikutnya untuk category tertentu (preview di frontend)
// ─────────────────────────────────────────────────────────────
func GetNextSKU(c *gin.Context) {
	category := strings.ToLower(c.Query("category"))
	if category == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "category is required"})
		return
	}
	sku, err := generateSKU(category)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"sku": sku})
}

// ─────────────────────────────────────────────────────────────
// POST /products  — buat produk baru
// ─────────────────────────────────────────────────────────────
func CreateProduct(c *gin.Context) {
	productName := c.PostForm("product_name")
	priceStr    := c.PostForm("price")
	category    := strings.ToLower(c.PostForm("category"))
	stockStr    := c.PostForm("stock")
	status      := strings.ToLower(c.PostForm("status"))

	// Default status
	if status == "" {
		status = "unlimited"
	}
	// Validasi enum status
	if status != "limited" && status != "unlimited" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "status harus 'limited' atau 'unlimited'"})
		return
	}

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

	// Auto-generate SKU berdasarkan category
	sku, err := generateSKU(category)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal generate SKU"})
		return
	}

	imagePath := ""
	file, err := c.FormFile("image")
	if err == nil {
		if file.Size > 10*1024*1024 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Ukuran gambar maksimal 10MB"})
			return
		}
		if !isAllowedImage(file.Filename) {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Format gambar tidak didukung"})
			return
		}
		uploadDir := "uploads/products"
		os.MkdirAll(uploadDir, os.ModePerm)
		ext       := strings.ToLower(filepath.Ext(file.Filename))
		cleanName := strings.ToLower(strings.ReplaceAll(productName, " ", "-"))
		filename  := fmt.Sprintf("%s%s", cleanName, ext)
		fullPath  := filepath.Join(uploadDir, filename)
		if err := c.SaveUploadedFile(file, fullPath); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal simpan gambar"})
			return
		}
		removeOldImages(uploadDir, cleanName, fullPath)
		imagePath = filename
	}

	product := models.Product{
		SKU:         sku,
		ProductName: productName,
		Image:       imagePath,
		Price:       price,
		Category:    category,
		Status:      status,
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
	category    := strings.ToLower(c.PostForm("category"))
	stockStr    := c.PostForm("stock")
	status      := strings.ToLower(c.PostForm("status"))

	// Default & validasi status
	if status == "" {
		status = product.Status // pertahankan status lama jika tidak dikirim
	}
	if status != "limited" && status != "unlimited" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "status harus 'limited' atau 'unlimited'"})
		return
	}

	price, _ := strconv.ParseFloat(priceStr, 64)
	stock, _ := strconv.Atoi(stockStr)

	// Cek duplikat nama di produk aktif LAIN
	var dup models.Product
	if err := config.DB.
		Where("product_name = ? AND deleted_at IS NULL AND id != ?", productName, product.ID).
		First(&dup).Error; err == nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "products_product_name_key: product name already exists"})
		return
	}

	// SKU tidak berubah saat update — tetap pakai SKU lama
	imagePath := product.Image
	file, err := c.FormFile("image")
	if err == nil {
		if file.Size > 10*1024*1024 {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Ukuran gambar maksimal 10MB"})
			return
		}
		if !isAllowedImage(file.Filename) {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Format gambar tidak didukung"})
			return
		}
		uploadDir := "uploads/products"
		os.MkdirAll(uploadDir, os.ModePerm)
		ext       := strings.ToLower(filepath.Ext(file.Filename))
		cleanName := strings.ToLower(strings.ReplaceAll(productName, " ", "-"))
		filename  := fmt.Sprintf("%s%s", cleanName, ext)
		newPath   := filepath.Join(uploadDir, filename)
		if err := c.SaveUploadedFile(file, newPath); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal simpan gambar baru"})
			return
		}
		removeOldImages(uploadDir, cleanName, newPath)
		imagePath = filename
	}

	loc, _ := time.LoadLocation("Asia/Jakarta")
	now := time.Now().In(loc)

	if err := config.DB.Model(&product).Updates(map[string]interface{}{
		"product_name": productName,
		"image":        imagePath,
		"price":        price,
		"category":     category,
		"status":       status,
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

	if product.Image != "" {
		imgPath := product.Image
		if !strings.Contains(imgPath, "/") && !strings.Contains(imgPath, string(os.PathSeparator)) {
			imgPath = filepath.Join("uploads", "products", imgPath)
		} else {
			imgPath = strings.TrimPrefix(imgPath, "/")
		}
		os.Remove(imgPath)
	}

	c.JSON(http.StatusOK, gin.H{"message": "Product deleted"})
}