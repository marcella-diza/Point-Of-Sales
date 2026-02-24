package models

import "time"

type User struct {
	ID        int64      `json:"id" gorm:"primaryKey"`
	UserName  string     `json:"user_name" gorm:"unique;not null"`
	Email     string     `json:"email" gorm:"unique;not null"`
	Password  string     `json:"password,omitempty" gorm:"not null"`
	Role      string     `json:"role" gorm:"type:user_role_enum;not null"`
	CreatedAt time.Time  `json:"created_at"`
	UpdatedAt *time.Time `json:"updated_at" gorm:"autoUpdateTime:false"`
}