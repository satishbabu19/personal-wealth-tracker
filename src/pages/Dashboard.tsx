import { useEffect, useState } from "react"
import { Link } from "react-router-dom"

import {
  ArrowDownLeft,
  ArrowUpRight,
  PiggyBank,
  Wallet,
  Plus,
} from "lucide-react"

import { supabase } from "@/lib/supabase"
import { Money } from "@/components/shared/Money"
import { CashFlowChart } from "@/components/charts/CashFlowChart"
import { usePreferences } from "@/contexts/preferences"
import { todayIST } from "@/lib/finance"

type Transaction = {
  id: string
  transaction_type: "income" | "expense" | "transfer"
  amount: number
  transaction_date: string
  note: string | null
}

export default function Dashboard() {
  const [transactions, setTransactions] =
    useState<Transaction[]>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const { privacy } = usePreferences()

  const currentMonth = todayIST().slice(0, 7)

  useEffect(() => {
    let active = true

    async function load() {
      const { data: auth } = await supabase.auth.getUser()

      if (!auth.user) {
        if (active) {
          setError("Please sign in again.")
          setLoading(false)
        }
        return
      }

      const result: Transaction[] = []
      const pageSize = 500

      for (let start = 0; ; start += pageSize) {
        const { data, error } = await supabase
          .from("transactions")
          .select(
            "id,transaction_type,amount,transaction_date,note"
          )
          .eq("user_id", auth.user.id)
          .order("transaction_date", { ascending: false })
          .order("id", { ascending: false })
          .range(start, start + pageSize - 1)

        if (!active) return

        if (error) {
          setError(error.message)
          setLoading(false)
          return
        }

        result.push(...(data ?? []))

        if (!data || data.length < pageSize) break
      }

      if (active) {
        setTransactions(result)
        setLoading(false)
      }
    }

    load().catch(() => {
      if (active) {
        setError("Unable to load financial records.")
        setLoading(false)
      }
    })

    return () => {
      active = false
    }
  }, [])

  const monthly = transactions.filter(
    t => t.transaction_date.startsWith(currentMonth)
  )

  const sum = (
    rows: Transaction[],
    type: "income" | "expense"
  ) => rows
    .filter(t => t.transaction_type === type)
    .reduce((total, t) => total + Number(t.amount), 0)

  const income = sum(monthly, "income")
  const expenses = sum(monthly, "expense")
  const savings = income - expenses

  const savingsRate = income > 0
    ? savings / income * 100
    : 0

  const [year, month] =
    currentMonth.split("-").map(Number)

  const chartData = Array.from(
    { length: 6 },
    (_, index) => {
      const date = new Date(
        Date.UTC(year, month - 1 - (5 - index), 1)
      )

      const key = date.toISOString().slice(0, 7)

      const rows = transactions.filter(
        t => t.transaction_date.startsWith(key)
      )

      return {
        month: date.toLocaleDateString("en-IN", {
          month: "short",
          timeZone: "UTC",
        }),
        income: sum(rows, "income"),
        expense: sum(rows, "expense"),
      }
    }
  )

  const cards = [
    {
      title: "Monthly income",
      value: income,
      icon: ArrowDownLeft,
      color: "text-profit",
    },
    {
      title: "Monthly expenses",
      value: expenses,
      icon: ArrowUpRight,
      color: "text-loss",
    },
    {
      title: "Monthly savings",
      value: savings,
      icon: PiggyBank,
      color: savings >= 0
        ? "text-profit"
        : "text-loss",
    },
  ]

  if (loading) {
    return (
      <div className="p-6 text-muted-foreground">
        Loading financial overview...
      </div>
    )
  }

  if (error) {
    return (
      <div className="ios-card p-6">
        <h2 className="font-semibold">Database connection</h2>
        <p className="mt-2 text-sm text-destructive">
          {error}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">
            Financial overview
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Your money, investments and assets in one place.
          </p>
        </div>

        <Link
          to="/transactions?new=1"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground"
        >
          <Plus className="size-4" />
          Add transaction
        </Link>
      </div>

      <div className="ios-card p-6">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Wallet className="size-5" />
          Total net worth
        </div>

        <p className="mt-3 text-3xl font-semibold">—</p>

        <p className="mt-2 text-xs text-muted-foreground">
          Available after asset and liability modules are connected.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(card => {
          const Icon = card.icon

          return (
            <div key={card.title} className="ios-card p-5">
              <Icon className={"mb-3 size-6 " + card.color} />

              <p className="text-xs text-muted-foreground">
                {card.title}
              </p>

              <div className="mt-2 text-xl font-semibold">
                <Money value={card.value} decimals={0} />
              </div>
            </div>
          )
        })}

        <div className="ios-card p-5">
          <PieSavingsIcon />

          <p className="text-xs text-muted-foreground">
            Savings rate
          </p>

          <p className="mt-2 text-xl font-semibold">
            {privacy
              ? "••••"
              : `${savingsRate.toFixed(1)}%`}
          </p>
        </div>
      </div>

      <CashFlowChart data={chartData} />

      <div className="ios-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold">
            Recent transactions
          </h3>

          <Link
            to="/transactions"
            className="text-xs font-medium text-primary"
          >
            View all
          </Link>
        </div>

        {transactions.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No transactions recorded yet.
            Your activity will appear here once the
            transaction module is connected.
          </p>
        ) : (
          <div className="divide-y">
            {transactions.slice(0, 5).map(t => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="text-sm font-medium capitalize">
                    {t.note || t.transaction_type}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {t.transaction_date}
                  </p>
                </div>

                <Money
                  value={Number(t.amount)}
                  className={
                    t.transaction_type === "income"
                      ? "text-profit"
                      : t.transaction_type === "expense"
                        ? "text-loss"
                        : "text-primary"
                  }
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function PieSavingsIcon() {
  return (
    <PiggyBank className="mb-3 size-6 text-primary" />
  )
}
