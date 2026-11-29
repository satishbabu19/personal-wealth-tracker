import { supabase } from "@/lib/supabase"
import { toPaise } from "@/lib/finance"

import type {
  FinancialAccount,
  Category,
  Transaction,
  TransactionInput,
  AccountType,
} from "@/types/finance"

async function userId() {
  const { data, error } = await supabase.auth.getUser()

  if (error || !data.user) {
    throw new Error("Please sign in again.")
  }

  return data.user.id
}

async function readAll<T>(table: string): Promise<T[]> {
  const uid = await userId()
  const result: T[] = []
  const pageSize = 500

  for (let start = 0; ; start += pageSize) {
    const { data, error } = await supabase
      .from(table)
      .select("*")
      .eq("user_id", uid)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(start, start + pageSize - 1)

    if (error) throw new Error(error.message)

    result.push(...((data ?? []) as T[]))

    if (!data || data.length < pageSize) break
  }

  return result
}

export const getAccounts = () =>
  readAll<FinancialAccount>("financial_accounts")

export const getCategories = () =>
  readAll<Category>("categories")

export const getTransactions = () =>
  readAll<Transaction>("transactions")

export async function saveAccount(
  input: {
    name: string
    account_type: AccountType
    opening_balance: number
  },
  id?: string
) {
  const uid = await userId()

  const query = id
    ? supabase.from("financial_accounts")
        .update(input)
        .eq("id", id)
        .eq("user_id", uid)
    : supabase.from("financial_accounts")
        .insert({ ...input, user_id: uid })

  const { error } = await query.select("id").single()

  if (error) throw new Error(error.message)
}

export async function setAccountActive(
  id: string,
  isActive: boolean
) {
  const uid = await userId()

  const { error } = await supabase
    .from("financial_accounts")
    .update({ is_active: isActive })
    .eq("id", id)
    .eq("user_id", uid)
    .select("id")
    .single()

  if (error) throw new Error(error.message)
}

export async function deleteAccount(id: string) {
  const uid = await userId()

  const { error } = await supabase
    .from("financial_accounts")
    .delete()
    .eq("id", id)
    .eq("user_id", uid)
    .select("id")
    .single()

  if (error) throw new Error(
    "Unable to delete account. Accounts with transaction history should be archived instead."
  )
}

export async function saveCategory(
  name: string,
  type: "income" | "expense",
  id?: string
) {
  const uid = await userId()

  const query = id
    ? supabase.from("categories")
        .update({ name })
        .eq("id", id)
        .eq("user_id", uid)
    : supabase.from("categories")
        .insert({
          name,
          category_type: type,
          user_id: uid,
        })

  const { error } = await query.select("id").single()

  if (error) throw new Error(error.message)
}

export async function deleteCategory(id: string) {
  const uid = await userId()

  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id)
    .eq("user_id", uid)
    .select("id")
    .single()

  if (error) throw new Error(
    "Unable to delete category. It may be linked to transactions or budgets."
  )
}

export async function createDefaultCategories() {
  const uid = await userId()

  const income = [
    "Salary", "Freelance", "Business",
    "Interest", "Dividend", "Rental income",
    "Gift", "Other income",
  ]

  const expenses = [
    "Food & groceries", "Rent", "Utilities",
    "Transport", "Fuel", "Shopping",
    "Healthcare", "Education", "Entertainment",
    "Subscriptions", "Insurance", "Loan interest",
    "Personal care", "Travel", "Dining out",
    "Family", "Other expenses",
  ]

  const rows = [
    ...income.map(name => ({
      name,
      category_type: "income",
      user_id: uid,
    })),
    ...expenses.map(name => ({
      name,
      category_type: "expense",
      user_id: uid,
    })),
  ]

  const { error } = await supabase
    .from("categories")
    .upsert(rows, {
      onConflict: "user_id,name,category_type",
      ignoreDuplicates: true,
    })

  if (error) throw new Error(error.message)
}

export async function saveTransaction(
  input: TransactionInput,
  id?: string
) {
  const uid = await userId()

  const query = id
    ? supabase.from("transactions")
        .update(input)
        .eq("id", id)
        .eq("user_id", uid)
    : supabase.from("transactions")
        .insert({ ...input, user_id: uid })

  const { error } = await query.select("id").single()

  if (error) throw new Error(error.message)
}

export async function deleteTransaction(id: string) {
  const uid = await userId()

  const { error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", id)
    .eq("user_id", uid)
    .select("id")
    .single()

  if (error) throw new Error(error.message)
}

export function accountBalance(
  account: FinancialAccount,
  transactions: Transaction[]
) {
  let balance = toPaise(account.opening_balance)

  for (const transaction of transactions) {
    const amount = toPaise(transaction.amount)

    if (transaction.account_id === account.id) {
      if (transaction.transaction_type === "income") {
        balance += amount
      } else {
        balance -= amount
      }
    }

    if (
      transaction.transaction_type === "transfer" &&
      transaction.destination_account_id === account.id
    ) {
      balance += amount
    }
  }

  return balance / 100
}

export function transactionTotals(
  transactions: Transaction[]
) {
  let income = 0
  let expense = 0

  for (const transaction of transactions) {
    if (transaction.transaction_type === "income") {
      income += toPaise(transaction.amount)
    }

    if (transaction.transaction_type === "expense") {
      expense += toPaise(transaction.amount)
    }
  }

  return {
    income: income / 100,
    expense: expense / 100,
    savings: (income - expense) / 100,
  }
}
