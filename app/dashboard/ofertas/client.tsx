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
import { Textarea } from "@/components/ui/textarea"
import { Plus, Pencil, Trash2 } from "lucide-react"
import type { Offering, OfferingType } from "@/lib/types"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

interface OfertasClientProps {
  initialOfferings: (Offering & { member?: { first_name: string; last_name: string } | null })[]
  members: { id: string; first_name: string; last_name: string }[]
  churchId: string
  canEdit: boolean
}

const offeringTypes: { value: OfferingType; label: string }[] = [
  { value: "geral", label: "Geral" },
  { value: "missoes", label: "Missoes" },
  { value: "construcao", label: "Construcao" },
  { value: "campanha", label: "Campanha" },
]

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value)
}

export function OfertasClient({ initialOfferings, members, churchId, canEdit }: OfertasClientProps) {
  const [offerings, setOfferings] = useState(initialOfferings)
  const [open, setOpen] = useState(false)
  const [editingOffering, setEditingOffering] = useState<Offering | null>(null)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    member_id: "",
    amount: "",
    offering_date: new Date().toISOString().split("T")[0],
    offering_type: "geral" as OfferingType,
    campaign_name: "",
    notes: "",
  })
  const router = useRouter()
  const supabase = createClient()

  const total = offerings.reduce((sum, o) => sum + Number(o.amount), 0)

  const resetForm = () => {
    setFormData({
      member_id: "",
      amount: "",
      offering_date: new Date().toISOString().split("T")[0],
      offering_type: "geral",
      campaign_name: "",
      notes: "",
    })
    setEditingOffering(null)
  }

  const openEditDialog = (offering: Offering) => {
    setEditingOffering(offering)
    setFormData({
      member_id: offering.member_id || "",
      amount: offering.amount.toString(),
      offering_date: offering.offering_date,
      offering_type: offering.offering_type,
      campaign_name: offering.campaign_name || "",
      notes: offering.notes || "",
    })
    setOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const data = {
      member_id: formData.member_id || null,
      amount: parseFloat(formData.amount),
      offering_date: formData.offering_date,
      offering_type: formData.offering_type,
      campaign_name: formData.campaign_name || null,
      notes: formData.notes || null,
    }

    if (editingOffering) {
      const { error } = await supabase
        .from("offerings")
        .update(data)
        .eq("id", editingOffering.id)

      if (!error) {
        router.refresh()
      }
    } else {
      const { error } = await supabase
        .from("offerings")
        .insert({ ...data, church_id: churchId })

      if (!error) {
        router.refresh()
      }
    }

    setLoading(false)
    setOpen(false)
    resetForm()
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir esta oferta?")) return

    const { error } = await supabase.from("offerings").delete().eq("id", id)
    if (!error) {
      setOfferings(offerings.filter((o) => o.id !== id))
      router.refresh()
    }
  }

  const columns = [
    {
      key: "member",
      header: "Membro",
      render: (offering: Offering & { member?: { first_name: string; last_name: string } | null }) =>
        offering.member ? `${offering.member.first_name} ${offering.member.last_name}` : "Anonimo",
    },
    {
      key: "amount",
      header: "Valor",
      render: (offering: Offering) => (
        <span className="font-medium text-chart-2">
          {formatCurrency(Number(offering.amount))}
        </span>
      ),
    },
    {
      key: "offering_date",
      header: "Data",
      render: (offering: Offering) =>
        format(new Date(offering.offering_date), "dd/MM/yyyy", { locale: ptBR }),
    },
    {
      key: "offering_type",
      header: "Tipo",
      render: (offering: Offering) => (
        <Badge variant="outline" className="capitalize">
          {offeringTypes.find((t) => t.value === offering.offering_type)?.label}
        </Badge>
      ),
    },
    ...(canEdit
      ? [
          {
            key: "actions",
            header: "Acoes",
            render: (offering: Offering) => (
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => openEditDialog(offering)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(offering.id)}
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
          <h1 className="text-2xl font-bold tracking-tight">Ofertas</h1>
          <p className="text-muted-foreground">
            Total: {formatCurrency(total)}
          </p>
        </div>
        {canEdit && (
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Nova Oferta
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingOffering ? "Editar Oferta" : "Nova Oferta"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <FieldGroup>
                  <Field>
                    <FieldLabel>Membro (opcional)</FieldLabel>
                    <Select
                      value={formData.member_id}
                      onValueChange={(v) =>
                        setFormData({ ...formData, member_id: v })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um membro" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">Anonimo</SelectItem>
                        {members.map((member) => (
                          <SelectItem key={member.id} value={member.id}>
                            {member.first_name} {member.last_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel>Valor</FieldLabel>
                    <Input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={formData.amount}
                      onChange={(e) =>
                        setFormData({ ...formData, amount: e.target.value })
                      }
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel>Data</FieldLabel>
                    <Input
                      type="date"
                      value={formData.offering_date}
                      onChange={(e) =>
                        setFormData({ ...formData, offering_date: e.target.value })
                      }
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel>Tipo de Oferta</FieldLabel>
                    <Select
                      value={formData.offering_type}
                      onValueChange={(v) =>
                        setFormData({ ...formData, offering_type: v as OfferingType })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {offeringTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  {formData.offering_type === "campanha" && (
                    <Field>
                      <FieldLabel>Nome da Campanha</FieldLabel>
                      <Input
                        value={formData.campaign_name}
                        onChange={(e) =>
                          setFormData({ ...formData, campaign_name: e.target.value })
                        }
                      />
                    </Field>
                  )}
                  <Field>
                    <FieldLabel>Observacoes</FieldLabel>
                    <Textarea
                      value={formData.notes}
                      onChange={(e) =>
                        setFormData({ ...formData, notes: e.target.value })
                      }
                      rows={2}
                    />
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
                    {editingOffering ? "Salvar" : "Criar"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <DataTable
        columns={columns}
        data={offerings}
        emptyMessage="Nenhuma oferta registrada"
        emptyDescription="Registre a primeira oferta para comecar."
      />
    </div>
  )
}
