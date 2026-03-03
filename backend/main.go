package main

import (
	"os"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"

	"backend/config"
	"backend/database"
	"backend/routes"
	"backend/seeders"
)

func main() {
	godotenv.Load()
	config.ConnectDB()

	// 🔥 Cek apakah mau jalankan migration
	if len(os.Args) > 1 && os.Args[1] == "migrate" {
		database.RunMigration()
		return
	}

	// 🔥 Cek apakah mau jalankan seeder
	if len(os.Args) > 1 && os.Args[1] == "seed" {

		if len(os.Args) > 2 {
			seeders.RunSeeder(os.Args[2])
		} else {
			seeders.RunSeeder("all")
		}

		return // 🔥 penting supaya server tidak jalan
	}

	// 🚀 Jalankan server normal
	r := gin.Default()

	// CORS Middleware
	r.Use(func(c *gin.Context) {
		origin := c.Request.Header.Get("Origin")
		if origin == "" {
			origin = "*"
		}
		c.Writer.Header().Set("Access-Control-Allow-Origin", origin)
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, DELETE")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	})

	routes.SetupRoutes(r)
	r.Static("/uploads", "./uploads")
	r.Run("0.0.0.0:8080")
}