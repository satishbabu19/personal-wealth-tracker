import type { ReactNode } from "react"

export const fieldClass =
  "w-full min-h-11 rounded-xl border bg-background " +
  "px-3 py-2 text-sm outline-none " +
  "focus:ring-2 focus:ring-primary/30"

export function Field({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <label className="block space-y-2">
      <span className="text-xs font-medium text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  )
}

export function FormError({
  message,
}: {
  message: string
}) {
  if (!message) return null

  return (
    <div
      role="alert"
      className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
    >
      {message}
    </div>
  )
}

export function EmptyState({
  message,
}: {
  message: string
}) {
  return (
    <div className="ios-card p-10 text-center text-sm text-muted-foreground">
      {message}
    </div>
  )
}
