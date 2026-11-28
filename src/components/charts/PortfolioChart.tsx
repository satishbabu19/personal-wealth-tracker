import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts"

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

import type { ChartConfig } from "@/components/ui/chart"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"

type PortfolioPoint = {
  date: string
  invested: number
  value: number
}

const chartConfig = {
  invested: {
    label: "Invested amount",
    color: "var(--chart-2)",
  },
  value: {
    label: "Portfolio value",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig

export default function PortfolioChart({
  data,
}: {
  data: PortfolioPoint[]
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Portfolio performance</CardTitle>
        <CardDescription>
          Investment value over time
        </CardDescription>
      </CardHeader>

      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
            Portfolio history will appear here.
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="h-[280px] w-full"
          >
            <AreaChart data={data}>
              <defs>
                <linearGradient
                  id="fillValue"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor="var(--color-value)"
                    stopOpacity={0.6}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--color-value)"
                    stopOpacity={0.05}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid vertical={false} />

              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={(date) =>
                  new Date(date).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    timeZone: "UTC",
                  })
                }
              />

              <YAxis
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) =>
                  "₹" + Number(value).toLocaleString("en-IN", {
                    notation: "compact",
                  })
                }
              />

              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent />}
              />

              <Area
                dataKey="value"
                type="monotone"
                fill="url(#fillValue)"
                stroke="var(--color-value)"
                strokeWidth={2}
              />

              <Area
                dataKey="invested"
                type="monotone"
                fill="none"
                stroke="var(--color-invested)"
                strokeWidth={2}
                strokeDasharray="5 5"
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
