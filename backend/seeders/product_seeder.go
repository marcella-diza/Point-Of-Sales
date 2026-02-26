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
    {ProductName: "Pudding Coklat Vla Vanila", Price: 12000, Category: "dessert", Stock: 25, Image: "pudding-coklat-vla-vanila.jpeg"},
    {ProductName: "Salad Buah Segar", Price: 20000, Category: "dessert", Stock: 20, Image: "salad-buah-segar.jpeg"},
    {ProductName: "Es Krim Brownies", Price: 25000, Category: "dessert", Stock: 15, Image: "es-krim-brownies.jpeg"},
    {ProductName: "Pancake Madu", Price: 18000, Category: "dessert", Stock: 20, Image: "pancake-madu.jpeg"},
    {ProductName: "Mango Sticky Rice", Price: 25000, Category: "dessert", Stock: 15, Image: "mango-sticky-rice.jpeg"},
    {ProductName: "Cheesecake Strawberry", Price: 30000, Category: "dessert", Stock: 10, Image: "cheesecake-strawberry.jpeg"},
    {ProductName: "Klappertaart", Price: 22000, Category: "dessert", Stock: 12, Image: "klappertaart.jpeg"},
    {ProductName: "Waffle Ice Cream", Price: 25000, Category: "dessert", Stock: 15, Image: "waffle-ice-cream.jpeg"},
    {ProductName: "Tiramisu Cup", Price: 20000, Category: "dessert", Stock: 18, Image: "tiramisu-cup.jpeg"},
    {ProductName: "Panna Cotta Blueberry", Price: 22000, Category: "dessert", Stock: 15, Image: "panna-cotta-blueberry.jpeg"},

    // --- Snack ---
    {ProductName: "Keripik Singkong Pedas", Price: 10000, Category: "snack", Stock: 50, Image: "keripik-singkong-pedas.jpeg"},
    {ProductName: "Pisang Goreng Keju", Price: 12000, Category: "snack", Stock: 30, Image: "pisang-goreng-keju.jpeg"},
    {ProductName: "Cireng Bumbu Rujak", Price: 10000, Category: "snack", Stock: 40, Image: "cireng-bumbu-rujak.jpeg"},
    {ProductName: "Kentang Goreng", Price: 15000, Category: "snack", Stock: 50, Image: "kentang-goreng.jpeg"},
    {ProductName: "Bakwan Sayur", Price: 5000, Category: "snack", Stock: 60, Image: "bakwan-sayur.jpeg"},
    {ProductName: "Tahu Bakso", Price: 15000, Category: "snack", Stock: 35, Image: "tahu-bakso.jpeg"},
    {ProductName: "Makaroni Telur", Price: 8000, Category: "snack", Stock: 45, Image: "makaroni-telur.jpeg"},
    {ProductName: "Kue Cubit", Price: 10000, Category: "snack", Stock: 25, Image: "kue-cubit.jpeg"},
    {ProductName: "Martabak Telur Mini", Price: 15000, Category: "snack", Stock: 30, Image: "martabak-telur-mini.jpeg"},
    {ProductName: "Siomay Bandung", Price: 18000, Category: "snack", Stock: 40, Image: "siomay-bandung.jpeg"},

    // --- Drink ---
    {ProductName: "Es Teh Manis", Price: 5000, Category: "drink", Stock: 100, Image: "es-teh-manis.jpeg"},
    {ProductName: "Es Jeruk Peras", Price: 8000, Category: "drink", Stock: 50, Image: "es-jeruk-peras.jpeg"},
    {ProductName: "Kopi Susu Gula Aren", Price: 15000, Category: "drink", Stock: 40, Image: "kopi-susu-gula-aren.jpeg"},
    {ProductName: "Jus Alpukat Kocok", Price: 18000, Category: "drink", Stock: 30, Image: "jus-alpukat-kocok.jpeg"},
    {ProductName: "Lemon Tea", Price: 10000, Category: "drink", Stock: 40, Image: "lemon-tea.jpeg"},
    {ProductName: "Soda Gembira", Price: 12000, Category: "drink", Stock: 25, Image: "soda-gembira.jpeg"},
    {ProductName: "Thai Tea Original", Price: 13000, Category: "drink", Stock: 45, Image: "thai-tea-original.jpeg"},
    {ProductName: "Air Mineral Dingin", Price: 4000, Category: "drink", Stock: 80, Image: "air-mineral-dingin.jpeg"},
    {ProductName: "Wedang Jahe", Price: 7000, Category: "drink", Stock: 20, Image: "wedang-jahe.jpeg"},
    {ProductName: "Strawberry Smoothie", Price: 22000, Category: "drink", Stock: 15, Image: "strawberry-smoothie.jpeg"},

    // --- Food ---
    {ProductName: "Nasi Goreng Spesial", Price: 25000, Category: "food", Stock: 50, Image: "nasi-goreng-spesial.jpeg"},
    {ProductName: "Sate Ayam Madura", Price: 30000, Category: "food", Stock: 40, Image: "sate-ayam-madura.jpeg"},
    {ProductName: "Bakso Sapi Urat", Price: 22000, Category: "food", Stock: 60, Image: "bakso-sapi-urat.jpeg"},
    {ProductName: "Mie Ayam Pangsit", Price: 18000, Category: "food", Stock: 45, Image: "mie-ayam-pangsit.jpeg"},
    {ProductName: "Rendang Daging", Price: 35000, Category: "food", Stock: 30, Image: "rendang-daging.jpeg"},
    {ProductName: "Gado Gado", Price: 15000, Category: "food", Stock: 25, Image: "gado-gado.jpeg"},
    {ProductName: "Soto Ayam Lamongan", Price: 20000, Category: "food", Stock: 35, Image: "soto-ayam-lamongan.jpeg"},
    {ProductName: "Ayam Geprek Level", Price: 17000, Category: "food", Stock: 70, Image: "ayam-geprek-level.jpeg"},
    {ProductName: "Nasi Uduk Ayam Bakar", Price: 28000, Category: "food", Stock: 20, Image: "nasi-uduk-ayam-bakar.jpeg"},
    {ProductName: "Nasi Kuning Komplit", Price: 20000, Category: "food", Stock: 25, Image: "nasi-kuning-komplit.jpeg"},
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