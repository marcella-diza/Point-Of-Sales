package seeders

import (
	"fmt"

	"golang.org/x/crypto/bcrypt"
	"backend/config"
	"backend/models"
)

func UserSeeder() {

	fmt.Println("Seeding Users...")

	users := []struct {
		UserName string
		Email    string
		Password string
		Role     string
	}{
		{"Admin", "admin@gmail.com", "Admin123*", "admin"},
		{"Rafael Dwiky", "rafaeltamvan10@gmail.com", "Admin123*", "admin"},
		{"Cashier", "cashier@gmail.com", "Cashier123*", "cashier"},
		{"Marcella Diza", "marcelladiza286@gmail.com", "Cashier123*", "cashier"},
		{"Acel Rafa", "acelrafael03@gmail.com", "Cashier123*", "cashier"},
	}

	for _, u := range users {

		var existing models.User
		err := config.DB.Where("email = ?", u.Email).First(&existing).Error
		if err == nil {
			fmt.Println("User already exists:", u.Email)
			continue
		}

		hashedPassword, _ := bcrypt.GenerateFromPassword([]byte(u.Password), bcrypt.DefaultCost)

		user := models.User{
			UserName: u.UserName,
			Email:    u.Email,
			Password: string(hashedPassword),
			Role:     u.Role,
		}

		config.DB.Create(&user)
		fmt.Println("Seeded:", u.Email)
	}
}