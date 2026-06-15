'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { Plan } from '@/lib/types';
import { useToast } from '@/components/toast';
import { downloadCSV } from '@/lib/csv';
import { TableSkeleton } from '@/components/loading-skeleton';

interface PlanForm {
  name: string;
  slug: string;
  price: string;
  description: string;
  features: string;
  order: string;
  highlighted: boolean;
  active: boolean;
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="text-center py-16">
      <p className="text-gray text-lg">{message}</p>
    </div>
  );
}

export default function PlansPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [form, setForm] = useState<PlanForm>({
    name: '', slug: '', price: '0', description: '', features: '[]', order: '0', highlighted: false, active: true,
  });
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const { data: plans, isLoading } = useQuery<Plan[]>({
    queryKey: ['admin-plans'],
    queryFn: () => api.get('/admin/plans').then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (data: PlanForm) =>
      api.post('/admin/plans', {
        ...data,
        price: parseFloat(data.price),
        order: parseInt(data.order),
        features: JSON.parse(data.features),
      }),
    onSuccess: () => {
      addToast('success', 'Plano criado com sucesso');
      queryClient.invalidateQueries({ queryKey: ['admin-plans'] });
      setModalOpen(false);
    },
    onError: () => addToast('error', 'Erro ao criar plano'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: PlanForm }) =>
      api.put(`/admin/plans/${id}`, {
        ...data,
        price: parseFloat(data.price),
        order: parseInt(data.order),
        features: JSON.parse(data.features),
      }),
    onSuccess: () => {
      addToast('success', 'Plano atualizado com sucesso');
      queryClient.invalidateQueries({ queryKey: ['admin-plans'] });
      setModalOpen(false);
      setEditingPlan(null);
    },
    onError: () => addToast('error', 'Erro ao atualizar plano'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/plans/${id}`),
    onSuccess: () => {
      addToast('success', 'Plano removido com sucesso');
      queryClient.invalidateQueries({ queryKey: ['admin-plans'] });
    },
    onError: () => addToast('error', 'Erro ao remover plano'),
  });

  function openCreate() {
    setEditingPlan(null);
    setForm({ name: '', slug: '', price: '0', description: '', features: '[]', order: '0', highlighted: false, active: true });
    setModalOpen(true);
  }

  function openEdit(plan: Plan) {
    setEditingPlan(plan);
    setForm({
      name: plan.name,
      slug: plan.slug,
      price: String(plan.price),
      description: plan.description || '',
      features: JSON.stringify(plan.features),
      order: String(plan.order),
      highlighted: plan.highlighted,
      active: plan.active,
    });
    setModalOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editingPlan) {
      updateMutation.mutate({ id: editingPlan.id, data: form });
    } else {
      createMutation.mutate(form);
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Planos</h1>
          <p className="text-gray mt-1">{plans?.length ?? 0} planos</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => {
              if (!plans?.length) return;
              downloadCSV(
                ['Nome', 'Slug', 'Preço', 'Destaque', 'Ativo', 'Assinantes'],
                plans.map((p) => [
                  p.name,
                  p.slug,
                  String(p.price),
                  p.highlighted ? 'Sim' : 'Não',
                  p.active ? 'Sim' : 'Não',
                  String(p._count?.subscriptions ?? 0),
                ]),
                'planos.csv',
              );
            }}
            className="px-4 py-2 bg-white/5 text-gray rounded-lg text-sm font-medium hover:bg-white/10 transition-colors"
          >
            Exportar CSV
          </button>
          <button
            onClick={openCreate}
            className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            Novo Plano
          </button>
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton rows={5} cols={6} />
      ) : !plans?.length ? (
        <EmptyState message="Nenhum plano cadastrado" />
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-gray text-xs uppercase tracking-wide px-4 py-3 font-medium">Nome</th>
                <th className="text-left text-gray text-xs uppercase tracking-wide px-4 py-3 font-medium">Slug</th>
                <th className="text-left text-gray text-xs uppercase tracking-wide px-4 py-3 font-medium">Preco</th>
                <th className="text-left text-gray text-xs uppercase tracking-wide px-4 py-3 font-medium">Destaque</th>
                <th className="text-left text-gray text-xs uppercase tracking-wide px-4 py-3 font-medium">Ativo</th>
                <th className="text-left text-gray text-xs uppercase tracking-wide px-4 py-3 font-medium">Assinantes</th>
                <th className="text-right text-gray text-xs uppercase tracking-wide px-4 py-3 font-medium">Acoes</th>
              </tr>
            </thead>
            <tbody>
              {plans.map((plan) => (
                <tr key={plan.id} className="border-b border-border last:border-0 hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3 text-white font-medium">{plan.name}</td>
                  <td className="px-4 py-3 text-gray text-sm">{plan.slug}</td>
                  <td className="px-4 py-3 text-white">
                    {plan.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </td>
                  <td className="px-4 py-3">
                    {plan.highlighted ? (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-500/10 text-yellow-500">Sim</span>
                    ) : (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-gray">Nao</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {plan.active ? (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/10 text-green-500">Sim</span>
                    ) : (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/10 text-red-500">Nao</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray text-sm">{plan._count?.subscriptions ?? 0}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => openEdit(plan)}
                        className="px-3 py-1 bg-white/5 text-gray rounded-lg text-xs font-medium hover:bg-white/10 transition-colors"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Tem certeza que deseja remover este plano?'))
                            deleteMutation.mutate(plan.id);
                        }}
                        className="px-3 py-1 bg-red-500/10 text-red-500 rounded-lg text-xs font-medium hover:bg-red-500/20 transition-colors"
                      >
                        Remover
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => { if (!isPending) { setModalOpen(false); setEditingPlan(null); } }}>
          <div className="bg-card border border-border rounded-2xl p-6 max-w-lg w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-white mb-6">{editingPlan ? 'Editar Plano' : 'Novo Plano'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray text-xs uppercase tracking-wide mb-1">Nome</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-white/5 border border-border rounded-lg px-3 py-2 text-white text-sm placeholder-gray focus:outline-none focus:border-primary"
                  required
                />
              </div>
              <div>
                <label className="block text-gray text-xs uppercase tracking-wide mb-1">Slug</label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  className="w-full bg-white/5 border border-border rounded-lg px-3 py-2 text-white text-sm placeholder-gray focus:outline-none focus:border-primary"
                  required
                />
              </div>
              <div>
                <label className="block text-gray text-xs uppercase tracking-wide mb-1">Preco (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full bg-white/5 border border-border rounded-lg px-3 py-2 text-white text-sm placeholder-gray focus:outline-none focus:border-primary"
                  required
                />
              </div>
              <div>
                <label className="block text-gray text-xs uppercase tracking-wide mb-1">Descricao</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-white/5 border border-border rounded-lg px-3 py-2 text-white text-sm placeholder-gray focus:outline-none focus:border-primary resize-none"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-gray text-xs uppercase tracking-wide mb-1">Features (JSON)</label>
                <textarea
                  value={form.features}
                  onChange={(e) => setForm({ ...form, features: e.target.value })}
                  className="w-full bg-white/5 border border-border rounded-lg px-3 py-2 text-white text-sm placeholder-gray focus:outline-none focus:border-primary resize-none font-mono"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-gray text-xs uppercase tracking-wide mb-1">Ordem</label>
                  <input
                    type="number"
                    value={form.order}
                    onChange={(e) => setForm({ ...form, order: e.target.value })}
                    className="w-full bg-white/5 border border-border rounded-lg px-3 py-2 text-white text-sm placeholder-gray focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.highlighted}
                      onChange={(e) => setForm({ ...form, highlighted: e.target.checked })}
                      className="rounded border-border bg-white/5"
                    />
                    <span className="text-gray text-sm">Destaque</span>
                  </label>
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.active}
                      onChange={(e) => setForm({ ...form, active: e.target.checked })}
                      className="rounded border-border bg-white/5"
                    />
                    <span className="text-gray text-sm">Ativo</span>
                  </label>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={isPending}
                  className="flex-1 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  {isPending ? 'Salvando...' : editingPlan ? 'Atualizar' : 'Criar'}
                </button>
                <button
                  type="button"
                  onClick={() => { setModalOpen(false); setEditingPlan(null); }}
                  disabled={isPending}
                  className="px-4 py-2 bg-white/5 text-gray rounded-lg text-sm font-medium hover:bg-white/10 transition-colors disabled:opacity-50"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
