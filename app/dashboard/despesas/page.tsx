import { createClient } from "@/lib/supabase/server"
import { DespesasClient } from "./client"

export default async function DespesasPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from("profiles")
    .select("church_id, role")
    .eq("id", user!.id)
    .single()

  const { data: expenses } = await supabase
    .from("expenses")
    .select("*")
    .eq("church_id", profile?.church_id)
    .order("expense_date", { ascending: false })

  const canEdit = profile?.role === "admin" || profile?.role === "tesoureiro"

  return (
    <DespesasClient
      initialExpenses={expenses || []}
      churchId={profile?.church_id || ""}
      canEdit={canEdit}
      userRole={profile?.role || "visualizador"}
    />
  )
}
