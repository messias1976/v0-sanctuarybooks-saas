"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"
import useSWR from "swr"
import { createClient } from "@/lib/supabase/client"
import { Skeleton } from "@/components/ui/skeleton"

interface MonthlyChartProps {
  churchId: string
}

const months = [
  "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
  "Jul", "Ago", "Set", "Out", "Nov", "Dez"
]

async function fetchMonthlyData(churchId: string) {
  const supabase = createClient()
  const currentYear = new Date().getFullYear()
  const startDate = `${currentYear}-01-01`
  const endDate = `${currentYear}-12-31`

  const [tithes, offerings, expenses] = await Promise.all([
    supabase
      .from("tithes")
      .select("amount, tithe_date")
      .eq("church_id", churchId)
      .gte("tithe_date", startDate)
      .lte("tithe_date", endDate),
    supabase
      .from("offerings")
      .select("amount, offering_date")
      .eq("church_id", churchId)
      .gte("offering_date", startDate)
      .lte("offering_date", endDate),
    supabase
      .from("expenses")
      .select("amount, expense_date")
      .eq("church_id", churchId)
      .eq("status", "aprovado")
      .gte("expense_date", startDate)
      .lte("expense_date", endDate),
  ])

  const monthlyData = months.map((month, index) => {
    const monthNum = index + 1
    
    const monthTithes = (tithes.data || [])
      .filter(t => new Date(t.tithe_date).getMonth() + 1 === monthNum)
      .reduce((sum, t) => sum + Number(t.amount), 0)
    
    const monthOfferings = (offerings.data || [])
      .filter(o => new Date(o.offering_date).getMonth() + 1 === monthNum)
      .reduce((sum, o) => sum + Number(o.amount), 0)
    
    const monthExpenses = (expenses.data || [])
      .filter(e => new Date(e.expense_date).getMonth() + 1 === monthNum)
      .reduce((sum, e) => sum + Number(e.amount), 0)

    return {
      name: month,
      dizimos: monthTithes,
      ofertas: monthOfferings,
      despesas: monthExpenses,
    }
  })

  return monthlyData
}

export function MonthlyChart({ churchId }: MonthlyChartProps) {
  const { data, isLoading } = useSWR(
    ["monthly-chart", churchId],
    () => fetchMonthlyData(churchId)
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>Resumo Mensal {new Date().getFullYear()}</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-[300px] w-full" />
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="name" 
                tick={{ fontSize: 12 }}
                className="text-muted-foreground"
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => `R$${(value / 1000).toFixed(0)}k`}
                className="text-muted-foreground"
              />
              <Tooltip
                formatter={(value: number) => [
                  new Intl.NumberFormat("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  }).format(value),
                ]}
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  borderColor: "hsl(var(--border))",
                  borderRadius: "var(--radius)",
                }}
              />
              <Legend />
              <Bar dataKey="dizimos" name="Dizimos" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
              <Bar dataKey="ofertas" name="Ofertas" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
              <Bar dataKey="despesas" name="Despesas" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  )
}
