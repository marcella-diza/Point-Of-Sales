package utils

import (
	"fmt"
	"os"
	"strconv"

	"gopkg.in/gomail.v2"
)

func SendOTPEmail(to string, otp string) error {

	m := gomail.NewMessage()
	m.SetHeader("From", os.Getenv("SMTP_FROM"))
	m.SetHeader("To", to)
	m.SetHeader("Subject", "Reset Password OTP")

	body := fmt.Sprintf(`
		<h2>Reset Password - POS Antigravity</h2>
		<p>Your OTP Code:</p>
		<h1 style="color:#2E86C1;">%s</h1>
		<p>This code expires in 10 minutes.</p>
	`, otp)

	m.SetBody("text/html", body)

	port, _ := strconv.Atoi(os.Getenv("SMTP_PORT"))

	d := gomail.NewDialer(
		os.Getenv("SMTP_HOST"),
		port,
		os.Getenv("SMTP_USERNAME"),
		os.Getenv("SMTP_PASSWORD"),
	)

	return d.DialAndSend(m)
}