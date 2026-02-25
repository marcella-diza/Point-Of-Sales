package database

import (
	"fmt"
	"log"
	"os"
	"path/filepath"

	"backend/config"
)

func RunMigration() {
	migrationPath := "database/migrations/20260225_init_schema.sql"
	
	content, err := os.ReadFile(migrationPath)
	if err != nil {
		migrationPath = filepath.Join("backend", migrationPath) // Try with backend prefix if run from root
		content, err = os.ReadFile(migrationPath)
		if err != nil {
			log.Fatal("Gagal membaca file migration: ", err)
		}
	}

	fmt.Println("Running migration...")

	// Execute the raw SQL
	err = config.DB.Exec(string(content)).Error
	if err != nil {
		log.Fatal("Gagal eksekusi migration: ", err)
	}

	fmt.Println("Migration success!")
}
