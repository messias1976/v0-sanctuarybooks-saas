export type UserRole = 'admin' | 'tesoureiro' | 'contador' | 'visualizador'

export interface Profile {
  id: string
  church_id: string
  first_name: string | null
  last_name: string | null
  role: UserRole
  created_at: string
  updated_at: string
}

export interface Church {
  id: string
  name: string
  slug: string
  email: string | null
  phone: string | null
  subscription_plan: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export type MemberStatus = 'ativo' | 'inativo'

export interface Member {
  id: string
  church_id: string
  first_name: string
  last_name: string
  email: string | null
  phone: string | null
  join_date: string
  status: MemberStatus
  created_at: string
  updated_at: string
}

export type PaymentMethod = 'dinheiro' | 'pix' | 'cartao' | 'transferencia'

export interface Tithe {
  id: string
  church_id: string
  member_id: string | null
  amount: number
  tithe_date: string
  payment_method: PaymentMethod
  notes: string | null
  created_at: string
  member?: Member
}

export type OfferingType = 'geral' | 'missoes' | 'construcao' | 'campanha'

export interface Offering {
  id: string
  church_id: string
  member_id: string | null
  amount: number
  offering_date: string
  offering_type: OfferingType
  campaign_name: string | null
  notes: string | null
  created_at: string
  member?: Member
}

export type ExpenseCategory = 'contas' | 'salarios' | 'manutencao' | 'material' | 'eventos' | 'outros'
export type ExpenseStatus = 'pendente' | 'aprovado' | 'rejeitado'

export interface Expense {
  id: string
  church_id: string
  description: string
  amount: number
  expense_date: string
  category: ExpenseCategory
  status: ExpenseStatus
  notes: string | null
  created_at: string
}

export interface DashboardStats {
  totalTithes: number
  totalOfferings: number
  totalExpenses: number
  totalMembers: number
  balance: number
}
