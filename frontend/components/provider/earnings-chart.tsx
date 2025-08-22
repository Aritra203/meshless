"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { providerService, type ProviderMetrics } from "@/lib/provider"
import { authService } from "@/lib/auth"
import { TrendingUp, Zap } from "lucide-react"
import { Area, AreaChart, Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts"

export function EarningsChart() {
  const [metrics, setMetrics] = useState<ProviderMetrics | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const user = authService.getCurrentUserSync()

  useEffect(() => {
    loadMetrics()
  }, [])

  const loadMetrics = async () => {
    if (!user) return

    try {
      const providerMetrics = await providerService.getProviderMetrics(user.id)
      setMetrics(providerMetrics)
    } catch (error) {
      console.error("Failed to load provider metrics:", error)
    } finally {
      setIsLoading(false)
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

  const monthlyData = metrics.monthlyEarnings.map((earnings, index) => ({
    month: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][index],
    earnings,
  }))

  const chartConfig = {
    earnings: {
      label: "Earnings",
      color: "hsl(var(--chart-1))",
    },
    bandwidth: {
      label: "Bandwidth",
      color: "hsl(var(--chart-2))",
    },
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-500" />
            Monthly Earnings
          </CardTitle>
          <CardDescription>Token earnings over the past 12 months</CardDescription>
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
                  dataKey="earnings"
                  type="natural"
                  fill="var(--color-earnings)"
                  fillOpacity={0.4}
                  stroke="var(--color-earnings)"
                  stackId="a"
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-4">
            <TrendingUp className="w-4 h-4 text-green-500" />
            <span>+12% from last month</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Weekly Bandwidth Usage
          </CardTitle>
          <CardDescription>Bandwidth shared over the past week</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig}>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={metrics.dailyUsage}>
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis hide />
                <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dashed" />} />
                <Bar dataKey="bandwidth" fill="var(--color-bandwidth)" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-4">
            <span>
              Average:{" "}
              {Math.round(metrics.dailyUsage.reduce((acc, day) => acc + day.bandwidth, 0) / metrics.dailyUsage.length)}{" "}
              Mbps
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
