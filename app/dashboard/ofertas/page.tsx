import { createClient } from "@/lib/supabase/server"
import { OfertasClient } from "./client"

export default async function OfertasPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from("profiles")
    .select("church_id, role")
    .eq("id", user!.id)
    .single()

  const { data: offerings } = await supabase
    .from("offerings")
    .select("*, member:members(first_name, last_name)")
    .eq("church_id", profile?.church_id)
    .order("offering_date", { ascending: false })

  const { data: members } = await supabase
    .from("members")
    .select("id, first_name, last_name")
    .eq("church_id", profile?.church_id)
    .eq("status", "ativo")
    .order("first_name")

  const canEdit = profile?.role === "admin" || profile?.role === "tesoureiro"

  return (
    <OfertasClient
      initialOfferings={offerings || []}
      members={members || []}
      churchId={profile?.church_id || ""}
      canEdit={canEdit}
    />
  )
}
