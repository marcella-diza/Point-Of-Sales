package controllers

import (
	"net/http"
	"time"

	"backend/config"
	"backend/models"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

// ─────────────────────────────────────────────────────────────
// Helper: ambil user ID dari JWT context
// ─────────────────────────────────────────────────────────────
func getAuthUserID(c *gin.Context) (int64, bool) {
	val, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return 0, false
	}
	switch v := val.(type) {
	case int64:
		return v, true
	case float64:
		return int64(v), true
	case int:
		return int64(v), true
	}
	c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token payload"})
	return 0, false
}

// ─────────────────────────────────────────────────────────────
// GET /api/profile
// ─────────────────────────────────────────────────────────────
func GetProfile(c *gin.Context) {
	userID, ok := getAuthUserID(c)
	if !ok {
		return
	}

	var user models.User
	if err := config.DB.
		Where("id = ? AND deleted_at IS NULL", userID).
		First(&user).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	user.Password = ""
	c.JSON(http.StatusOK, user)
}

// ─────────────────────────────────────────────────────────────
// PUT /api/profile
//
// Request body (semua opsional):
//
//	{
//	  "user_name":        "NamaBaru",
//	  "email":            "baru@gmail.com",
//	  "current_password": "OldPass123!",   // wajib jika ganti password
//	  "new_password":     "NewPass456@"
//	}
//
// ─────────────────────────────────────────────────────────────
func UpdateProfile(c *gin.Context) {
	userID, ok := getAuthUserID(c)
	if !ok {
		return
	}

	// FIX: Ambil user DENGAN password hash untuk keperluan verifikasi.
	// Gunakan Select("*") agar field password tidak di-omit oleh GORM
	// meskipun tag json memakai "omitempty".
	var user models.User
	if err := config.DB.
		Select("*").
		Where("id = ? AND deleted_at IS NULL", userID).
		First(&user).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	var req struct {
		UserName        string `json:"user_name"`
		Email           string `json:"email"`
		CurrentPassword string `json:"current_password"`
		NewPassword     string `json:"new_password"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	updates := map[string]interface{}{}

	// ── Update username ──────────────────────────────────────
	if req.UserName != "" && req.UserName != user.UserName {
		var dup models.User
		if err := config.DB.
			Where("user_name = ? AND deleted_at IS NULL AND id != ?", req.UserName, userID).
			First(&dup).Error; err == nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "users_user_name_key: username already exists"})
			return
		}
		updates["user_name"] = req.UserName
	}

	// ── Update email ─────────────────────────────────────────
	if req.Email != "" && req.Email != user.Email {
		if !isValidGmail(req.Email) {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Email must use @gmail.com"})
			return
		}
		var dup models.User
		if err := config.DB.
			Where("email = ? AND deleted_at IS NULL AND id != ?", req.Email, userID).
			First(&dup).Error; err == nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "users_email_key: email already in use"})
			return
		}
		updates["email"] = req.Email
	}

	// ── Update password ──────────────────────────────────────
	if req.NewPassword != "" {
		if req.CurrentPassword == "" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "current_password is required to change password"})
			return
		}

		// FIX: Pastikan user.Password berisi hash dari DB (bukan string kosong).
		// Jika kosong berarti query tidak mengambil kolom password — tangani error.
		if user.Password == "" {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load user credentials"})
			return
		}

		// Bandingkan plaintext current_password dengan bcrypt hash di DB
		if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(req.CurrentPassword)); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "current_password is incorrect"})
			return
		}

		// Validasi kekuatan password baru
		if !validatePassword(req.NewPassword) {
			c.JSON(http.StatusBadRequest, gin.H{
				"error": "Password minimal 8 karakter, mengandung huruf besar, huruf kecil, angka, dan simbol",
			})
			return
		}

		// Hash password baru dengan bcrypt
		hashed, err := bcrypt.GenerateFromPassword([]byte(req.NewPassword), bcrypt.DefaultCost)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
			return
		}
		updates["password"] = string(hashed)
	}

	// Tidak ada yang berubah
	if len(updates) == 0 {
		user.Password = ""
		c.JSON(http.StatusOK, user)
		return
	}

	// Tandai updated_at
	now := time.Now()
	updates["updated_at"] = &now

	// FIX: Gunakan Table() + Where() + Updates(map) agar GORM benar-benar
	// menjalankan UPDATE pada baris yang tepat tanpa mengacu struct (yang
	// bisa menyebabkan kondisi zero-value di-skip).
	if err := config.DB.
		Model(&models.User{}).
		Where("id = ? AND deleted_at IS NULL", userID).
		Updates(updates).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	// Ambil ulang data terbaru (tanpa password)
	var updated models.User
	if err := config.DB.
		Select("id, user_name, email, role, created_at, updated_at").
		Where("id = ? AND deleted_at IS NULL", userID).
		First(&updated).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to reload updated profile"})
		return
	}

	c.JSON(http.StatusOK, updated)
}