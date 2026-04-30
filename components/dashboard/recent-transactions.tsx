import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { HandCoins, Gift, Receipt } from "lucide-react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

interface Transaction {
  id: string
  type: "dizimo" | "oferta" | "despesa"
  description: string
  amount: number
  date: string
}

interface RecentTransactionsProps {
  transactions: Transaction[]
}

const typeConfig = {
  dizimo: {
    icon: HandCoins,
    label: "Dizimo",
    color: "text-chart-1",
    bgColor: "bg-chart-1/10",
  },
  oferta: {
    icon: Gift,
    label: "Oferta",
    color: "text-chart-2",
    bgColor: "bg-chart-2/10",
  },
  despesa: {
    icon: Receipt,
    label: "Despesa",
    color: "text-destructive",
    bgColor: "bg-destructive/10",
  },
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value)
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Transacoes Recentes</CardTitle>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            Nenhuma transacao registrada ainda.
          </p>
        ) : (
          <div className="space-y-4">
            {transactions.map((transaction) => {
              const config = typeConfig[transaction.type]
              const Icon = config.icon
              return (
                <div
                  key={transaction.id}
                  className="flex items-center gap-4"
                >
                  <div
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full",
                      config.bgColor
                    )}
                  >
                    <Icon className={cn("h-5 w-5", config.color)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {transaction.description}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {config.label} - {format(new Date(transaction.date), "dd MMM yyyy", { locale: ptBR })}
                    </p>
                  </div>
                  <div
                    className={cn(
                      "text-sm font-semibold",
                      transaction.type === "despesa" ? "text-destructive" : "text-foreground"
                    )}
                  >
                    {transaction.type === "despesa" ? "-" : "+"}
                    {formatCurrency(transaction.amount)}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
