package seeders

import "fmt"

func RunSeeder(target string) {

	switch target {

	case "users":
		UserSeeder()

	case "products":
		ProductSeeder()

	case "transactions":
		TransactionSeeder()

	case "all":
		UserSeeder()
		ProductSeeder()
		TransactionSeeder()

	default:
		fmt.Println("Seeder not found")
	}
}