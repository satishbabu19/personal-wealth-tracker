export type TransactionType =
  "income" | "expense" | "transfer"

export type AccountType =
  "cash" | "bank" | "wallet" | "credit_card"

export type PaymentMethod =
  "cash" | "upi" | "credit_card" |
  "debit_card" | "bank_transfer" | "other"

export type FinancialAccount = {
  id: string
  user_id: string
  name: string
  account_type: AccountType
  opening_balance: number
  currency: string
  is_active: boolean
  created_at: string
}

export type Category = {
  id: string
  user_id: string
  name: string
  category_type: "income" | "expense"
  icon: string | null
  color: string | null
  created_at: string
}

export type Transaction = {
  id: string
  user_id: string
  account_id: string
  destination_account_id: string | null
  category_id: string | null
  transaction_type: TransactionType
  amount: number
  payment_method: PaymentMethod
  transaction_date: string
  note: string | null
  created_at: string
}

export type TransactionInput = Pick<
  Transaction,
  "account_id" |
  "destination_account_id" |
  "category_id" |
  "transaction_type" |
  "amount" |
  "payment_method" |
  "transaction_date" |
  "note"
>

export const accountLabels: Record<AccountType, string> = {
  cash: "Cash",
  bank: "Bank account",
  wallet: "Digital wallet",
  credit_card: "Credit card",
}

export const paymentLabels: Record<PaymentMethod, string> = {
  cash: "Cash",
  upi: "UPI",
  credit_card: "Credit card",
  debit_card: "Debit card",
  bank_transfer: "Bank transfer",
  other: "Other",
}
