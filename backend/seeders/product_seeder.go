package seeders

import (
	"fmt"

	"backend/config"
	"backend/models"
)

func ProductSeeder() {

	fmt.Println("Seeding Products...")

	products := []models.Product{

		// --- Dessert ---
		{SKU: "DSRT-10", ProductName: "Pudding Coklat Vla Vanila", Price: 12000, Category: "dessert", Status: "limited", Stock: 25, Image: "pudding-coklat-vla-vanila.jpeg"},
		{SKU: "DSRT-9", ProductName: "Salad Buah Segar", Price: 20000, Category: "dessert", Status: "limited", Stock: 20, Image: "salad-buah-segar.jpeg"},
		{SKU: "DSRT-8", ProductName: "Es Krim Brownies", Price: 25000, Category: "dessert", Status: "limited", Stock: 15, Image: "es-krim-brownies.jpeg"},
		{SKU: "DSRT-7", ProductName: "Pancake Madu", Price: 18000, Category: "dessert", Status: "limited", Stock: 20, Image: "pancake-madu.jpeg"},
		{SKU: "DSRT-6", ProductName: "Mango Sticky Rice", Price: 25000, Category: "dessert", Status: "limited", Stock: 15, Image: "mango-sticky-rice.jpeg"},
		{SKU: "DSRT-5", ProductName: "Cheesecake Strawberry", Price: 30000, Category: "dessert", Status: "limited", Stock: 10, Image: "cheesecake-strawberry.jpeg"},
		{SKU: "DSRT-4", ProductName: "Klappertaart", Price: 22000, Category: "dessert", Status: "limited", Stock: 12, Image: "klappertaart.jpeg"},
		{SKU: "DSRT-3", ProductName: "Waffle Ice Cream", Price: 25000, Category: "dessert", Status: "limited", Stock: 15, Image: "waffle-ice-cream.jpeg"},
		{SKU: "DSRT-2", ProductName: "Tiramisu Cup", Price: 20000, Category: "dessert", Status: "unlimited", Stock: 18, Image: "tiramisu-cup.jpeg"},
		{SKU: "DSRT-1", ProductName: "Panna Cotta Blueberry", Price: 22000, Category: "dessert", Status: "limited", Stock: 15, Image: "panna-cotta-blueberry.jpeg"},

		// --- Snack ---
		{SKU: "SNCK-10", ProductName: "Keripik Singkong Pedas", Price: 10000, Category: "snack", Status: "limited", Stock: 50, Image: "keripik-singkong-pedas.jpeg"},
		{SKU: "SNCK-9", ProductName: "Pisang Goreng Keju", Price: 12000, Category: "snack", Status: "limited", Stock: 30, Image: "pisang-goreng-keju.jpeg"},
		{SKU: "SNCK-8", ProductName: "Cireng Bumbu Rujak", Price: 10000, Category: "snack", Status: "limited", Stock: 40, Image: "cireng-bumbu-rujak.jpeg"},
		{SKU: "SNCK-7", ProductName: "Kentang Goreng", Price: 15000, Category: "snack", Status: "limited", Stock: 50, Image: "kentang-goreng.jpeg"},
		{SKU: "SNCK-6", ProductName: "Bakwan Sayur", Price: 5000, Category: "snack", Status: "limited", Stock: 60, Image: "bakwan-sayur.jpeg"},
		{SKU: "SNCK-5", ProductName: "Tahu Bakso", Price: 15000, Category: "snack", Status: "limited", Stock: 35, Image: "tahu-bakso.jpeg"},
		{SKU: "SNCK-4", ProductName: "Makaroni Telur", Price: 8000, Category: "snack", Status: "limited", Stock: 45, Image: "makaroni-telur.jpeg"},
		{SKU: "SNCK-3", ProductName: "Kue Cubit", Price: 10000, Category: "snack", Status: "unlimited", Stock: 25, Image: "kue-cubit.jpeg"},
		{SKU: "SNCK-2", ProductName: "Martabak Telur Mini", Price: 15000, Category: "snack", Status: "limited", Stock: 30, Image: "martabak-telur-mini.jpeg"},
		{SKU: "SNCK-1", ProductName: "Siomay Bandung", Price: 18000, Category: "snack", Status: "limited", Stock: 40, Image: "siomay-bandung.jpeg"},

		// --- Drink ---
		{SKU: "DRNK-10", ProductName: "Es Teh Manis", Price: 5000, Category: "drink", Status: "limited", Stock: 100, Image: "es-teh-manis.jpeg"},
		{SKU: "DRNK-9", ProductName: "Es Jeruk Peras", Price: 8000, Category: "drink", Status: "limited", Stock: 50, Image: "es-jeruk-peras.jpeg"},
		{SKU: "DRNK-8", ProductName: "Kopi Susu Gula Aren", Price: 15000, Category: "drink", Status: "limited", Stock: 40, Image: "kopi-susu-gula-aren.jpeg"},
		{SKU: "DRNK-7", ProductName: "Jus Alpukat Kocok", Price: 18000, Category: "drink", Status: "limited", Stock: 30, Image: "jus-alpukat-kocok.jpeg"},
		{SKU: "DRNK-6", ProductName: "Lemon Tea", Price: 10000, Category: "drink", Status: "limited", Stock: 40, Image: "lemon-tea.jpeg"},
		{SKU: "DRNK-5", ProductName: "Soda Gembira", Price: 12000, Category: "drink", Status: "limited", Stock: 25, Image: "soda-gembira.jpeg"},
		{SKU: "DRNK-4", ProductName: "Thai Tea Original", Price: 13000, Category: "drink", Status: "limited", Stock: 45, Image: "thai-tea-original.jpeg"},
		{SKU: "DRNK-3", ProductName: "Air Mineral Dingin", Price: 4000, Category: "drink", Status: "unlimited", Stock: 80, Image: "air-mineral-dingin.jpeg"},
		{SKU: "DRNK-2", ProductName: "Wedang Jahe", Price: 7000, Category: "drink", Status: "limited", Stock: 20, Image: "wedang-jahe.jpeg"},
		{SKU: "DRNK-1", ProductName: "Strawberry Smoothie", Price: 22000, Category: "drink", Status: "limited", Stock: 15, Image: "strawberry-smoothie.jpeg"},

		// --- Food ---
		{SKU: "FOOD-10", ProductName: "Nasi Goreng Spesial", Price: 25000, Category: "food", Status: "limited", Stock: 50, Image: "nasi-goreng-spesial.jpeg"},
		{SKU: "FOOD-9", ProductName: "Sate Ayam Madura", Price: 30000, Category: "food", Status: "limited", Stock: 40, Image: "sate-ayam-madura.jpeg"},
		{SKU: "FOOD-8", ProductName: "Bakso Sapi Urat", Price: 22000, Category: "food", Status: "limited", Stock: 60, Image: "bakso-sapi-urat.jpeg"},
		{SKU: "FOOD-7", ProductName: "Mie Ayam Pangsit", Price: 18000, Category: "food", Status: "limited", Stock: 45, Image: "mie-ayam-pangsit.jpeg"},
		{SKU: "FOOD-6", ProductName: "Rendang Daging", Price: 35000, Category: "food", Status: "limited", Stock: 30, Image: "rendang-daging.jpeg"},
		{SKU: "FOOD-5", ProductName: "Gado Gado", Price: 15000, Category: "food", Status: "unlimited", Stock: 25, Image: "gado-gado.jpeg"},
		{SKU: "FOOD-4", ProductName: "Soto Ayam Lamongan", Price: 20000, Category: "food", Status: "limited", Stock: 35, Image: "soto-ayam-lamongan.jpeg"},
		{SKU: "FOOD-3", ProductName: "Ayam Geprek Level", Price: 17000, Category: "food", Status: "limited", Stock: 70, Image: "ayam-geprek-level.jpeg"},
		{SKU: "FOOD-2", ProductName: "Nasi Uduk Ayam Bakar", Price: 28000, Category: "food", Status: "limited", Stock: 20, Image: "nasi-uduk-ayam-bakar.jpeg"},
		{SKU: "FOOD-1", ProductName: "Nasi Kuning Komplit", Price: 20000, Category: "food", Status: "limited", Stock: 25, Image: "nasi-kuning-komplit.jpeg"},
	}

	for _, p := range products {
		var existing models.Product
		err := config.DB.Where("product_name = ?", p.ProductName).First(&existing).Error
		if err == nil {
			fmt.Println("Product already exists:", p.ProductName)
			continue
		}

		config.DB.Create(&p)
		fmt.Println("Seeded:", p.ProductName)
	}
}