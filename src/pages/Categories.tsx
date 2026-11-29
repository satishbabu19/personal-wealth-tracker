import { useState } from "react"
import type { FormEvent } from "react"
import { Plus, Tags, Pencil, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { SegmentedControl } from "@/components/shared/SegmentedControl"
import { useFinance } from "@/hooks/useFinance"

import {
  saveCategory,
  deleteCategory,
  createDefaultCategories,
} from "@/services/finance"

import type { Category } from "@/types/finance"

import {
  Field, fieldClass, FormError,
} from "@/components/finance/FormControls"

export default function Categories() {
  const finance = useFinance()

  const [type, setType] =
    useState<"income" | "expense">("expense")

  const [name, setName] = useState("")
  const [editing, setEditing] = useState<string>()
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy || !name.trim()) return

    setBusy(true)
    setError("")

    try {
      await saveCategory(name.trim(), type, editing)
      setName("")
      setEditing(undefined)
      await finance.refresh()
    } catch (err) {
      setError(String(err))
    } finally {
      setBusy(false)
    }
  }

  async function defaults() {
    setBusy(true)
    setError("")

    try {
      await createDefaultCategories()
      await finance.refresh()
    } catch (err) {
      setError(String(err))
    } finally {
      setBusy(false)
    }
  }

  function edit(category: Category) {
    setEditing(category.id)
    setType(category.category_type)
    setName(category.name)
  }

  async function remove(category: Category) {
    if (!window.confirm(`Delete ${category.name}?`)) return

    setError("")
    try {
      await deleteCategory(category.id)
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
            Categories
          </h2>
          <p className="text-sm text-muted-foreground">
            Organise your income and expenses.
          </p>
        </div>

        <Button
          variant="outline"
          disabled={busy}
          onClick={() => void defaults()}
        >
          Load default categories
        </Button>
      </div>

      <FormError message={error || finance.error} />

      <SegmentedControl
        value={type}
        options={[
          { label: "Expenses", value: "expense" },
          { label: "Income", value: "income" },
        ]}
        onChange={value => {
          setType(value as "income" | "expense")
          setEditing(undefined)
          setName("")
        }}
      />

      <form
        onSubmit={submit}
        className="ios-card space-y-3 p-5"
      >
        <Field label={editing ? "Rename category" : "New category"}>
          <input
            className={fieldClass}
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Enter category name"
            required
          />
        </Field>

        <div className="flex gap-2">
          <Button type="submit" disabled={busy}>
            <Plus className="size-4" />
            {editing ? "Save changes" : "Add category"}
          </Button>

          {editing && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setEditing(undefined)
                setName("")
              }}
            >
              Cancel
            </Button>
          )}
        </div>
      </form>

      <div className="ios-card divide-y px-5">
        {finance.loading ? (
          <p className="py-6">Loading categories...</p>
        ) : (
          finance.categories
            .filter(c => c.category_type === type)
            .sort((a, b) => a.name.localeCompare(b.name))
            .map(category => (
              <div
                key={category.id}
                className="flex items-center gap-3 py-3"
              >
                <div className="rounded-xl bg-primary/10 p-2 text-primary">
                  <Tags className="size-4" />
                </div>

                <span className="flex-1 text-sm">
                  {category.name}
                </span>

                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Edit category"
                  onClick={() => edit(category)}
                >
                  <Pencil className="size-4" />
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  aria-label="Delete category"
                  onClick={() => void remove(category)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))
        )}

        {!finance.loading &&
          !finance.categories.some(c => c.category_type === type) && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Load default categories or create your own.
            </p>
          )}
      </div>
    </div>
  )
}
