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
import { Plus, Pencil, Trash2, Check, X } from "lucide-react"
import type { Expense, ExpenseCategory, ExpenseStatus, UserRole } from "@/lib/types"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

interface DespesasClientProps {
  initialExpenses: Expense[]
  churchId: string
  canEdit: boolean
  userRole: UserRole
}

const expenseCategories: { value: ExpenseCategory; label: string }[] = [
  { value: "contas", label: "Contas" },
  { value: "salarios", label: "Salarios" },
  { value: "manutencao", label: "Manutencao" },
  { value: "material", label: "Material" },
  { value: "eventos", label: "Eventos" },
  { value: "outros", label: "Outros" },
]

const statusConfig = {
  pendente: { label: "Pendente", variant: "secondary" as const },
  aprovado: { label: "Aprovado", variant: "default" as const },
  rejeitado: { label: "Rejeitado", variant: "destructive" as const },
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value)
}

export function DespesasClient({ initialExpenses, churchId, canEdit, userRole }: DespesasClientProps) {
  const [expenses, setExpenses] = useState(initialExpenses)
  const [open, setOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    description: "",
    amount: "",
    expense_date: new Date().toISOString().split("T")[0],
    category: "outros" as ExpenseCategory,
    notes: "",
  })
  const router = useRouter()
  const supabase = createClient()

  const total = expenses.filter((e) => e.status === "aprovado").reduce((sum, e) => sum + Number(e.amount), 0)
  const totalPendente = expenses.filter((e) => e.status === "pendente").reduce((sum, e) => sum + Number(e.amount), 0)

  const resetForm = () => {
    setFormData({
      description: "",
      amount: "",
      expense_date: new Date().toISOString().split("T")[0],
      category: "outros",
      notes: "",
    })
    setEditingExpense(null)
  }

  const openEditDialog = (expense: Expense) => {
    setEditingExpense(expense)
    setFormData({
      description: expense.description,
      amount: expense.amount.toString(),
      expense_date: expense.expense_date,
      category: expense.category,
      notes: expense.notes || "",
    })
    setOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const data = {
      description: formData.description,
      amount: parseFloat(formData.amount),
      expense_date: formData.expense_date,
      category: formData.category,
      notes: formData.notes || null,
    }

    if (editingExpense) {
      const { error } = await supabase
        .from("expenses")
        .update(data)
        .eq("id", editingExpense.id)

      if (!error) {
        router.refresh()
      }
    } else {
      const { error } = await supabase
        .from("expenses")
        .insert({ ...data, church_id: churchId, status: "pendente" })

      if (!error) {
        router.refresh()
      }
    }

    setLoading(false)
    setOpen(false)
    resetForm()
  }

  const handleStatusChange = async (id: string, status: ExpenseStatus) => {
    const { error } = await supabase
      .from("expenses")
      .update({ status })
      .eq("id", id)

    if (!error) {
      setExpenses(expenses.map((e) => (e.id === id ? { ...e, status } : e)))
      router.refresh()
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir esta despesa?")) return

    const { error } = await supabase.from("expenses").delete().eq("id", id)
    if (!error) {
      setExpenses(expenses.filter((e) => e.id !== id))
      router.refresh()
    }
  }

  const columns = [
    {
      key: "description",
      header: "Descricao",
      render: (expense: Expense) => (
        <div>
          <p className="font-medium">{expense.description}</p>
          {expense.notes && (
            <p className="text-sm text-muted-foreground truncate max-w-[200px]">
              {expense.notes}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "amount",
      header: "Valor",
      render: (expense: Expense) => (
        <span className="font-medium text-destructive">
          {formatCurrency(Number(expense.amount))}
        </span>
      ),
    },
    {
      key: "expense_date",
      header: "Data",
      render: (expense: Expense) =>
        format(new Date(expense.expense_date), "dd/MM/yyyy", { locale: ptBR }),
    },
    {
      key: "category",
      header: "Categoria",
      render: (expense: Expense) => (
        <Badge variant="outline" className="capitalize">
          {expenseCategories.find((c) => c.value === expense.category)?.label}
        </Badge>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (expense: Expense) => {
        const config = statusConfig[expense.status]
        return (
          <div className="flex items-center gap-2">
            <Badge variant={config.variant}>{config.label}</Badge>
            {expense.status === "pendente" && userRole === "admin" && (
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => handleStatusChange(expense.id, "aprovado")}
                >
                  <Check className="h-4 w-4 text-accent" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => handleStatusChange(expense.id, "rejeitado")}
                >
                  <X className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            )}
          </div>
        )
      },
    },
    ...(canEdit
      ? [
          {
            key: "actions",
            header: "Acoes",
            render: (expense: Expense) => (
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => openEditDialog(expense)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                {userRole === "admin" && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(expense.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                )}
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
          <h1 className="text-2xl font-bold tracking-tight">Despesas</h1>
          <div className="flex gap-4 text-sm">
            <p className="text-muted-foreground">
              Total Aprovado: <span className="font-medium text-destructive">{formatCurrency(total)}</span>
            </p>
            {totalPendente > 0 && (
              <p className="text-muted-foreground">
                Pendente: <span className="font-medium">{formatCurrency(totalPendente)}</span>
              </p>
            )}
          </div>
        </div>
        {canEdit && (
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Nova Despesa
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingExpense ? "Editar Despesa" : "Nova Despesa"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <FieldGroup>
                  <Field>
                    <FieldLabel>Descricao</FieldLabel>
                    <Input
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                      required
                    />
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
                      value={formData.expense_date}
                      onChange={(e) =>
                        setFormData({ ...formData, expense_date: e.target.value })
                      }
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel>Categoria</FieldLabel>
                    <Select
                      value={formData.category}
                      onValueChange={(v) =>
                        setFormData({ ...formData, category: v as ExpenseCategory })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {expenseCategories.map((cat) => (
                          <SelectItem key={cat.value} value={cat.value}>
                            {cat.label}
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
                    {editingExpense ? "Salvar" : "Criar"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <DataTable
        columns={columns}
        data={expenses}
        emptyMessage="Nenhuma despesa registrada"
        emptyDescription="Registre a primeira despesa para comecar."
      />
    </div>
  )
}
