package utils

import (
	"fmt"
	"log"
	"os"
	"strconv"

	"gopkg.in/gomail.v2"
)

// smtpConfig menyimpan konfigurasi satu SMTP server
type smtpConfig struct {
	host     string
	port     int
	username string
	password string
	label    string // untuk logging
}

// SendOTPEmail mengirim OTP ke dua SMTP sekaligus:
// 1. Mailtrap  — untuk monitoring/testing
// 2. Gmail     — untuk pengiriman ke email asli penerima
//
// Jika salah satu gagal, error dicatat di log tapi tidak
// menghentikan pengiriman ke server lainnya.
// Fungsi return error hanya jika KEDUA server gagal.
func SendOTPEmail(to string, otp string) error {
	body := fmt.Sprintf(`
<!DOCTYPE html>
<html>
<body style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
  <h2 style="color: #1e293b;">Reset Password - POS Antigravity</h2>
  <p style="color: #475569;">Gunakan kode OTP berikut untuk mereset password kamu:</p>
  <div style="background:#f1f5f9; border-radius:8px; padding:20px; text-align:center; margin:24px 0;">
    <h1 style="color:#2E86C1; letter-spacing:8px; margin:0;">%s</h1>
  </div>
  <p style="color:#94a3b8; font-size:13px;">Kode ini berlaku selama <strong>10 menit</strong>.</p>
  <p style="color:#94a3b8; font-size:13px;">Jika kamu tidak meminta reset password, abaikan email ini.</p>
</body>
</html>
	`, otp)

	// ── Daftar SMTP yang akan dikirimi ──────────────────────────
	mailtrapPort, _ := strconv.Atoi(os.Getenv("MAILTRAP_PORT"))
	gmailPort, _    := strconv.Atoi(os.Getenv("GMAIL_PORT"))

	servers := []smtpConfig{
		{
			label:    "Mailtrap",
			host:     os.Getenv("MAILTRAP_HOST"),
			port:     mailtrapPort,
			username: os.Getenv("MAILTRAP_USERNAME"),
			password: os.Getenv("MAILTRAP_PASSWORD"),
		},
		{
			label:    "Gmail",
			host:     os.Getenv("GMAIL_HOST"),
			port:     gmailPort,
			username: os.Getenv("GMAIL_USERNAME"),
			password: os.Getenv("GMAIL_PASSWORD"),
		},
	}

	var lastErr error
	successCount := 0

	for _, srv := range servers {
		// Skip jika konfigurasi kosong
		if srv.host == "" || srv.username == "" || srv.password == "" {
			log.Printf("[Email] %s: konfigurasi tidak lengkap, dilewati\n", srv.label)
			continue
		}

		m := gomail.NewMessage()
		m.SetHeader("From", os.Getenv("SMTP_FROM"))
		m.SetHeader("To", to)
		m.SetHeader("Subject", "Reset Password OTP - POS Antigravity")
		m.SetBody("text/html", body)

		d := gomail.NewDialer(srv.host, srv.port, srv.username, srv.password)

		if err := d.DialAndSend(m); err != nil {
			log.Printf("[Email] %s: gagal kirim ke %s → %v\n", srv.label, to, err)
			lastErr = err
		} else {
			log.Printf("[Email] %s: berhasil kirim ke %s\n", srv.label, to)
			successCount++
		}
	}

	// Return error hanya jika tidak ada satupun yang berhasil
	if successCount == 0 {
		if lastErr != nil {
			return fmt.Errorf("semua SMTP gagal: %w", lastErr)
		}
		return fmt.Errorf("tidak ada SMTP yang dikonfigurasi")
	}

	return nil
}