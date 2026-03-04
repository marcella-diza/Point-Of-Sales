package models

import "time"

type Product struct {
	ID          int64      `json:"id"           gorm:"primaryKey"`
	ProductName string     `json:"product_name" gorm:"not null"`
	Image       string     `json:"image"`
	Price       float64    `json:"price"`
	Category    string     `json:"category"     gorm:"type:product_category_enum"`
	Stock       int        `json:"stock"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   *time.Time `json:"updated_at"   gorm:"autoUpdateTime:false"`
	DeletedAt   *time.Time `json:"deleted_at"   gorm:"index"`
}