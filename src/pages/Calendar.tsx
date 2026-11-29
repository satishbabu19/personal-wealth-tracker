import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Money } from "@/components/shared/Money"
import { useFinance } from "@/hooks/useFinance"
import { transactionTotals } from "@/services/finance"
import { todayIST, formatDate } from "@/lib/finance"
import { FormError } from "@/components/finance/FormControls"

export default function Calendar() {
  const finance = useFinance()
  const [month, setMonth] = useState(todayIST().slice(0, 7))
  const [selected, setSelected] = useState(todayIST())

  const [year, monthNumber] = month.split("-").map(Number)

  const firstDay = new Date(
    Date.UTC(year, monthNumber - 1, 1)
  ).getUTCDay()

  const days = new Date(
    Date.UTC(year, monthNumber, 0)
  ).getUTCDate()

  function move(offset: number) {
    const next = new Date(
      Date.UTC(year, monthNumber - 1 + offset, 1)
    ).toISOString().slice(0, 7)

    setMonth(next)
    setSelected(next + "-01")
  }

  const monthRows = finance.transactions.filter(
    t => t.transaction_date.startsWith(month)
  )

  const selectedRows = monthRows.filter(
    t => t.transaction_date === selected
  )

  const monthTotals = transactionTotals(monthRows)
  const dailyTotals = transactionTotals(selectedRows)

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-semibold">
        Financial calendar
      </h2>

      <FormError message={finance.error} />

      {finance.loading ? (
        <p>Loading calendar...</p>
      ) : finance.error ? null : (
        <>
          <div className="ios-card space-y-5 p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Previous month"
                onClick={() => move(-1)}
              >
                <ChevronLeft />
              </Button>

              <h3 className="font-semibold">
                {new Date(
                  Date.UTC(year, monthNumber - 1, 1)
                ).toLocaleDateString("en-IN", {
                  month: "long",
                  year: "numeric",
                  timeZone: "UTC",
                })}
              </h3>

              <Button
                variant="ghost"
                size="icon"
                aria-label="Next month"
                onClick={() => move(1)}
              >
                <ChevronRight />
              </Button>
            </div>

            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
                .map(day => (
                  <div
                    key={day}
                    className="py-2 text-center text-[10px] text-muted-foreground sm:text-xs"
                  >
                    {day}
                  </div>
                ))}

              {Array.from({ length: firstDay }, (_, i) => (
                <div key={"empty-" + i} />
              ))}

              {Array.from({ length: days }, (_, i) => {
                const day = i + 1
                const date = month + "-" + String(day).padStart(2, "0")

                const rows = monthRows.filter(
                  t => t.transaction_date === date
                )

                const totals = transactionTotals(rows)

                return (
                  <button
                    key={date}
                    type="button"
                    aria-label={formatDate(date)}
                    aria-pressed={selected === date}
                    onClick={() => setSelected(date)}
                    className={
                      "flex min-h-14 flex-col items-center justify-center gap-2 rounded-xl p-1 text-sm sm:min-h-20 " +
                      (
                        selected === date
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted/50 hover:bg-muted"
                      )
                    }
                  >
                    {day}

                    <div className="flex gap-1">
                      {totals.income > 0 && (
                        <span className="size-1.5 rounded-full bg-green-500" />
                      )}

                      {totals.expense > 0 && (
                        <span className="size-1.5 rounded-full bg-red-500" />
                      )}

                      {rows.some(t => t.transaction_type === "transfer") && (
                        <span className="size-1.5 rounded-full bg-orange-400" />
                      )}
                    </div>
                  </button>
                )
              })}
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
              <span>🟢 Income</span>
              <span>🔴 Expenses</span>
              <span>🟠 Transfers</span>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="ios-card space-y-3 p-5">
              <h3 className="font-semibold">Monthly summary</h3>

              <div className="flex justify-between gap-2">
                <span className="text-sm">Income</span>
                <Money value={monthTotals.income} className="text-profit" />
              </div>

              <div className="flex justify-between gap-2">
                <span className="text-sm">Expenses</span>
                <Money value={monthTotals.expense} className="text-loss" />
              </div>

              <div className="flex justify-between gap-2">
                <span className="text-sm">Savings</span>
                <Money value={monthTotals.savings} />
              </div>
            </div>

            <div className="ios-card space-y-3 p-5">
              <h3 className="font-semibold">
                {formatDate(selected)}
              </h3>

              <div className="flex justify-between gap-2">
                <span className="text-sm">Income</span>
                <Money value={dailyTotals.income} className="text-profit" />
              </div>

              <div className="flex justify-between gap-2">
                <span className="text-sm">Expenses</span>
                <Money value={dailyTotals.expense} className="text-loss" />
              </div>

              <p className="text-xs text-muted-foreground">
                {selectedRows.length} transactions
              </p>
            </div>
          </div>

          <div className="ios-card divide-y px-5">
            {selectedRows.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No transactions on this date.
              </p>
            ) : (
              selectedRows.map(t => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="text-sm font-medium">
                      {finance.categories.find(
                        c => c.id === t.category_id
                      )?.name || t.transaction_type}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {t.note || finance.accounts.find(
                        a => a.id === t.account_id
                      )?.name}
                    </p>
                  </div>

                  <Money value={
                    t.transaction_type === "expense"
                      ? -Number(t.amount)
                      : Number(t.amount)
                  } />
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  )
}
