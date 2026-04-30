"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { DataTable } from "@/components/dashboard/data-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { Plus, Pencil, Trash2, Search } from "lucide-react"
import type { Member, MemberStatus } from "@/lib/types"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

interface MembrosClientProps {
  initialMembers: Member[]
  churchId: string
  canEdit: boolean
}

export function MembrosClient({ initialMembers, churchId, canEdit }: MembrosClientProps) {
  const [members, setMembers] = useState(initialMembers)
  const [search, setSearch] = useState("")
  const [open, setOpen] = useState(false)
  const [editingMember, setEditingMember] = useState<Member | null>(null)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    status: "ativo" as MemberStatus,
  })
  const router = useRouter()
  const supabase = createClient()

  const filteredMembers = members.filter((member) =>
    `${member.first_name} ${member.last_name}`.toLowerCase().includes(search.toLowerCase())
  )

  const resetForm = () => {
    setFormData({
      first_name: "",
      last_name: "",
      email: "",
      phone: "",
      status: "ativo",
    })
    setEditingMember(null)
  }

  const openEditDialog = (member: Member) => {
    setEditingMember(member)
    setFormData({
      first_name: member.first_name,
      last_name: member.last_name,
      email: member.email || "",
      phone: member.phone || "",
      status: member.status,
    })
    setOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    if (editingMember) {
      const { error } = await supabase
        .from("members")
        .update(formData)
        .eq("id", editingMember.id)

      if (!error) {
        setMembers(members.map((m) =>
          m.id === editingMember.id ? { ...m, ...formData } : m
        ))
      }
    } else {
      const { data, error } = await supabase
        .from("members")
        .insert({ ...formData, church_id: churchId })
        .select()
        .single()

      if (!error && data) {
        setMembers([...members, data])
      }
    }

    setLoading(false)
    setOpen(false)
    resetForm()
    router.refresh()
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir este membro?")) return

    const { error } = await supabase.from("members").delete().eq("id", id)
    if (!error) {
      setMembers(members.filter((m) => m.id !== id))
      router.refresh()
    }
  }

  const columns = [
    {
      key: "name",
      header: "Nome",
      render: (member: Member) => (
        <div>
          <p className="font-medium">{member.first_name} {member.last_name}</p>
          {member.email && (
            <p className="text-sm text-muted-foreground">{member.email}</p>
          )}
        </div>
      ),
    },
    {
      key: "phone",
      header: "Telefone",
      render: (member: Member) => member.phone || "-",
    },
    {
      key: "join_date",
      header: "Data de Entrada",
      render: (member: Member) =>
        format(new Date(member.join_date), "dd/MM/yyyy", { locale: ptBR }),
    },
    {
      key: "status",
      header: "Status",
      render: (member: Member) => (
        <Badge variant={member.status === "ativo" ? "default" : "secondary"}>
          {member.status === "ativo" ? "Ativo" : "Inativo"}
        </Badge>
      ),
    },
    ...(canEdit
      ? [
          {
            key: "actions",
            header: "Acoes",
            render: (member: Member) => (
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => openEditDialog(member)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(member.id)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Membros</h1>
          <p className="text-muted-foreground">
            Gerencie os membros da sua igreja
          </p>
        </div>
        {canEdit && (
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Novo Membro
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingMember ? "Editar Membro" : "Novo Membro"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <FieldGroup>
                  <div className="grid grid-cols-2 gap-4">
                    <Field>
                      <FieldLabel>Nome</FieldLabel>
                      <Input
                        value={formData.first_name}
                        onChange={(e) =>
                          setFormData({ ...formData, first_name: e.target.value })
                        }
                        required
                      />
                    </Field>
                    <Field>
                      <FieldLabel>Sobrenome</FieldLabel>
                      <Input
                        value={formData.last_name}
                        onChange={(e) =>
                          setFormData({ ...formData, last_name: e.target.value })
                        }
                        required
                      />
                    </Field>
                  </div>
                  <Field>
                    <FieldLabel>Email</FieldLabel>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                    />
                  </Field>
                  <Field>
                    <FieldLabel>Telefone</FieldLabel>
                    <Input
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                    />
                  </Field>
                  <Field>
                    <FieldLabel>Status</FieldLabel>
                    <Select
                      value={formData.status}
                      onValueChange={(v) =>
                        setFormData({ ...formData, status: v as MemberStatus })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ativo">Ativo</SelectItem>
                        <SelectItem value="inativo">Inativo</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                </FieldGroup>
                <div className="flex justify-end gap-2 mt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpen(false)}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading && <Spinner className="mr-2" />}
                    {editingMember ? "Salvar" : "Criar"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar membros..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredMembers}
        emptyMessage="Nenhum membro cadastrado"
        emptyDescription="Adicione seu primeiro membro para comecar."
      />
    </div>
  )
}
