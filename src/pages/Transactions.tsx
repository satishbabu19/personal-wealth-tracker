import { useState } from "react"
import { useSearchParams } from "react-router-dom"

import {
  Plus, Search, Pencil, Trash2,
  ArrowDownLeft, ArrowUpRight,
  ArrowLeftRight,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Money } from "@/components/shared/Money"
import { SegmentedControl } from "@/components/shared/SegmentedControl"
import { TransactionForm } from "@/components/finance/TransactionForm"

import {
  Field, fieldClass, FormError, EmptyState,
} from "@/components/finance/FormControls"

import { useFinance } from "@/hooks/useFinance"

import {
  deleteTransaction,
  transactionTotals,
} from "@/services/finance"

import {
  paymentLabels,
} from "@/types/finance"

import type { Transaction } from "@/types/finance"

import { formatDate, todayIST } from "@/lib/finance"

export default function Transactions() {
  const finance = useFinance()

  const [params, setParams] = useSearchParams()
  const [editing, setEditing] = useState<Transaction>()
  const [search, setSearch] = useState("")
  const [type, setType] = useState("all")
  const [account, setAccount] = useState("")
  const [category, setCategory] = useState("")
  const [payment, setPayment] = useState("")
  const [month, setMonth] = useState(todayIST().slice(0, 7))
  const [error, setError] = useState("")

  const formOpen = params.get("new") === "1" || !!editing

  function closeForm() {
    setEditing(undefined)
    setParams({})
  }

  function accountName(id: string | null) {
    return finance.accounts.find(a => a.id === id)?.name
      || "Unknown account"
  }

  function categoryName(id: string | null) {
    return finance.categories.find(c => c.id === id)?.name
      || "Uncategorised"
  }

  const filtered = finance.transactions
    .filter(t => {
      const term = search.trim().toLowerCase()

      const text = [
        t.note || "",
        categoryName(t.category_id),
        accountName(t.account_id),
        accountName(t.destination_account_id),
        paymentLabels[t.payment_method],
      ].join(" ").toLowerCase()

      return (
        (!term || text.includes(term)) &&
        (type === "all" || t.transaction_type === type) &&
        (!month || t.transaction_date.startsWith(month)) &&
        (!category || t.category_id === category) &&
        (!payment || t.payment_method === payment) &&
        (
          !account ||
          t.account_id === account ||
          t.destination_account_id === account
        )
      )
    })
    .sort((a, b) =>
      b.transaction_date.localeCompare(a.transaction_date) ||
      b.created_at.localeCompare(a.created_at)
    )

  const totals = transactionTotals(filtered)

  async function remove(transaction: Transaction) {
    if (!window.confirm(
      "Delete this transaction? Account balances will be recalculated."
    )) return

    setError("")

    try {
      await deleteTransaction(transaction.id)
      await finance.refresh()
    } catch (err) {
      setError(String(err))
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">
            Transactions
          </h2>

          <p className="text-sm text-muted-foreground">
            Manage your daily financial activity.
          </p>
        </div>

        <Button onClick={() => {
          setEditing(undefined)
          setParams({ new: "1" })
        }}>
          <Plus className="size-4" /> Add transaction
        </Button>
      </div>

      <FormError message={error || finance.error} />

      {finance.loading ? (
        <p>Loading transactions...</p>
      ) : finance.error ? null : (
        <>
          {formOpen && (
            <TransactionForm
              key={editing?.id || "new"}
              accounts={finance.accounts}
              categories={finance.categories}
              transaction={editing}
              onCancel={closeForm}
              onSaved={() => {
                closeForm()
                void finance.refresh()
              }}
            />
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["Income", totals.income, "text-profit"],
              ["Expenses", totals.expense, "text-loss"],
              ["Savings", totals.savings, "text-primary"],
            ].map(([label, value, color]) => (
              <div key={String(label)} className="ios-card p-4">
                <p className="text-xs text-muted-foreground">
                  {label}
                </p>

                <div className={"mt-2 text-xl font-semibold " + color}>
                  <Money value={Number(value)} />
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-muted-foreground">
            Summary reflects the currently selected filters.
          </p>

          <div className="ios-card space-y-4 p-4">
            <SegmentedControl
              value={type}
              onChange={setType}
              options={[
                { label: "All", value: "all" },
                { label: "Income", value: "income" },
                { label: "Expense", value: "expense" },
                { label: "Transfer", value: "transfer" },
              ]}
            />

            <div className="relative">
              <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />

              <input
                className={fieldClass + " pl-10"}
                aria-label="Search transactions"
                placeholder="Search transactions..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Field label="Month">
                <input
                  className={fieldClass}
                  type="month"
                  value={month}
                  onChange={e => setMonth(e.target.value)}
                />
              </Field>

              <Field label="Account">
                <select
                  className={fieldClass}
                  value={account}
                  onChange={e => setAccount(e.target.value)}
                >
                  <option value="">All accounts</option>
                  {finance.accounts.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Category">
                <select
                  className={fieldClass}
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                >
                  <option value="">All categories</option>
                  {finance.categories.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Payment method">
                <select
                  className={fieldClass}
                  value={payment}
                  onChange={e => setPayment(e.target.value)}
                >
                  <option value="">All methods</option>
                  {Object.entries(paymentLabels).map(
                    ([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    )
                  )}
                </select>
              </Field>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch("")
                setType("all")
                setAccount("")
                setCategory("")
                setPayment("")
                setMonth("")
              }}
            >
              Clear filters / All dates
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">
            {filtered.length} transactions
          </p>

          {filtered.length === 0 ? (
            <EmptyState message="No transactions match your filters." />
          ) : (
            <div className="ios-card divide-y px-4">
              {filtered.map(t => {
                const Icon =
                  t.transaction_type === "income"
                    ? ArrowDownLeft
                    : t.transaction_type === "expense"
                      ? ArrowUpRight
                      : ArrowLeftRight

                const color =
                  t.transaction_type === "income"
                    ? "text-profit"
                    : t.transaction_type === "expense"
                      ? "text-loss"
                      : "text-primary"

                return (
                  <div
                    key={t.id}
                    className="flex flex-wrap items-center gap-3 py-4"
                  >
                    <div className={"rounded-xl bg-muted p-3 " + color}>
                      <Icon className="size-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">
                        {t.transaction_type === "transfer"
                          ? "Account transfer"
                          : categoryName(t.category_id)}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {accountName(t.account_id)}
                        {t.destination_account_id &&
                          " → " + accountName(t.destination_account_id)}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {formatDate(t.transaction_date)}
                        {" · "}
                        {paymentLabels[t.payment_method]}
                      </p>

                      {t.note && (
                        <p className="mt-1 break-words text-xs">
                          {t.note}
                        </p>
                      )}
                    </div>

                    <div className={"text-sm font-semibold " + color}>
                      <Money value={
                        t.transaction_type === "expense"
                          ? -Number(t.amount)
                          : Number(t.amount)
                      } />
                    </div>

                    <div className="flex">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Edit transaction"
                        onClick={() => {
                          setEditing(t)
                          setParams({})
                          window.scrollTo({ top: 0 })
                        }}
                      >
                        <Pencil className="size-4" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Delete transaction"
                        className="text-destructive"
                        onClick={() => void remove(t)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}
