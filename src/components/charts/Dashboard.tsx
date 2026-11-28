import { useEffect, useState } from "react"
import {
  Wallet,
  TrendingUp,
  Receipt,
  IndianRupee,
} from "lucide-react"

import { supabase } from "@/lib/supabase"
import { Card, CardContent } from "@/components/ui/card"
import PortfolioChart from "@/components/charts/PortfolioChart"
import AllocationChart from "@/components/charts/AllocationChart"

type Snapshot = {
  snapshot_date: string
  invested_amount: number
  current_value: number
  stock_value: number
  mutual_fund_value: number
  etf_value: number
  gold_value: number
  silver_value: number
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value)

export default function Dashboard() {
  const [snapshots, setSnapshots] = useState<Snapshot[]>([])
  const [purchaseTotal, setPurchaseTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true

    async function loadDashboard() {
      try {
        const [history, purchases] = await Promise.all([
          supabase
            .from("portfolio_snapshots")
            .select("*")
            .order("snapshot_date", { ascending: false })
            .limit(365),

          supabase
            .from("purchases")
            .select("amount")
            .limit(1000),
        ])

        if (history.error) throw history.error
        if (purchases.error) throw purchases.error

        if (!active) return

        setSnapshots(
          [...(history.data ?? [])].reverse()
        )

        setPurchaseTotal(
          (purchases.data ?? []).reduce(
            (sum, row) => sum + Number(row.amount),
            0
          )
        )
      } catch {
        if (active) {
          setError("Unable to load dashboard data.")
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadDashboard()

    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return <p>Loading your portfolio...</p>
  }

  if (error) {
    return <p role="alert">{error}</p>
  }

  const latest = snapshots[snapshots.length - 1]

  const invested = Number(latest?.invested_amount ?? 0)
  const current = Number(latest?.current_value ?? 0)
  const profit = current - invested

  const cards = [
    {
      title: "Invested amount",
      value: invested,
      icon: Wallet,
    },
    {
      title: "Portfolio value",
      value: current,
      icon: IndianRupee,
    },
    {
      title: "Unrealised return",
      value: profit,
      icon: TrendingUp,
    },
    {
      title: "Recorded purchases",
      value: purchaseTotal,
      icon: Receipt,
    },
  ]

  const performance = snapshots.map((item) => ({
    date: item.snapshot_date,
    invested: Number(item.invested_amount),
    value: Number(item.current_value),
  }))

  const allocation = [
    {
      name: "stocks",
      value: Number(latest?.stock_value ?? 0),
      fill: "var(--color-stocks)",
    },
    {
      name: "mutualFunds",
      value: Number(latest?.mutual_fund_value ?? 0),
      fill: "var(--color-mutualFunds)",
    },
    {
      name: "etfs",
      value: Number(latest?.etf_value ?? 0),
      fill: "var(--color-etfs)",
    },
    {
      name: "gold",
      value: Number(latest?.gold_value ?? 0),
      fill: "var(--color-gold)",
    },
    {
      name: "silver",
      value: Number(latest?.silver_value ?? 0),
      fill: "var(--color-silver)",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">
          Overview
        </h1>
        <p className="text-muted-foreground">
          Your personal financial portfolio
        </p>
      </div>

      <p className="text-xs text-muted-foreground">
        {latest
          ? `Portfolio snapshot: ${latest.snapshot_date}`
          : "No portfolio snapshots recorded yet."}
      </p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((item) => (
          <Card key={item.title}>
            <CardContent className="pt-2">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  {item.title}
                </p>
                <item.icon className="h-4 w-4 text-muted-foreground" />
              </div>

              <p className="mt-3 text-2xl font-semibold tracking-tight">
                {formatCurrency(item.value)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <PortfolioChart data={performance} />
        <AllocationChart data={allocation} />
      </div>

      <Card>
        <CardContent className="pt-2">
          <h2 className="font-semibold">
            Welcome to your wealth tracker
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Your secure application foundation is ready.
            Purchase entry, investment calculations and market
            price updates will be enabled in subsequent phases.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
