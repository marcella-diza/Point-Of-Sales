package seeders

import (
	"fmt"
	"time"

	"golang.org/x/crypto/bcrypt"
	"backend/config"
	"backend/models"
)

func UserSeeder() {

	fmt.Println("Seeding Users...")

	// Urutan slice ini menentukan urutan tampil di tabel (index 0 = paling lama, index terakhir = paling baru)
	// Karena view diurutkan created_at DESC, user paling bawah di slice ini akan muncul di baris 1
	users := []struct {
		UserName string
		Email    string
		Password string
		Role     string
	}{
		{"Acel Rafa",     "acelrafael03@gmail.com",    "Cashier123*", "cashier"},
		{"Marcella Diza", "marcelladiza286@gmail.com", "Cashier123*", "cashier"},
		{"Cashier",       "cashier@gmail.com",         "Cashier123*", "cashier"},
		{"Rafael Dwiky",  "rafaeltamvan10@gmail.com",  "Admin123*",   "admin"},
		{"Admin",         "admin@gmail.com",           "Admin123*",   "admin"},
	}

	// Base time: semua user diberi selisih 1 detik agar created_at unik
	// Ini memastikan ORDER BY created_at DESC, id DESC bekerja deterministik
	baseTime := time.Now()

	for i, u := range users {
		var existing models.User
		err := config.DB.Where("email = ? AND deleted_at IS NULL", u.Email).First(&existing).Error
		if err == nil {
			fmt.Println("User already exists:", u.Email)
			continue
		}

		hashedPassword, _ := bcrypt.GenerateFromPassword([]byte(u.Password), bcrypt.DefaultCost)

		// Setiap user diberi created_at yang berbeda (selisih 1 detik per index)
		// Index lebih kecil = lebih lama → muncul lebih bawah di tabel
		createdAt := baseTime.Add(time.Duration(i) * time.Second)

		user := models.User{
			UserName:  u.UserName,
			Email:     u.Email,
			Password:  string(hashedPassword),
			Role:      u.Role,
			CreatedAt: createdAt,
		}

		config.DB.Create(&user)
		fmt.Println("Seeded:", u.Email)
	}
}