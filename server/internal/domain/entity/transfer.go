package entity

type Transfer struct {
	SenderAccountName   string
	ReceiverAccountName string
	FromAccountID       string
	ToAccountID         string
	Amount              int
}
