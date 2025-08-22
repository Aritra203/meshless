"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { consumerService, type ConsumerMetrics } from "@/lib/consumer"
import { authService } from "@/lib/auth"
import { TrendingDown, Zap, AlertTriangle } from "lucide-react"
import { Area, AreaChart, Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts"

export function SpendingAnalytics() {
  const [metrics, setMetrics] = useState<ConsumerMetrics | null>(null)
  const [preferences, setPreferences] = useState<{ monthlyBudget: number }>({ monthlyBudget: 150 })
  const [isLoading, setIsLoading] = useState(true)

  const user = authService.getCurrentUserSync()

  useEffect(() => {
    loadMetrics()
    loadPreferences()
  }, [])

  const loadMetrics = async () => {
    if (!user) return

    try {
      const consumerMetrics = await consumerService.getConsumerMetrics(user.id)
      setMetrics(consumerMetrics)
    } catch (error) {
      console.error("Failed to load consumer metrics:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const loadPreferences = async () => {
    if (!user) return

    try {
      const consumerPrefs = await consumerService.getConsumerPreferences(user.id)
      setPreferences({ monthlyBudget: consumerPrefs.maxHourlySpending * 24 * 30 }) // Estimate monthly from hourly
    } catch (error) {
      console.error("Failed to load consumer preferences:", error)
    }
  }

  if (isLoading || !metrics) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="animate-pulse">
              <div className="h-4 bg-muted rounded w-1/2 mb-4"></div>
              <div className="h-32 bg-muted rounded"></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="animate-pulse">
              <div className="h-4 bg-muted rounded w-1/2 mb-4"></div>
              <div className="h-32 bg-muted rounded"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const monthlyData = metrics.monthlySpending.map((spending, index) => ({
    month: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][index],
    spending,
  }))

  const chartConfig = {
    spending: {
      label: "Spending",
      color: "hsl(var(--chart-1))",
    },
    data: {
      label: "Data",
      color: "hsl(var(--chart-2))",
    },
    cost: {
      label: "Cost",
      color: "hsl(var(--chart-3))",
    },
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-500" />
            Monthly Spending
          </CardTitle>
          <CardDescription>Token spending over the past 12 months</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig}>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={monthlyData}>
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tickFormatter={(value) => value.slice(0, 3)}
                />
                <YAxis hide />
                <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
                <Area
                  dataKey="spending"
                  type="natural"
                  fill="var(--color-spending)"
                  fillOpacity={0.4}
                  stroke="var(--color-spending)"
                  stackId="a"
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-4">
            <TrendingDown className="w-4 h-4 text-green-500" />
            <span>-8% from last month</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-primary" />
            Weekly Usage & Cost
          </CardTitle>
          <CardDescription>Data usage and costs over the past week</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig}>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={metrics.dailyUsage}>
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis hide />
                <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dashed" />} />
                <Bar dataKey="cost" fill="var(--color-cost)" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-4">
            <span>
              Average daily cost:{" "}
              {Math.round(metrics.dailyUsage.reduce((acc, day) => acc + day.cost, 0) / metrics.dailyUsage.length)}{" "}
              tokens
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Budget Alert */}
      <Card className="lg:col-span-2 border-yellow-500/50 bg-yellow-500/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-yellow-600">
            <AlertTriangle className="w-5 h-5" />
            Budget Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 rounded-lg bg-background/50">
              <div className="text-2xl font-bold text-yellow-500">{metrics.currentMonthSpending}</div>
              <div className="text-sm text-muted-foreground">Spent This Month</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-background/50">
              <div className="text-2xl font-bold text-green-500">{preferences.monthlyBudget}</div>
              <div className="text-sm text-muted-foreground">Monthly Budget</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-background/50">
              <div className="text-2xl font-bold text-blue-500">
                {Math.max(0, preferences.monthlyBudget - metrics.currentMonthSpending)}
              </div>
              <div className="text-sm text-muted-foreground">Remaining</div>
            </div>
          </div>
          <div className="mt-4 text-sm text-yellow-600">
            {metrics.currentMonthSpending > preferences.monthlyBudget * 0.8
              ? "You're approaching your monthly budget limit. Consider monitoring your usage."
              : "You're on track with your spending. Consider setting up auto-alerts for budget management."}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
