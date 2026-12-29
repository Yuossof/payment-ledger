export interface ApiErrorPayload {
  code: string;
  message: string;
  errors?: Record<string, unknown> | string | unknown;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: ApiErrorPayload;
}

export interface User {
  ID: string;
  Username: string;
  Email: string;
}

export interface Account {
  ID: string;
  AccountName: string;
  OwnerID: string;
  Currency: string;
  Balance: number;
  CreatedAt: string;
}

export interface AccountTransfer {
  ID: string;
  TransferNumber: number;
  FromAccountID: string;
  SenderName: string;
  ToAccountID: string;
  ReceiverName: string;
  Amount: number;
  Currency: string;
  Status: string;
  CreatedAt: string;
}

export interface Transfer {
  ID: string;
  TransferNumber: number;
  CreatedBy: string;
  FromAccountID: string;
  ToAccountID: string;
  Amount: number;
  IdempotencyKey: string | null;
  RequestHash: string | null;
  Status: string;
  CreatedAt: string;
  ReversedTransferID: string | null;
  ReversedAt: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
}

export interface CreateAccountPayload {
  account_name: string;
  currency: string;
}

export interface CreateTransferPayload {
  sender_account_name: string;
  receiver_account_name: string;
  amount: number;
}
