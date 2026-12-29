package events

import (
	"context"
	"encoding/json"

	rabbitmq "github.com/Yuossof/internal/infra/rabbitMQ"
	"github.com/Yuossof/internal/services/email"
	"github.com/rabbitmq/amqp091-go"
)

type EventsWorker struct {
	rabbitCh     *amqp091.Channel
	emailService *email.EmailService
}

func NewEventsWorker(
	rabbit *rabbitmq.RabbitMQ,
	emailService *email.EmailService,
) (*EventsWorker, error) {
	channel, err := rabbit.Conn.Channel()
	if err != nil {
		return nil, err
	}

	return &EventsWorker{
		rabbitCh:     channel,
		emailService: emailService,
	}, nil
}

func (w *EventsWorker) Run(ctx context.Context) error {

	_, err := w.rabbitCh.QueueDeclare(
		"rabbitmq_queue", // queue name
		true,             // durable
		false,            // delete when unused
		false,            // exclusive
		false,            // no-wait
		nil,              // arguments
	)

	if err != nil {
		return err
	}

	msgs, err := w.rabbitCh.Consume(
		"rabbitmq_queue", // Queue name
		"",               // Consumer name
		false,            // Auto ACK
		false,            // Exclusive
		false,            // No local
		false,            // No wait
		nil,              // Arguments
	)
	if err != nil {
		return err
	}

	for {
		select {
		case <-ctx.Done():
			return ctx.Err()

		case msg, ok := <-msgs:
			if !ok {
				return nil
			}

			// Process message
			err := w.handleMessage(msg.Body)
			if err != nil {
				msg.Nack(false, true)
				continue
			}

			msg.Ack(false)
		}
	}
}

type MessageBody struct {
	ID          string
	EventType   string
	Payload     string
	PayloadType string
	RetryCount  int
}

func (w *EventsWorker) handleMessage(body []byte) error {
	var messageBody MessageBody
	err := json.Unmarshal(body, &messageBody)
	if err != nil {
		return err
	}

	switch messageBody.EventType {
	case "transfer.created":
		if messageBody.PayloadType == "html" {
			w.emailService.SendMail(
				"youssofwr@gmail.com",
				"subject",
				messageBody.Payload,
			)
		}
	}

	return nil
}
