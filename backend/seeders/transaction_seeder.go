package seeders

import (
	"fmt"
	"math/rand"
	"sort"
	"time"

	"backend/config"
	"backend/models"
)

func TransactionSeeder() {

	fmt.Println("Seeding 1500 Ordered Transactions...")

	var products []models.Product
	config.DB.Find(&products)

	if len(products) == 0 {
		fmt.Println("Run product seeder first.")
		return
	}

	rand.Seed(time.Now().UnixNano())

	// 🔥 Range baru
	startDate := time.Date(2025, 7, 1, 0, 0, 0, 0, time.UTC)
	endDate := time.Date(2026, 2, 25, 0, 0, 0, 0, time.UTC)

	// 🔥 Generate 1500 random datetime
	var dates []time.Time
	for i := 0; i < 1500; i++ {
		dates = append(dates, randomDateTime(startDate, endDate))
	}

	// 🔥 Sort ascending supaya urut
	sort.Slice(dates, func(i, j int) bool {
		return dates[i].Before(dates[j])
	})

	for i := 1; i <= 1500; i++ {

		invoice := fmt.Sprintf("ORD-%d", i)

		db := config.DB.Begin()

		var subTotal float64
		var details []models.TransactionDetail

		itemCount := rand.Intn(4) + 1 // 1–4 item

		for j := 0; j < itemCount; j++ {

			product := products[rand.Intn(len(products))]
			qty := rand.Intn(4) + 1

			price := float64(product.Price)
			itemSub := price * float64(qty)

			subTotal += itemSub

			details = append(details, models.TransactionDetail{
				ProductID: product.ID,
				Qty:       qty,
				Price:     price,
				SubTotal:  itemSub,
			})
		}

		tax := subTotal * 0.10
		total := subTotal + tax

		paymentMethod := randomPayment()

		var pay float64
		if paymentMethod == "cash" {
			pay = total + float64(rand.Intn(20000))
		} else {
			pay = total
		}

		change := pay - total

		transaction := models.Transaction{
			InvoiceNumber: invoice,
			SubTotal:      subTotal,
			Tax:           tax,
			Total:         total,
			Pay:           pay,
			Return:        change,
			PaymentMethod: paymentMethod,
			CustomerName:  randomCustomer50(),
			UserID:        randomCashierID(),
			CreatedAt:     dates[i-1], // 🔥 tetap terurut
		}

		if err := db.Create(&transaction).Error; err != nil {
			db.Rollback()
			fmt.Println("Failed:", err)
			continue
		}

		for k := range details {
			details[k].TransactionID = transaction.ID
		}

		if err := db.Create(&details).Error; err != nil {
			db.Rollback()
			continue
		}

		db.Commit()

		if i%100 == 0 {
			fmt.Println("Seeded", i, "transactions...")
		}
	}

	fmt.Println("Seeding completed.")
}

func randomCashierID() int64 {
	return int64(rand.Intn(3) + 3) // 3–5
}

func randomPayment() string {
	methods := []string{"cash", "qris"}
	return methods[rand.Intn(len(methods))]
}

func randomCustomer50() string {
	names := []string{
		"Bagus","Rafael","Andi","Siti","Dewi","Budi","Aldi","Rina","Fajar","Nanda",
		"Putra","Agus","Tari","Rizky","Ilham","Maya","Zahra","Indra","Vina","Dimas",
		"Reza","Lina","Yoga","Anisa","Ardi","Salsa","Bayu","Nico","Hendra","Ayu",
		"Rafi","Farah","Iqbal","Dian","Raka","Nabila","Tegar","Yuni","Kevin","Putri",
		"Gilang","Intan","Rony","Aulia","Fikri","Wulan","Joko","Laras","Yusuf","Rizal",
	}
	return names[rand.Intn(len(names))]
}

func randomDateTime(start, end time.Time) time.Time {

	diff := end.Sub(start)
	randomDuration := time.Duration(rand.Int63n(int64(diff)))
	randomDate := start.Add(randomDuration)

	hour := rand.Intn(13) + 10 // 10–22
	minute := rand.Intn(60)
	second := rand.Intn(60)

	return time.Date(
		randomDate.Year(),
		randomDate.Month(),
		randomDate.Day(),
		hour,
		minute,
		second,
		0,
		time.UTC,
	)
}