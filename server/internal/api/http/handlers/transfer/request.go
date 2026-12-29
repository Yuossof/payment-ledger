package transfer

type TransferReq struct {
	SenderAccountName   string `json:"sender_account_name" validate:"required"`
	ReceiverAccountName string `json:"receiver_account_name" validate:"required"`
	Amount              int    `json:"amount" validate:"required,min=1"`
}
