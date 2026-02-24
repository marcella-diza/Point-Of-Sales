package main

import (
	"os"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	"backend/config"
	"backend/routes"
)

func main() {
	godotenv.Load()

	config.ConnectDB()

	r := gin.Default()

	routes.SetupRoutes(r)

	r.Run(":" + os.Getenv("PORT"))
}