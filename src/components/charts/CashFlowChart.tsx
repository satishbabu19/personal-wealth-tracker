import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
} from "recharts"

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

import type {
  ChartConfig,
} from "@/components/ui/chart"

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card"

import { usePreferences } from "@/contexts/preferences"

type CashFlowData = {
  month: string
  income: number
  expense: number
}

const chartConfig = {
  income: {
    label: "Income",
    color: "var(--chart-2)",
  },
  expense: {
    label: "Expenses",
    color: "var(--chart-4)",
  },
} satisfies ChartConfig

export function CashFlowChart({
  data,
}: {
  data: CashFlowData[]
}) {
  const { privacy } = usePreferences()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Income & Expenses</CardTitle>
        <CardDescription>
          Cash flow over the last six months
        </CardDescription>
      </CardHeader>

      <CardContent>
        {privacy ? (
          <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
            Chart hidden in privacy mode
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="h-[260px] w-full"
          >
            <BarChart accessibilityLayer data={data}>
              <CartesianGrid vertical={false} />

              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tickMargin={10}
              />

              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent />}
              />

              <Bar
                dataKey="income"
                fill="var(--color-income)"
                radius={[6, 6, 0, 0]}
              />

              <Bar
                dataKey="expense"
                fill="var(--color-expense)"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
