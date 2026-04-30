import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  BookOpen,
  HandCoins,
  Gift,
  Receipt,
  Users,
  BarChart3,
  Shield,
  Smartphone,
  ArrowRight,
} from "lucide-react"

const features = [
  {
    icon: HandCoins,
    title: "Controle de Dizimos",
    description: "Registre e acompanhe todos os dizimos recebidos com facilidade.",
  },
  {
    icon: Gift,
    title: "Gestao de Ofertas",
    description: "Organize ofertas por tipo: geral, missoes, construcao e campanhas.",
  },
  {
    icon: Receipt,
    title: "Controle de Despesas",
    description: "Categorize e aprove despesas com fluxo de aprovacao.",
  },
  {
    icon: Users,
    title: "Cadastro de Membros",
    description: "Mantenha os dados dos membros da igreja organizados.",
  },
  {
    icon: BarChart3,
    title: "Relatorios Completos",
    description: "Visualize graficos e analises financeiras detalhadas.",
  },
  {
    icon: Shield,
    title: "Seguranca Total",
    description: "Dados protegidos com controle de acesso por funcao.",
  },
]

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2 text-primary">
            <BookOpen className="h-7 w-7" />
            <span className="text-xl font-bold">SanctuaryBooks</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild>
              <Link href="/auth/login">Entrar</Link>
            </Button>
            <Button asChild>
              <Link href="/auth/sign-up">Comecar Gratis</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-4 py-16 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold tracking-tight lg:text-5xl text-balance">
            Gestao financeira simples para sua igreja
          </h1>
          <p className="mt-6 text-lg text-muted-foreground text-pretty">
            O SanctuaryBooks foi criado para ajudar pastores e tesoureiros a gerenciar 
            as financas da igreja de forma simples, organizada e transparente.
          </p>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Button size="lg" asChild>
              <Link href="/auth/sign-up">
                Comecar Gratis
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/auth/login">Ja tenho uma conta</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-muted/50 py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">
              Tudo que voce precisa em um so lugar
            </h2>
            <p className="mt-4 text-muted-foreground">
              Ferramentas intuitivas para facilitar o dia a dia da tesouraria
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title} className="bg-card">
                <CardHeader>
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="mt-4">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-16 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight">
            Pronto para organizar as financas da sua igreja?
          </h2>
          <p className="mt-4 text-muted-foreground">
            Cadastre-se gratuitamente e comece a usar hoje mesmo.
          </p>
          <Button size="lg" className="mt-8" asChild>
            <Link href="/auth/sign-up">
              Criar minha conta gratis
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-card py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2 text-muted-foreground">
              <BookOpen className="h-5 w-5" />
              <span className="font-medium">SanctuaryBooks</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {new Date().getFullYear()} SanctuaryBooks. Feito com fe.
            </p>
          </div>
        </div>
      </footer>
    </main>
  )
}
