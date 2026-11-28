import { Pie, PieChart } from "recharts"

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"

import type { ChartConfig } from "@/components/ui/chart"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"

const chartConfig = {
  value: { label: "Value" },
  stocks: {
    label: "Stocks",
    color: "var(--chart-1)",
  },
  mutualFunds: {
    label: "Mutual Funds",
    color: "var(--chart-2)",
  },
  etfs: {
    label: "ETFs",
    color: "var(--chart-3)",
  },
  gold: {
    label: "Gold",
    color: "var(--chart-4)",
  },
  silver: {
    label: "Silver",
    color: "var(--chart-5)",
  },
} satisfies ChartConfig

type Allocation = {
  name: string
  value: number
  fill: string
}

export default function AllocationChart({
  data,
}: {
  data: Allocation[]
}) {
  const chartData = data.filter((item) => item.value > 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Asset allocation</CardTitle>
        <CardDescription>
          Distribution of your investments
        </CardDescription>
      </CardHeader>

      <CardContent>
        {chartData.length === 0 ? (
          <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
            No investment allocation available.
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="mx-auto h-[280px] w-full"
          >
            <PieChart>
              <ChartTooltip
                content={<ChartTooltipContent hideLabel />}
              />

              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={3}
              />

              <ChartLegend
                content={
                  <ChartLegendContent nameKey="name" />
                }
                className="flex-wrap gap-2"
              />
            </PieChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
