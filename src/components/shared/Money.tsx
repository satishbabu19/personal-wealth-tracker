import { formatCurrency } from "@/lib/finance"
import { usePreferences } from "@/contexts/preferences"

export function Money({
  value,
  decimals = 2,
  className = "",
}: {
  value: number
  decimals?: number
  className?: string
}) {
  const { privacy } = usePreferences()

  return (
    <span className={"financial-value " + className}>
      {privacy
        ? "₹ ••••••"
        : formatCurrency(value, decimals)}
    </span>
  )
}
