"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import type { Profile, Church } from "@/lib/types"
import {
  BookOpen,
  LayoutDashboard,
  Users,
  HandCoins,
  Gift,
  Receipt,
  BarChart3,
  Settings,
} from "lucide-react"

interface DashboardSidebarProps {
  profile: Profile
  church: Church
}

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, adminOnly: false },
  { name: "Membros", href: "/dashboard/membros", icon: Users, adminOnly: false },
  { name: "Dizimos", href: "/dashboard/dizimos", icon: HandCoins, adminOnly: false },
  { name: "Ofertas", href: "/dashboard/ofertas", icon: Gift, adminOnly: false },
  { name: "Despesas", href: "/dashboard/despesas", icon: Receipt, adminOnly: false },
  { name: "Relatorios", href: "/dashboard/relatorios", icon: BarChart3, adminOnly: false },
  { name: "Equipe", href: "/dashboard/equipe", icon: Settings, adminOnly: true },
]

export function DashboardSidebar({ profile, church }: DashboardSidebarProps) {
  const pathname = usePathname()

  return (
    <aside className="fixed inset-y-0 left-0 z-50 hidden w-64 flex-col bg-sidebar lg:flex">
      <div className="flex h-16 items-center gap-2 px-6 border-b border-sidebar-border">
        <BookOpen className="h-7 w-7 text-sidebar-primary" />
        <span className="text-lg font-bold text-sidebar-foreground">SanctuaryBooks</span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {navigation
            .filter((item) => !item.adminOnly || profile.role === "admin")
            .map((item) => {
              const isActive = pathname === item.href
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.name}
                  </Link>
                </li>
              )
            })}
        </ul>
      </nav>

      <div className="border-t border-sidebar-border p-4">
        <div className="rounded-lg bg-sidebar-accent/50 p-3">
          <p className="text-xs font-medium text-sidebar-foreground/70">Igreja</p>
          <p className="text-sm font-semibold text-sidebar-foreground truncate">
            {church.name}
          </p>
          <p className="text-xs text-sidebar-foreground/60 mt-1 capitalize">
            {profile.role}
          </p>
        </div>
      </div>
    </aside>
  )
}
