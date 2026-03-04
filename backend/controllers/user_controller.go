package controllers

import (
	"net/http"
	"regexp"
	"strings"

	"backend/config"
	"backend/models"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

func GetUsers(c *gin.Context) {
	var users []models.User

	if err := config.DB.Find(&users).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, users)
}

func GetUserByID(c *gin.Context) {
	id := c.Param("id")
	var user models.User

	if err := config.DB.First(&user, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "User not found"})
		return
	}

	c.JSON(http.StatusOK, user)
}

func CreateUser(c *gin.Context) {
	var user models.User

	if err := c.ShouldBindJSON(&user); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Validate @gmail.com
	if !isValidGmail(user.Email) {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Email must use @gmail.com",
		})
		return
	}

	if !validatePassword(user.Password) {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Password minimal 8 karakter, mengandung huruf besar, huruf kecil, angka, dan simbol",
		})
		return
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(user.Password), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
		return
	}

	user.Password = string(hashedPassword)
	user.UpdatedAt = nil

	if err := config.DB.Create(&user).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	user.Password = ""
	c.JSON(http.StatusCreated, user)
}

func DeleteUser(c *gin.Context) {
	id := c.Param("id")
	var user models.User

	if err := config.DB.First(&user, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"message": "User not found"})
		return
	}

	if err := config.DB.Delete(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "User deleted"})
}

func UpdateUser(c *gin.Context) {
	id := c.Param("id")
	var user models.User

	if err := config.DB.First(&user, id).Error; err != nil {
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

	if req.UserName != "" {
		user.UserName = req.UserName
	}

	// Validate email if provided
	if req.Email != "" {
		if !isValidGmail(req.Email) {
			c.JSON(http.StatusBadRequest, gin.H{
				"error": "Email must use @gmail.com",
			})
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

	if err := config.DB.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	user.Password = ""
	c.JSON(http.StatusOK, user)
}

// ── Helpers ──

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