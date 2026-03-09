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

	fmt.Println("Seeding 2000 Ordered Transactions...")

	var products []models.Product
	config.DB.Find(&products)

	if len(products) == 0 {
		fmt.Println("Run product seeder first.")
		return
	}

	rand.Seed(time.Now().UnixNano())

	startDate := time.Date(2025, 7, 1, 0, 0, 0, 0, time.UTC)
	endDate   := time.Date(2026, 3, 1, 0, 0, 0, 0, time.UTC)

	// Generate 2000 random datetime lalu sort ascending
	var dates []time.Time
	for i := 0; i < 2000; i++ {
		dates = append(dates, randomDateTime(startDate, endDate))
	}
	sort.Slice(dates, func(i, j int) bool {
		return dates[i].Before(dates[j])
	})

	for i := 1; i <= 2000; i++ {

		invoice := fmt.Sprintf("ORD-%d", i)

		db := config.DB.Begin()

		var subTotal float64
		var details []models.TransactionDetail

		itemCount := rand.Intn(4) + 1 // 1–4 item

		for j := 0; j < itemCount; j++ {
			product  := products[rand.Intn(len(products))]
			qty      := rand.Intn(4) + 1
			price    := float64(product.Price)
			itemSub  := price * float64(qty)
			subTotal += itemSub

			details = append(details, models.TransactionDetail{
				ProductID: product.ID,
				Qty:       qty,
				Price:     price,
				SubTotal:  itemSub,
			})
		}

		tax   := subTotal * 0.10
		total := subTotal + tax

		paymentMethod := randomPayment()

		var pay, change float64
		if paymentMethod == "qris" {
			// QRIS: bayar tepat sejumlah total, kembalian 0
			pay    = total
			change = 0
		} else {
			// Cash: bayar dibulatkan ke atas (kelipatan 1000 atau 5000)
			pay    = roundUpCash(total)
			change = pay - total
		}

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
			CreatedAt:     dates[i-1],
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

// roundUpCash membulatkan total ke atas menjadi kelipatan 1000 atau 5000
// agar kembalian lebih natural seperti transaksi kasir sungguhan
func roundUpCash(total float64) float64 {
	// Pilih unit pembulatan secara acak: 1000, 2000, 5000, atau 10000
	units := []float64{1000, 2000, 5000, 10000}
	unit  := units[rand.Intn(len(units))]
	rounded := (float64(int64(total/unit)) + 1) * unit
	return rounded
}

func randomCashierID() int64 {
	return int64(rand.Intn(3) + 3) // user id 3–5
}

func randomPayment() string {
	methods := []string{"cash", "qris"}
	return methods[rand.Intn(len(methods))]
}

func randomCustomer50() string {
	names := []string{
		"Bagus", "Rafael", "Andi", "Siti", "Dewi", "Budi", "Aldi", "Rina", "Fajar", "Nanda",
		"Putra", "Agus", "Tari", "Rizky", "Ilham", "Maya", "Zahra", "Indra", "Vina", "Dimas",
		"Reza", "Lina", "Yoga", "Anisa", "Ardi", "Salsa", "Bayu", "Nico", "Hendra", "Ayu",
		"Rafi", "Farah", "Iqbal", "Dian", "Raka", "Nabila", "Tegar", "Yuni", "Kevin", "Putri",
		"Gilang", "Intan", "Rony", "Aulia", "Fikri", "Wulan", "Joko", "Laras", "Yusuf", "Rizal",
	}
	return names[rand.Intn(len(names))]
}

func randomDateTime(start, end time.Time) time.Time {
	diff           := end.Sub(start)
	randomDuration := time.Duration(rand.Int63n(int64(diff)))
	randomDate     := start.Add(randomDuration)
	hour   := rand.Intn(13) + 10 // 10–22
	minute := rand.Intn(60)
	second := rand.Intn(60)
	return time.Date(
		randomDate.Year(), randomDate.Month(), randomDate.Day(),
		hour, minute, second, 0, time.UTC,
	)
}