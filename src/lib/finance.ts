export function formatCurrency(
  value: number,
  decimals = 2
) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

export function formatPercent(value: number) {
  return `${value.toFixed(2)}%`
}

export function todayIST() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date())

  const get = (type: string) =>
    parts.find(part => part.type === type)?.value || ""

  return `${get("year")}-${get("month")}-${get("day")}`
}

export function formatDate(value: string) {
  return new Date(value + "T00:00:00").toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  )
}

export function toPaise(value: number | string) {
  return Math.round(Number(value) * 100)
}

export function validAmount(value: string) {
  return /^\d+(\.\d{1,2})?$/.test(value)
    && Number.isFinite(Number(value))
    && Number(value) > 0
    && Number(value) <= 9999999999999
}
