import { useState } from "react"
import type { FormEvent } from "react"

import {
  Plus, Wallet, Landmark,
  Banknote, CreditCard, Pencil,
  Archive, Trash2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Money } from "@/components/shared/Money"
import { useFinance } from "@/hooks/useFinance"

import {
  saveAccount,
  deleteAccount,
  setAccountActive,
  accountBalance,
} from "@/services/finance"

import {
  accountLabels,
} from "@/types/finance"

import type {
  AccountType,
  FinancialAccount,
} from "@/types/finance"

import {
  Field, fieldClass,
  FormError, EmptyState,
} from "@/components/finance/FormControls"

const icons = {
  cash: Banknote,
  bank: Landmark,
  wallet: Wallet,
  credit_card: CreditCard,
}

export default function Accounts() {
  const finance = useFinance()

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<string>()
  const [name, setName] = useState("")
  const [type, setType] = useState<AccountType>("bank")
  const [balance, setBalance] = useState("0")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  function start(account?: FinancialAccount) {
    setEditing(account?.id)
    setName(account?.name || "")
    setType(account?.account_type || "bank")
    setBalance(String(account?.opening_balance ?? 0))
    setError("")
    setOpen(true)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy) return

    setError("")

    if (!name.trim()) {
      setError("Enter an account name.")
      return
    }

    if (
      !/^-?\d+(\.\d{1,2})?$/.test(balance) ||
      !Number.isFinite(Number(balance)) ||
      Math.abs(Number(balance)) > 9999999999999
    ) {
      setError("Enter a valid opening balance.")
      return
    }

    setBusy(true)

    try {
      await saveAccount({
        name: name.trim(),
        account_type: type,
        opening_balance: Number(balance),
      }, editing)

      setOpen(false)
      await finance.refresh()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Save failed."
      )
    } finally {
      setBusy(false)
    }
  }

  async function archive(account: FinancialAccount) {
    setError("")
    try {
      await setAccountActive(
        account.id,
        !account.is_active
      )
      await finance.refresh()
    } catch (err) {
      setError(String(err))
    }
  }

  async function remove(account: FinancialAccount) {
    if (!window.confirm(`Delete ${account.name}?`)) return

    setError("")
    try {
      await deleteAccount(account.id)
      await finance.refresh()
    } catch (err) {
      setError(String(err))
    }
  }

  const total = finance.accounts.reduce(
    (sum, account) =>
      sum + accountBalance(account, finance.transactions),
    0
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">
            Accounts & Wallets
          </h2>
          <p className="text-sm text-muted-foreground">
            Manage your financial accounts.
          </p>
        </div>

        <Button onClick={() => start()}>
          <Plus className="size-4" /> Add account
        </Button>
      </div>

      <FormError message={error || finance.error} />

      {open && (
        <form
          onSubmit={submit}
          className="ios-card space-y-4 p-5"
        >
          <h3 className="font-semibold">
            {editing ? "Edit account" : "New account"}
          </h3>

          <Field label="Account name">
            <input
              className={fieldClass}
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Savings account"
              required
            />
          </Field>

          <Field label="Account type">
            <select
              className={fieldClass}
              value={type}
              disabled={!!editing}
              onChange={e =>
                setType(e.target.value as AccountType)
              }
            >
              {Object.entries(accountLabels).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                )
              )}
            </select>
          </Field>

          <Field label="Opening balance (₹)">
            <input
              className={fieldClass}
              type="number"
              step="0.01"
              value={balance}
              onChange={e => setBalance(e.target.value)}
              required
            />
          </Field>

          <p className="text-xs text-muted-foreground">
            Enter a negative opening balance for
            existing credit card debt.
            Opening balance should represent money
            before your recorded transactions.
          </p>

          <div className="flex gap-2">
            <Button type="submit" disabled={busy}>
              {busy ? "Saving..." : "Save account"}
            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {finance.loading ? (
        <p>Loading accounts...</p>
      ) : finance.error ? null : (
        <>
          <div className="ios-card p-6">
            <p className="text-sm text-muted-foreground">
              Net account balance
            </p>
            <div className="mt-2 text-3xl font-semibold">
              <Money value={total} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Includes archived accounts and credit card debt.
            </p>
          </div>

          {finance.accounts.length === 0 && (
            <EmptyState message="Create your first account to start tracking money." />
          )}

          <div className="grid gap-3 lg:grid-cols-2">
            {finance.accounts.map(account => {
              const Icon = icons[account.account_type]
              const current = accountBalance(
                account,
                finance.transactions
              )

              return (
                <div
                  key={account.id}
                  className="ios-card space-y-4 p-5"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-primary/10 p-3 text-primary">
                      <Icon className="size-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="font-medium">
                        {account.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {accountLabels[account.account_type]}
                        {!account.is_active && " · Archived"}
                      </p>
                    </div>
                  </div>

                  <div className="text-2xl font-semibold">
                    <Money value={current} />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => start(account)}
                    >
                      <Pencil className="size-3" /> Edit
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void archive(account)}
                    >
                      <Archive className="size-3" />
                      {account.is_active ? "Archive" : "Restore"}
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      onClick={() => void remove(account)}
                    >
                      <Trash2 className="size-3" />
                      Delete
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
