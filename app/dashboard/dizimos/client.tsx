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
import { Plus, Pencil, Trash2, HandCoins } from "lucide-react"
import type { Tithe, PaymentMethod } from "@/lib/types"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

interface DizimosClientProps {
  initialTithes: (Tithe & { member?: { first_name: string; last_name: string } | null })[]
  members: { id: string; first_name: string; last_name: string }[]
  churchId: string
  canEdit: boolean
}

const paymentMethods: { value: PaymentMethod; label: string }[] = [
  { value: "dinheiro", label: "Dinheiro" },
  { value: "pix", label: "PIX" },
  { value: "cartao", label: "Cartao" },
  { value: "transferencia", label: "Transferencia" },
]

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value)
}

export function DizimosClient({ initialTithes, members, churchId, canEdit }: DizimosClientProps) {
  const [tithes, setTithes] = useState(initialTithes)
  const [open, setOpen] = useState(false)
  const [editingTithe, setEditingTithe] = useState<Tithe | null>(null)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    member_id: "",
    amount: "",
    tithe_date: new Date().toISOString().split("T")[0],
    payment_method: "dinheiro" as PaymentMethod,
    notes: "",
  })
  const router = useRouter()
  const supabase = createClient()

  const total = tithes.reduce((sum, t) => sum + Number(t.amount), 0)

  const resetForm = () => {
    setFormData({
      member_id: "",
      amount: "",
      tithe_date: new Date().toISOString().split("T")[0],
      payment_method: "dinheiro",
      notes: "",
    })
    setEditingTithe(null)
  }

  const openEditDialog = (tithe: Tithe) => {
    setEditingTithe(tithe)
    setFormData({
      member_id: tithe.member_id || "",
      amount: tithe.amount.toString(),
      tithe_date: tithe.tithe_date,
      payment_method: tithe.payment_method,
      notes: tithe.notes || "",
    })
    setOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const data = {
      member_id: formData.member_id || null,
      amount: parseFloat(formData.amount),
      tithe_date: formData.tithe_date,
      payment_method: formData.payment_method,
      notes: formData.notes || null,
    }

    if (editingTithe) {
      const { error } = await supabase
        .from("tithes")
        .update(data)
        .eq("id", editingTithe.id)

      if (!error) {
        router.refresh()
      }
    } else {
      const { error } = await supabase
        .from("tithes")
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
    if (!confirm("Tem certeza que deseja excluir este dizimo?")) return

    const { error } = await supabase.from("tithes").delete().eq("id", id)
    if (!error) {
      setTithes(tithes.filter((t) => t.id !== id))
      router.refresh()
    }
  }

  const columns = [
    {
      key: "member",
      header: "Membro",
      render: (tithe: Tithe & { member?: { first_name: string; last_name: string } | null }) =>
        tithe.member ? `${tithe.member.first_name} ${tithe.member.last_name}` : "Anonimo",
    },
    {
      key: "amount",
      header: "Valor",
      render: (tithe: Tithe) => (
        <span className="font-medium text-chart-1">
          {formatCurrency(Number(tithe.amount))}
        </span>
      ),
    },
    {
      key: "tithe_date",
      header: "Data",
      render: (tithe: Tithe) =>
        format(new Date(tithe.tithe_date), "dd/MM/yyyy", { locale: ptBR }),
    },
    {
      key: "payment_method",
      header: "Forma de Pagamento",
      render: (tithe: Tithe) => (
        <Badge variant="outline" className="capitalize">
          {tithe.payment_method}
        </Badge>
      ),
    },
    ...(canEdit
      ? [
          {
            key: "actions",
            header: "Acoes",
            render: (tithe: Tithe) => (
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => openEditDialog(tithe)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(tithe.id)}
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
          <h1 className="text-2xl font-bold tracking-tight">Dizimos</h1>
          <p className="text-muted-foreground">
            Total: {formatCurrency(total)}
          </p>
        </div>
        {canEdit && (
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Novo Dizimo
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingTithe ? "Editar Dizimo" : "Novo Dizimo"}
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
                      value={formData.tithe_date}
                      onChange={(e) =>
                        setFormData({ ...formData, tithe_date: e.target.value })
                      }
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel>Forma de Pagamento</FieldLabel>
                    <Select
                      value={formData.payment_method}
                      onValueChange={(v) =>
                        setFormData({ ...formData, payment_method: v as PaymentMethod })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {paymentMethods.map((method) => (
                          <SelectItem key={method.value} value={method.value}>
                            {method.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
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
                    {editingTithe ? "Salvar" : "Criar"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <DataTable
        columns={columns}
        data={tithes}
        emptyMessage="Nenhum dizimo registrado"
        emptyDescription="Registre o primeiro dizimo para comecar."
      />
    </div>
  )
}
