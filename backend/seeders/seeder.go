package seeders

import "fmt"

func RunSeeder(target string) {

	switch target {

	case "users":
		UserSeeder()

	case "products":
		ProductSeeder()

	case "all":
		UserSeeder()
		ProductSeeder()

	default:
		fmt.Println("Seeder not found")
	}
}