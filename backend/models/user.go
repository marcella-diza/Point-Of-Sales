package models

import "time"

type User struct {
	ID       int64  `json:"id"        gorm:"primaryKey"`
	UserName string `json:"user_name" gorm:"not null"`
	Email    string `json:"email"     gorm:"not null"`
	Password string `json:"password,omitempty" gorm:"not null"`
	Role     string `json:"role"      gorm:"type:user_role_enum;not null"`

	ResetPasswordToken *string    `json:"reset_password_token" gorm:"column:reset_password_token"`
	ResetTokenExpires  *time.Time `json:"reset_token_expires"  gorm:"column:reset_token_expires"`
	TokenLogin         *string    `json:"token_login"          gorm:"column:token_login"`
	TokenLoginExpires  *time.Time `json:"token_login_expires"  gorm:"column:token_login_expires"`

	CreatedAt time.Time  `json:"created_at"`
	UpdatedAt *time.Time `json:"updated_at"  gorm:"autoUpdateTime:false"`
	DeletedAt *time.Time `json:"deleted_at"  gorm:"index"`
}