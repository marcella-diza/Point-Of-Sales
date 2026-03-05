package controllers

import (
	"net/http"
	"regexp"
	"strings"
	"time"

	"backend/config"
	"backend/models"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

// ─────────────────────────────────────────────────────────────
// GET /users  — hanya yang belum dihapus (deleted_at IS NULL)
// ─────────────────────────────────────────────────────────────
func GetUsers(c *gin.Context) {
	var users []models.User
	if err := config.DB.
		Where("deleted_at IS NULL").
		Order("created_at DESC, id DESC").
		Find(&users).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, users)
}

// ─────────────────────────────────────────────────────────────
// GET /users/:id  — hanya yang aktif
// ─────────────────────────────────────────────────────────────
func GetUserByID(c *gin.Context) {
	id := c.Param("id")
	var user models.User
	if err := config.DB.
		Where("id = ? AND deleted_at IS NULL", id).
		First(&user).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "User not found"})
		return
	}
	c.JSON(http.StatusOK, user)
}

// ─────────────────────────────────────────────────────────────
// POST /users  — buat user baru
// Cek duplikat username & email hanya di user aktif
// ─────────────────────────────────────────────────────────────
func CreateUser(c *gin.Context) {
	var user models.User
	if err := c.ShouldBindJSON(&user); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Validasi email @gmail.com
	if !isValidGmail(user.Email) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Email must use @gmail.com"})
		return
	}

	// Validasi kekuatan password
	if !validatePassword(user.Password) {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Password minimal 8 karakter, mengandung huruf besar, huruf kecil, angka, dan simbol",
		})
		return
	}

	// Cek duplikat username di user aktif
	var existing models.User
	if err := config.DB.
		Where("user_name = ? AND deleted_at IS NULL", user.UserName).
		First(&existing).Error; err == nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "users_user_name_key: username already exists"})
		return
	}

	// Cek duplikat email di user aktif
	if err := config.DB.
		Where("email = ? AND deleted_at IS NULL", user.Email).
		First(&existing).Error; err == nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "users_email_key: email already exists"})
		return
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(user.Password), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
		return
	}

	user.Password  = string(hashedPassword)
	user.UpdatedAt = nil
	user.DeletedAt = nil

	if err := config.DB.Create(&user).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	user.Password = ""
	c.JSON(http.StatusCreated, user)
}

// ─────────────────────────────────────────────────────────────
// PUT /users/:id  — update user aktif
// Cek duplikat username & email di user aktif LAIN
// ─────────────────────────────────────────────────────────────
func UpdateUser(c *gin.Context) {
	id := c.Param("id")
	var user models.User
	if err := config.DB.
		Where("id = ? AND deleted_at IS NULL", id).
		First(&user).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "User not found"})
		return
	}

	var req struct {
		UserName string `json:"user_name"`
		Email    string `json:"email"`
		Role     string `json:"role"`
		Password string `json:"password"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Cek duplikat username (di user aktif selain dirinya)
	if req.UserName != "" && req.UserName != user.UserName {
		var dup models.User
		if err := config.DB.
			Where("user_name = ? AND deleted_at IS NULL AND id != ?", req.UserName, user.ID).
			First(&dup).Error; err == nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "users_user_name_key: username already exists"})
			return
		}
		user.UserName = req.UserName
	}

	// Validasi & cek duplikat email
	if req.Email != "" && req.Email != user.Email {
		if !isValidGmail(req.Email) {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Email must use @gmail.com"})
			return
		}
		var dup models.User
		if err := config.DB.
			Where("email = ? AND deleted_at IS NULL AND id != ?", req.Email, user.ID).
			First(&dup).Error; err == nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "users_email_key: email already exists"})
			return
		}
		user.Email = req.Email
	}

	if req.Role != "" {
		user.Role = req.Role
	}

	if req.Password != "" {
		if !validatePassword(req.Password) {
			c.JSON(http.StatusBadRequest, gin.H{
				"error": "Password minimal 8 karakter, mengandung huruf besar, huruf kecil, angka, dan simbol",
			})
			return
		}
		hashedPassword, _ := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
		user.Password = string(hashedPassword)
	}

	loc, _ := time.LoadLocation("Asia/Jakarta")
	now := time.Now().In(loc)
	user.UpdatedAt = &now

	if err := config.DB.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	user.Password = ""
	c.JSON(http.StatusOK, user)
}

// ─────────────────────────────────────────────────────────────
// DELETE /users/:id  — SOFT DELETE
//
// Set deleted_at = now()  →  user tidak muncul di list.
// Riwayat transaksi tetap aman (FK ke users.id masih valid).
// Username & email yang dipakai user ini bisa digunakan lagi
// karena partial unique index hanya berlaku WHERE deleted_at IS NULL.
// ─────────────────────────────────────────────────────────────
func DeleteUser(c *gin.Context) {
	id := c.Param("id")
	var user models.User

	// Hanya izinkan hapus user yang masih aktif
	if err := config.DB.
		Where("id = ? AND deleted_at IS NULL", id).
		First(&user).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "User not found"})
		return
	}

	loc, _ := time.LoadLocation("Asia/Jakarta")
	now := time.Now().In(loc)

	// Soft delete: isi deleted_at saja, jangan hapus row
	if err := config.DB.Model(&user).
		Update("deleted_at", &now).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Gagal menghapus user: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "User deleted"})
}

// ── Helpers ──────────────────────────────────────────────────

func isValidGmail(email string) bool {
	email = strings.TrimSpace(email)
	matched, _ := regexp.MatchString(`(?i)^[a-zA-Z0-9._%+\-]+@gmail\.com$`, email)
	return matched
}

func validatePassword(password string) bool {
	if len(password) < 8 {
		return false
	}
	hasUpper  := regexp.MustCompile(`[A-Z]`).MatchString(password)
	hasLower  := regexp.MustCompile(`[a-z]`).MatchString(password)
	hasNumber := regexp.MustCompile(`[0-9]`).MatchString(password)
	hasSymbol := regexp.MustCompile(`[^A-Za-z0-9]`).MatchString(password)
	return hasUpper && hasLower && hasNumber && hasSymbol
}