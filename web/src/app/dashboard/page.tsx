'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { motion } from 'framer-motion';
import api from '@/lib/api';
import type { DashboardStats } from '@/lib/types';
import StatCard from '@/components/stat-card';
import { StatsSkeleton } from '@/components/loading-skeleton';
import { Users, Building2, MapPin, Star, AlertCircle, DollarSign, CreditCard } from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';

const CATEGORY_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444', '#EC4899'];

interface Analytics {
  checkinSeries: Array<{ date: string; count: number }>;
  userSeries: Array<{ date: string; count: number }>;
  categoryDistribution: Array<{ name: string; count: number }>;
}

function container() {
  return {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.06 } },
  };
}

function item() {
  return { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };
}

export default function DashboardPage() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ['dashboard-stats'],
    queryFn: () => api.get('/dashboard/stats').then((r) => r.data),
  });

  const { data: analytics } = useQuery<Analytics>({
    queryKey: ['dashboard-analytics'],
    queryFn: () => api.get('/dashboard/analytics').then((r) => r.data),
  });

  if (isLoading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-white mb-8">Dashboard</h1>
        <StatsSkeleton />
      </div>
    );
  }

  return (
    <motion.div variants={container()} initial="hidden" animate="show">
      <h1 className="text-2xl font-bold text-white mb-8">Dashboard</h1>

      <motion.div variants={item()} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <StatCard label="Usuarios" value={stats?.totalUsers ?? 0} icon={Users} color="text-blue-500" />
        <StatCard label="Estabelecimentos" value={stats?.totalEstablishments ?? 0} icon={Building2} color="text-green-500" />
        <StatCard label="Check-ins" value={stats?.totalCheckins ?? 0} icon={MapPin} color="text-orange-500" />
        <StatCard label="Avaliacoes" value={stats?.totalReviews ?? 0} icon={Star} color="text-purple-500" />
        <Link href="/dashboard/establishments" className="block">
          <StatCard label="Pendentes" value={stats?.pendingEstablishments ?? 0} icon={AlertCircle} color="text-yellow-500" />
        </Link>
        <StatCard label="Assinantes" value={stats?.totalSubscriptions ?? 0} icon={CreditCard} color="text-indigo-500" />
        <StatCard label="Receita Mensal" value={stats?.monthlyRevenue ?? 0} icon={DollarSign} color="text-green-500" formatter={(v: number) => `R$ ${v.toFixed(2)}`} />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <motion.div variants={item()} className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Top Estabelecimentos</h2>
          <div className="space-y-3">
            {(stats?.topEstablishments ?? []).slice(0, 5).map((est) => (
              <div key={est.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div className="min-w-0 flex-1">
                  <p className="text-white font-medium truncate">{est.name}</p>
                  <p className="text-gray text-sm">
                    {est.category?.name}
                    {est.address && <span className="ml-2">· {est.address}</span>}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0 ml-4">
                  <span className="text-primary font-semibold">★ {est.rating.toFixed(1)}</span>
                  <span className="text-gray text-sm">({est.reviewCount})</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div variants={item()} className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Check-ins Recentes</h2>
          <div className="space-y-3">
            {(stats?.recentCheckins ?? []).slice(0, 5).map((ci) => (
              <div key={ci.id} className="flex items-center gap-3 py-2 border-b border-border last:border-0">
                <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-sm shrink-0">
                  👤
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{ci.user?.name}</p>
                  <p className="text-gray text-xs truncate">{ci.establishment?.name}</p>
                </div>
                <span className="text-gray text-xs shrink-0">
                  {new Date(ci.createdAt).toLocaleDateString('pt-BR')}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <motion.div variants={item()} className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Check-ins (30 dias)</h2>
          {analytics && analytics.checkinSeries.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.checkinSeries} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis
                    dataKey="date"
                    stroke="#6B7280"
                    fontSize={11}
                    tickFormatter={(v) => new Date(v).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                  />
                  <YAxis stroke="#6B7280" fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1F2937', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }}
                    labelFormatter={(v) => new Date(v).toLocaleDateString('pt-BR')}
                    formatter={(value: number) => [value, 'Check-ins']}
                  />
                  <Line type="monotone" dataKey="count" stroke="#F59E0B" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: '#F59E0B' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center"><p className="text-gray">Nenhum check-in nos últimos 30 dias</p></div>
          )}
        </motion.div>

        <motion.div variants={item()} className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Estabelecimentos por Categoria</h2>
          {analytics && analytics.categoryDistribution.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.categoryDistribution} layout="vertical" margin={{ left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                  <XAxis type="number" stroke="#6B7280" fontSize={12} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" stroke="#6B7280" fontSize={12} width={80} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1F2937', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }}
                    formatter={(value: number) => [value, 'Estabelecimentos']}
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    {analytics.categoryDistribution.map((_, i) => (
                      <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center"><p className="text-gray">Nenhuma categoria cadastrada</p></div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}