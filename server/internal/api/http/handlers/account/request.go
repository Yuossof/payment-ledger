package account

type AccountReq struct {
	AccountName string `json:"account_name" validate:"required,min=1,max=50"`
	Currency    string `json:"currency" validate:"required,min=1,max=50"`
}
