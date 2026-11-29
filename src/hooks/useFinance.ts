import { useCallback, useEffect, useState } from "react"

import {
  getAccounts,
  getCategories,
  getTransactions,
} from "@/services/finance"

import type {
  FinancialAccount,
  Category,
  Transaction,
} from "@/types/finance"

export function useFinance() {
  const [accounts, setAccounts] =
    useState<FinancialAccount[]>([])

  const [categories, setCategories] =
    useState<Category[]>([])

  const [transactions, setTransactions] =
    useState<Transaction[]>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const refresh = useCallback(async () => {
    setLoading(true)
    setError("")

    try {
      const [a, c, t] = await Promise.all([
        getAccounts(),
        getCategories(),
        getTransactions(),
      ])

      setAccounts(a)
      setCategories(c)
      setTransactions(t)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load financial data."
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return {
    accounts,
    categories,
    transactions,
    loading,
    error,
    refresh,
  }
}
