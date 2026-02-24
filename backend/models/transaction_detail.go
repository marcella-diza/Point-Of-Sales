package models

import "time"

type TransactionDetail struct {
	ID            int64     `json:"id" gorm:"primaryKey"`
	TransactionID int64     `json:"transaction_id"`
	ProductID     int64     `json:"product_id"`
	Qty           int       `json:"qty"`
	Price         float64   `json:"price"`
	SubTotal      float64   `json:"sub_total"`
	CreatedAt     time.Time `json:"created_at"`

	Product Product `json:"product" gorm:"foreignKey:ProductID"`
}