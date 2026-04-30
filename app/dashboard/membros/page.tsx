import { createClient } from "@/lib/supabase/server"
import { MembrosClient } from "./client"

export default async function MembrosPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from("profiles")
    .select("church_id, role")
    .eq("id", user!.id)
    .single()

  const { data: members } = await supabase
    .from("members")
    .select("*")
    .eq("church_id", profile?.church_id)
    .order("first_name", { ascending: true })

  const canEdit = profile?.role === "admin" || profile?.role === "tesoureiro"

  return (
    <MembrosClient
      initialMembers={members || []}
      churchId={profile?.church_id || ""}
      canEdit={canEdit}
    />
  )
}
