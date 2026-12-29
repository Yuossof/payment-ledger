package email

import (
	"log"
	"os"

	"github.com/resend/resend-go/v4"
)

type EmailService struct {
	client *resend.Client
}

func NewEmailService() *EmailService {
	resendAPIKey := os.Getenv("RESEND_API_KEY")
	client := resend.NewClient(resendAPIKey)
	return &EmailService{
		client: client,
	}
}

func (s *EmailService) SendMail(email, subject, body string) error {
	params := &resend.SendEmailRequest{
		From:    "Acme <onboarding@resend.dev>",
		To:      []string{email},
		Html:    body,
		Subject: subject,
	}

	sent, err := s.client.Emails.Send(params)
	if err != nil {
		return err
	}

	log.Println("Email sent:", sent.Id)
	return nil
}
