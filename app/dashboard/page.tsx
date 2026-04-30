import { createClient } from "@/lib/supabase/server"
import { StatsCard } from "@/components/dashboard/stats-card"
import { RecentTransactions } from "@/components/dashboard/recent-transactions"
import { MonthlyChart } from "@/components/dashboard/monthly-chart"
import {
  HandCoins,
  Gift,
  Receipt,
  Users,
  TrendingUp,
} from "lucide-react"

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value)
}

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from("profiles")
    .select("church_id")
    .eq("id", user!.id)
    .single()

  const churchId = profile?.church_id

  // Fetch stats
  const [tithesResult, offeringsResult, expensesResult, membersResult] = await Promise.all([
    supabase
      .from("tithes")
      .select("amount")
      .eq("church_id", churchId),
    supabase
      .from("offerings")
      .select("amount")
      .eq("church_id", churchId),
    supabase
      .from("expenses")
      .select("amount")
      .eq("church_id", churchId)
      .eq("status", "aprovado"),
    supabase
      .from("members")
      .select("id", { count: "exact" })
      .eq("church_id", churchId)
      .eq("status", "ativo"),
  ])

  const totalTithes = tithesResult.data?.reduce((sum, t) => sum + Number(t.amount), 0) || 0
  const totalOfferings = offeringsResult.data?.reduce((sum, o) => sum + Number(o.amount), 0) || 0
  const totalExpenses = expensesResult.data?.reduce((sum, e) => sum + Number(e.amount), 0) || 0
  const totalMembers = membersResult.count || 0
  const balance = totalTithes + totalOfferings - totalExpenses

  // Fetch recent transactions
  const [recentTithes, recentOfferings, recentExpenses] = await Promise.all([
    supabase
      .from("tithes")
      .select("*, member:members(first_name, last_name)")
      .eq("church_id", churchId)
      .order("tithe_date", { ascending: false })
      .limit(5),
    supabase
      .from("offerings")
      .select("*, member:members(first_name, last_name)")
      .eq("church_id", churchId)
      .order("offering_date", { ascending: false })
      .limit(5),
    supabase
      .from("expenses")
      .select("*")
      .eq("church_id", churchId)
      .order("expense_date", { ascending: false })
      .limit(5),
  ])

  const transactions = [
    ...(recentTithes.data || []).map(t => ({
      id: t.id,
      type: "dizimo" as const,
      description: t.member ? `${t.member.first_name} ${t.member.last_name}` : "Anonimo",
      amount: Number(t.amount),
      date: t.tithe_date,
    })),
    ...(recentOfferings.data || []).map(o => ({
      id: o.id,
      type: "oferta" as const,
      description: o.member ? `${o.member.first_name} ${o.member.last_name}` : "Anonimo",
      amount: Number(o.amount),
      date: o.offering_date,
    })),
    ...(recentExpenses.data || []).map(e => ({
      id: e.id,
      type: "despesa" as const,
      description: e.description,
      amount: Number(e.amount),
      date: e.expense_date,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Visao geral das financas da sua igreja
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <StatsCard
          title="Total de Dizimos"
          value={formatCurrency(totalTithes)}
          icon={HandCoins}
        />
        <StatsCard
          title="Total de Ofertas"
          value={formatCurrency(totalOfferings)}
          icon={Gift}
        />
        <StatsCard
          title="Total de Despesas"
          value={formatCurrency(totalExpenses)}
          icon={Receipt}
        />
        <StatsCard
          title="Membros Ativos"
          value={totalMembers.toString()}
          icon={Users}
        />
        <StatsCard
          title="Saldo"
          value={formatCurrency(balance)}
          icon={TrendingUp}
          className={balance >= 0 ? "border-accent/50" : "border-destructive/50"}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <MonthlyChart churchId={churchId!} />
        <RecentTransactions transactions={transactions} />
      </div>
    </div>
  )
}
