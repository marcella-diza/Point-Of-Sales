package models

import "time"

type Transaction struct {
	ID            int64      `json:"id" gorm:"primaryKey"`
	InvoiceNumber string     `json:"invoice_number" gorm:"unique;not null"`
	SubTotal      float64    `json:"sub_total"`
	Tax           float64    `json:"tax"`
	Total         float64    `json:"total"`
	Pay           float64    `json:"pay"`
	Return        float64    `json:"return"`
	PaymentMethod string     `json:"payment_method" gorm:"type:payment_method_enum"`
	CustomerName  string     `json:"customer_name"`
	UserID        int64      `json:"user_id"`
	CreatedAt     time.Time  `json:"created_at"`

	TransactionDetails []TransactionDetail `json:"transaction_details" gorm:"foreignKey:TransactionID"`
	User               User                `json:"user" gorm:"foreignKey:UserID"`
}