import { createClient } from "@/lib/supabase/server"
import { RelatoriosClient } from "./client"

export default async function RelatoriosPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from("profiles")
    .select("church_id")
    .eq("id", user!.id)
    .single()

  const currentYear = new Date().getFullYear()
  const startDate = `${currentYear}-01-01`
  const endDate = `${currentYear}-12-31`

  const [tithes, offerings, expenses, members] = await Promise.all([
    supabase
      .from("tithes")
      .select("amount, tithe_date, payment_method")
      .eq("church_id", profile?.church_id)
      .gte("tithe_date", startDate)
      .lte("tithe_date", endDate),
    supabase
      .from("offerings")
      .select("amount, offering_date, offering_type")
      .eq("church_id", profile?.church_id)
      .gte("offering_date", startDate)
      .lte("offering_date", endDate),
    supabase
      .from("expenses")
      .select("amount, expense_date, category, status")
      .eq("church_id", profile?.church_id)
      .eq("status", "aprovado")
      .gte("expense_date", startDate)
      .lte("expense_date", endDate),
    supabase
      .from("members")
      .select("id, status, join_date")
      .eq("church_id", profile?.church_id),
  ])

  return (
    <RelatoriosClient
      tithes={tithes.data || []}
      offerings={offerings.data || []}
      expenses={expenses.data || []}
      members={members.data || []}
      year={currentYear}
    />
  )
}
