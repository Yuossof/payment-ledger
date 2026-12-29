package outbox

import (
	"context"
	"encoding/json"
	"fmt"
	"log/slog"
	"time"

	"github.com/Yuossof/internal/db"
	rabbitmq "github.com/Yuossof/internal/infra/rabbitMQ"
	"github.com/rabbitmq/amqp091-go"
)

type OutboxWorker struct {
	queries  *db.Queries
	rabbitCh *amqp091.Channel
}

type Event struct {
	ID          string
	EventType   string
	Payload     string
	PayloadType string
	RetryCount  int
}

func NewOutboxWorker(
	queries *db.Queries,
	rabbit *rabbitmq.RabbitMQ,
) (*OutboxWorker, error) {
	channel, err := rabbit.Conn.Channel()
	if err != nil {
		return nil, err
	}

	return &OutboxWorker{
		queries:  queries,
		rabbitCh: channel,
	}, nil
}

func (w *OutboxWorker) Run(ctx context.Context) error {
	ticker := time.NewTicker(2 * time.Second)
	defer ticker.Stop()

	// DECLARE THE QUEUE TO ENSURE IT EXISTS
	q, err := w.rabbitCh.QueueDeclare(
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

	for {
		select {
		case <-ctx.Done():
			return nil

		case <-ticker.C:
			if err := w.processEvents(ctx, q.Name); err != nil {
				slog.Error("processing failed", "error", err)
			}
		}
	}
}

func (w *OutboxWorker) processEvents(ctx context.Context, queue_name string) error {
	events, err := w.queries.GetOutboxEvents(ctx)
	if err != nil {
		return fmt.Errorf("failed to fetch events: %w", err)
	}

	for _, event := range events {
		newEvent := Event{
			ID:          event.ID.String(),
			EventType:   event.EventType,
			Payload:     string(event.Payload),
			PayloadType: event.PayloadType,
			RetryCount:  int(event.RetryCount),
		}

		slog.Info("outbox events", newEvent.ID, "")

		body, err := json.Marshal(newEvent)

		if err != nil {
			return fmt.Errorf("failed to marshal message: %v", err)
		}

		// PUBLISH THE MESSAGE TO THE QUEUE
		err = w.rabbitCh.Publish(
			"",         // exchange
			queue_name, // routing key (queue name)
			false,      // mandatory
			false,      // immediate
			amqp091.Publishing{
				ContentType: "application/json",
				Body:        body,
			})

		if err != nil {
			return fmt.Errorf("failed to publish message: %v", err)
		}
	}

	return nil
}
