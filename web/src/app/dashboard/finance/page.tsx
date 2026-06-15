'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type { FinanceOverview, FinanceMonthly, TransactionsResponse } from '@/lib/types';
import StatCard from '@/components/stat-card';
import { StatsSkeleton, TableSkeleton } from '@/components/loading-skeleton';
import {
  DollarSign, Users, TrendingUp, UserPlus, Target, CreditCard,
  ArrowUpRight, ArrowDownRight,
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell,
} from 'recharts';

function formatCurrency(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const PLAN_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'];

export default function FinancePage() {
  const { data: overview, isLoading: loadingOverview } = useQuery<FinanceOverview>({
    queryKey: ['finance-overview'],
    queryFn: () => api.get('/finance/overview').then((r) => r.data),
    refetchInterval: 30_000,
  });

  const { data: monthly, isLoading: loadingMonthly } = useQuery<FinanceMonthly[]>({
    queryKey: ['finance-monthly'],
    queryFn: () => api.get('/finance/monthly').then((r) => r.data),
  });

  const { data: transactions, isLoading: loadingTransactions } = useQuery<TransactionsResponse>({
    queryKey: ['finance-transactions'],
    queryFn: () => api.get('/finance/transactions?take=10').then((r) => r.data),
  });

  if (loadingOverview) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-white mb-2">Financeiro</h1>
        <p className="text-gray mb-6">Visão geral financeira da plataforma</p>
        <StatsSkeleton count={5} />
      </div>
    );
  }

  const statusLabel: Record<string, string> = {
    ACTIVE: 'Ativo',
    CANCELED: 'Cancelado',
    EXPIRED: 'Expirado',
    TRIAL: 'Teste',
  };

  const statusColor: Record<string, string> = {
    ACTIVE: 'text-green-500 bg-green-500/10',
    CANCELED: 'text-red-500 bg-red-500/10',
    EXPIRED: 'text-yellow-500 bg-yellow-500/10',
    TRIAL: 'text-blue-500 bg-blue-500/10',
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-2">Financeiro</h1>
      <p className="text-gray mb-6">Visão geral financeira da plataforma</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatCard label="Receita Mensal (MRR)" value={overview?.mrr ?? 0} icon={DollarSign} color="text-green-500" formatter={(v) => formatCurrency(v)} />
        <StatCard label="Assinantes Ativos" value={overview?.activeSubscribers ?? 0} icon={Users} color="text-blue-500" />
        <StatCard label="Novos este mês" value={overview?.newSubscribersThisMonth ?? 0} icon={UserPlus} color="text-purple-500" />
        <StatCard label="Ticket Médio" value={overview?.avgRevenuePerUser ?? 0} icon={Target} color="text-orange-500" formatter={(v) => formatCurrency(v)} />
        <StatCard label="Churn Rate" value={overview?.churnRate ?? 0} icon={TrendingUp} color="text-red-500" formatter={(v) => `${v}%`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Receita Mensal</h2>
          {loadingMonthly ? (
            <div className="h-64 flex items-center justify-center">
              <div className="text-gray">Carregando...</div>
            </div>
          ) : monthly && monthly.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthly} margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis
                    dataKey="month"
                    stroke="#6B7280"
                    fontSize={12}
                    tickFormatter={(v) => {
                      const d = new Date(v + '-01');
                      return d.toLocaleDateString('pt-BR', { month: 'short' });
                    }}
                  />
                  <YAxis
                    stroke="#6B7280"
                    fontSize={12}
                    tickFormatter={(v) => `R$${v}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1F2937',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 12,
                      color: '#fff',
                    }}
                    formatter={(value: number) => [formatCurrency(value), 'Receita']}
                    labelFormatter={(label) => {
                      const d = new Date(label + '-01');
                      return d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#10B981"
                    strokeWidth={2}
                    dot={{ fill: '#10B981', strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: '#10B981' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center">
              <p className="text-gray">Nenhum dado de receita disponível</p>
            </div>
          )}
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Receita por Plano</h2>
          {overview && overview.revenueByPlan.length > 0 ? (
            <>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={overview.revenueByPlan.filter((p) => p.revenue > 0)} layout="vertical" margin={{ left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                    <XAxis type="number" stroke="#6B7280" fontSize={12} tickFormatter={(v) => `R$${v}`} />
                    <YAxis type="category" dataKey="plan" stroke="#6B7280" fontSize={12} width={60} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1F2937',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: 12,
                        color: '#fff',
                      }}
                      formatter={(value: number) => [formatCurrency(value), 'Receita']}
                    />
                    <Bar dataKey="revenue" radius={[0, 4, 4, 0]}>
                      {overview.revenueByPlan.filter((p) => p.revenue > 0).map((_, i) => (
                        <Cell key={i} fill={PLAN_COLORS[i % PLAN_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 mt-4">
                {overview.revenueByPlan.map((plan, i) => (
                  <div key={plan.slug} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: PLAN_COLORS[i % PLAN_COLORS.length] }} />
                      <span className="text-gray">{plan.plan}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-gray">{plan.subscribers} assinantes</span>
                      <span className="text-white font-medium">{formatCurrency(plan.revenue)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-48 flex items-center justify-center">
              <p className="text-gray">Nenhum plano com receita</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Resumo Financeiro</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="bg-green-500/10 rounded-lg p-2">
                  <ArrowUpRight size={18} className="text-green-500" />
                </div>
                <div>
                  <p className="text-white text-sm font-medium">Receita Total</p>
                  <p className="text-gray text-xs">Receita acumulada de todas as assinaturas</p>
                </div>
              </div>
              <span className="text-white font-semibold">{formatCurrency(overview?.totalRevenue ?? 0)}</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="bg-blue-500/10 rounded-lg p-2">
                  <Users size={18} className="text-blue-500" />
                </div>
                <div>
                  <p className="text-white text-sm font-medium">Assinantes Ativos</p>
                  <p className="text-gray text-xs">Usuários com assinatura vigente</p>
                </div>
              </div>
              <span className="text-white font-semibold">{overview?.activeSubscribers ?? 0}</span>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="bg-purple-500/10 rounded-lg p-2">
                  <UserPlus size={18} className="text-purple-500" />
                </div>
                <div>
                  <p className="text-white text-sm font-medium">Novos Assinantes</p>
                  <p className="text-gray text-xs">Assinaturas iniciadas este mês</p>
                </div>
              </div>
              <span className="text-white font-semibold">{overview?.newSubscribersThisMonth ?? 0}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <div className="bg-red-500/10 rounded-lg p-2">
                  <ArrowDownRight size={18} className="text-red-500" />
                </div>
                <div>
                  <p className="text-white text-sm font-medium">Churn Rate</p>
                  <p className="text-gray text-xs">Cancelamentos no último mês</p>
                </div>
              </div>
              <span className="text-white font-semibold">{overview?.churnRate ?? 0}%</span>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Últimas Transações</h2>
            <CreditCard size={18} className="text-gray" />
          </div>
          {loadingTransactions ? (
            <TableSkeleton rows={5} cols={4} />
          ) : transactions && transactions.items.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left text-gray font-medium pb-3">Usuário</th>
                    <th className="text-left text-gray font-medium pb-3">Plano</th>
                    <th className="text-left text-gray font-medium pb-3">Valor</th>
                    <th className="text-left text-gray font-medium pb-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.items.map((t) => (
                    <tr key={t.id} className="border-b border-border last:border-0">
                      <td className="py-3">
                        <p className="text-white font-medium">{t.user.name}</p>
                        <p className="text-gray text-xs">{t.user.email}</p>
                      </td>
                      <td className="py-3">
                        <span className="text-white">{t.plan.name}</span>
                      </td>
                      <td className="py-3">
                        <span className="text-white font-medium">{formatCurrency(t.value)}</span>
                      </td>
                      <td className="py-3">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusColor[t.status] || 'text-gray bg-white/5'}`}>
                          {statusLabel[t.status] || t.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-8 text-center">
              <p className="text-gray">Nenhuma transação encontrada</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
