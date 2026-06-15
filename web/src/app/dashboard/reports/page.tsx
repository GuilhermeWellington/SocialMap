'use client';

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type { ReportData } from '@/lib/types';
import StatCard from '@/components/stat-card';
import { StatsSkeleton } from '@/components/loading-skeleton';
import { Users, Building2, MapPin, Star, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function ReportsPage() {
  const { data: reports, isLoading } = useQuery<ReportData>({
    queryKey: ['admin-reports'],
    queryFn: () => api.get('/admin/reports').then((r) => r.data),
  });

  if (isLoading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-white mb-2">Relatórios</h1>
        <p className="text-gray mb-6">Relatório geral da plataforma</p>
        <StatsSkeleton count={5} />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-2">Relatórios</h1>
      <p className="text-gray mb-6">Relatório geral da plataforma</p>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        <StatCard label="Total Usuários" value={reports?.totalUsers ?? 0} icon={Users} color="text-blue-500" />
        <StatCard label="Estabelecimentos" value={reports?.totalEstablishments ?? 0} icon={Building2} color="text-green-500" />
        <StatCard label="Check-ins" value={reports?.totalCheckins ?? 0} icon={MapPin} color="text-orange-500" />
        <StatCard label="Avaliações" value={reports?.totalReviews ?? 0} icon={Star} color="text-purple-500" />
        <StatCard label="Pendentes" value={reports?.pendingEstablishments ?? 0} icon={Clock} color="text-yellow-500" />
      </div>

      {reports?.usersByMonth && (
        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Usuários por Mês</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[...reports.usersByMonth].reverse()} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis
                  dataKey="month"
                  tickFormatter={(m) => new Date(m).toLocaleDateString('pt-BR', { month: 'short' })}
                  stroke="#6b7280"
                  tick={{ fontSize: 12 }}
                />
                <YAxis stroke="#6b7280" tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                  labelFormatter={(m) => new Date(m).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                  formatter={(value: number) => [value, 'Usuários']}
                />
                <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
