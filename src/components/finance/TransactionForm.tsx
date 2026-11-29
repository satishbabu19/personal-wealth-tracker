import { useState } from "react"
import type { FormEvent } from "react"
import { Link } from "react-router-dom"

import { Button } from "@/components/ui/button"
import { SegmentedControl } from "@/components/shared/SegmentedControl"

import {
  Field, fieldClass, FormError,
} from "@/components/finance/FormControls"

import { todayIST, validAmount } from "@/lib/finance"
import { saveTransaction } from "@/services/finance"

import {
  paymentLabels,
} from "@/types/finance"

import type {
  Transaction,
  TransactionType,
  PaymentMethod,
  FinancialAccount,
  Category,
} from "@/types/finance"

type Props = {
  accounts: FinancialAccount[]
  categories: Category[]
  transaction?: Transaction
  onSaved: () => void
  onCancel: () => void
}

export function TransactionForm({
  accounts,
  categories,
  transaction,
  onSaved,
  onCancel,
}: Props) {
  const [type, setType] = useState<TransactionType>(
    transaction?.transaction_type || "expense"
  )

  const [amount, setAmount] = useState(
    transaction ? String(transaction.amount) : ""
  )

  const [account, setAccount] = useState(
    transaction?.account_id || ""
  )

  const [destination, setDestination] = useState(
    transaction?.destination_account_id || ""
  )

  const [category, setCategory] = useState(
    transaction?.category_id || ""
  )

  const [payment, setPayment] = useState<PaymentMethod>(
    transaction?.payment_method || "upi"
  )

  const [date, setDate] = useState(
    transaction?.transaction_date || todayIST()
  )

  const [note, setNote] = useState(
    transaction?.note || ""
  )

  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  const availableAccounts = accounts.filter(a =>
    a.is_active ||
    a.id === transaction?.account_id ||
    a.id === transaction?.destination_account_id
  )

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy) return

    setError("")

    if (!validAmount(amount)) {
      setError("Enter a positive amount with up to two decimal places.")
      return
    }

    if (!availableAccounts.some(a => a.id === account)) {
      setError("Select a valid account.")
      return
    }

    if (
      type === "transfer" &&
      (
        !availableAccounts.some(a => a.id === destination) ||
        destination === account
      )
    ) {
      setError("Select a different destination account.")
      return
    }

    if (
      type !== "transfer" &&
      !categories.some(c =>
        c.id === category && c.category_type === type
      )
    ) {
      setError("Select a matching category.")
      return
    }

    if (!date || date > todayIST()) {
      setError("Choose today or an earlier date.")
      return
    }

    const selectedAccount =
      accounts.find(a => a.id === account)

    if (
      type !== "transfer" &&
      payment === "credit_card" &&
      selectedAccount?.account_type !== "credit_card"
    ) {
      setError("Select a credit card account.")
      return
    }

    if (
      type !== "transfer" &&
      payment === "upi" &&
      selectedAccount?.account_type !== "bank" &&
      selectedAccount?.account_type !== "wallet"
    ) {
      setError("UPI requires a bank account or wallet.")
      return
    }

    setBusy(true)

    try {
      await saveTransaction({
        transaction_type: type,
        amount: Number(amount),
        account_id: account,
        destination_account_id:
          type === "transfer" ? destination : null,
        category_id:
          type === "transfer" ? null : category,
        payment_method: payment,
        transaction_date: date,
        note: note.trim() || null,
      }, transaction?.id)

      onSaved()
    } catch (err) {
      setError(String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form
      onSubmit={submit}
      className="ios-card space-y-5 p-5 sm:p-6"
    >
      <h3 className="text-lg font-semibold">
        {transaction ? "Edit transaction" : "New transaction"}
      </h3>

      <FormError message={error} />

      {availableAccounts.length === 0 && (
        <p className="rounded-xl bg-muted p-3 text-sm">
          Create an account first in{" "}
          <Link className="text-primary underline" to="/accounts">
            Accounts & Wallets
          </Link>.
        </p>
      )}

      <SegmentedControl
        value={type}
        options={[
          { label: "Expense", value: "expense" },
          { label: "Income", value: "income" },
          { label: "Transfer", value: "transfer" },
        ]}
        onChange={value => {
          setType(value as TransactionType)
          setCategory("")
          setDestination("")
        }}
      />

      <div className="rounded-2xl bg-muted/50 p-5 text-center">
        <p className="text-xs text-muted-foreground">
          Amount (INR)
        </p>

        <div className="mt-2 flex items-center justify-center gap-2">
          <span className="text-3xl">₹</span>

          <input
            aria-label="Transaction amount"
            className="w-full max-w-64 bg-transparent text-center text-3xl font-semibold outline-none"
            type="number"
            inputMode="decimal"
            min="0.01"
            step="0.01"
            placeholder="0.00"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={type === "transfer" ? "From account" : "Account"}>
          <select
            className={fieldClass}
            value={account}
            onChange={e => {
              setAccount(e.target.value)
              if (destination === e.target.value) {
                setDestination("")
              }

              const selected = accounts.find(
                a => a.id === e.target.value
              )

              if (selected?.account_type === "cash") {
                setPayment("cash")
              } else if (selected?.account_type === "credit_card") {
                setPayment("credit_card")
              } else {
                setPayment("upi")
              }
            }}
            required
          >
            <option value="">Select account</option>
            {availableAccounts.map(a => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </Field>

        {type === "transfer" ? (
          <Field label="To account">
            <select
              className={fieldClass}
              value={destination}
              onChange={e => setDestination(e.target.value)}
              required
            >
              <option value="">Select destination</option>
              {availableAccounts
                .filter(a => a.id !== account)
                .map(a => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
            </select>
          </Field>
        ) : (
          <Field label="Category">
            <select
              className={fieldClass}
              value={category}
              onChange={e => setCategory(e.target.value)}
              required
            >
              <option value="">Select category</option>
              {categories
                .filter(c => c.category_type === type)
                .sort((a, b) => a.name.localeCompare(b.name))
                .map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>

            {!categories.some(c => c.category_type === type) && (
              <Link
                to="/categories"
                className="block text-xs text-primary"
              >
                Create categories first
              </Link>
            )}
          </Field>
        )}

        <Field label="Payment method">
          <select
            className={fieldClass}
            value={payment}
            onChange={e =>
              setPayment(e.target.value as PaymentMethod)
            }
          >
            {Object.entries(paymentLabels).map(
              ([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              )
            )}
          </select>
        </Field>

        <Field label="Transaction date">
          <input
            className={fieldClass}
            type="date"
            value={date}
            max={todayIST()}
            onChange={e => setDate(e.target.value)}
            required
          />
        </Field>
      </div>

      <Field label="Notes (optional)">
        <textarea
          className={fieldClass}
          rows={3}
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder="What was this transaction for?"
        />
      </Field>

      <div className="flex gap-2">
        <Button
          type="submit"
          disabled={busy || availableAccounts.length === 0}
        >
          {busy ? "Saving..." : "Save transaction"}
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={onCancel}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}
