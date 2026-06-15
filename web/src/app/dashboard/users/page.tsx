'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { PaginatedResponse, User } from '@/lib/types';
import { useToast } from '@/components/toast';
import { downloadCSV } from '@/lib/csv';
import DataTable from '@/components/data-table';
import StatusBadge from '@/components/status-badge';
import Pagination from '@/components/pagination';
import { TableSkeleton } from '@/components/loading-skeleton';

function UserDetail({ user, onClose }: { user: User; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [newRole, setNewRole] = useState(user.role);
  const { addToast } = useToast();

  const updateRole = useMutation({
    mutationFn: (role: string) => api.put(`/admin/users/${user.id}/role`, { role }),
    onSuccess: () => {
      addToast('success', 'Cargo alterado com sucesso');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      onClose();
    },
    onError: () => {
      addToast('error', 'Erro ao alterar cargo');
    },
  });

  const deleteUser = useMutation({
    mutationFn: () => api.delete(`/admin/users/${user.id}`),
    onSuccess: () => {
      addToast('success', 'Usuário excluído com sucesso');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      onClose();
    },
    onError: () => {
      addToast('error', 'Erro ao excluir usuário');
    },
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
      <div className="bg-card border border-border rounded-2xl p-6 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Detalhes do Usuário</h2>
          <button onClick={onClose} className="text-gray hover:text-white text-xl">&times;</button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center text-2xl">👤</div>
            <div>
              <p className="text-white text-lg font-semibold">{user.name}</p>
              <p className="text-gray">{user.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-gray text-xs uppercase tracking-wide">Pontos</span>
              <p className="text-primary font-bold text-xl mt-1">{user.points}</p>
            </div>
            <div>
              <span className="text-gray text-xs uppercase tracking-wide">Cadastro</span>
              <p className="text-white text-sm mt-1">{new Date(user.createdAt).toLocaleDateString('pt-BR')}</p>
            </div>
          </div>

          <div>
            <span className="text-gray text-xs uppercase tracking-wide block mb-2">Cargo</span>
            <div className="flex gap-2">
              {(['USER', 'ADMIN', 'ESTABLISHMENT_OWNER'] as const).map((role) => (
                <button
                  key={role}
                  onClick={() => setNewRole(role)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    newRole === role
                      ? 'bg-primary text-white'
                      : 'bg-white/5 text-gray hover:bg-white/10'
                  }`}
                >
                  {role === 'ESTABLISHMENT_OWNER' ? 'Dono' : role.charAt(0) + role.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
            {newRole !== user.role && (
              <button
                onClick={() => updateRole.mutate(newRole)}
                disabled={updateRole.isPending}
                className="mt-3 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors"
              >
                {updateRole.isPending ? 'Salvando...' : 'Salvar cargo'}
              </button>
            )}
          </div>

          <div className="pt-4 border-t border-border">
            <button
              onClick={() => { if (confirm('Tem certeza? Esta ação não pode ser desfeita.')) deleteUser.mutate(); }}
              disabled={deleteUser.isPending}
              className="w-full px-4 py-3 bg-red-500/10 text-red-500 rounded-xl text-sm font-medium hover:bg-red-500/20 transition-colors"
            >
              {deleteUser.isPending ? 'Excluindo...' : 'Excluir usuário'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<User | null>(null);
  const limit = 20;

  const { data, isLoading } = useQuery<PaginatedResponse<User>>({
    queryKey: ['admin-users', page, search],
    queryFn: () =>
      api.get('/admin/users', { params: { limit, offset: (page - 1) * limit, search: search || undefined } }).then((r) => ({
        data: r.data.users ?? [],
        total: r.data.total ?? 0,
        limit,
        offset: (page - 1) * limit,
      })),
  });

  const totalPages = data ? Math.ceil(data.total / limit) : 0;

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-2">Usuários</h1>
      <p className="text-gray mb-6">{data?.total ?? 0} usuários cadastrados</p>

      <div className="flex items-center gap-3 mb-6">
        <input
          type="text"
          placeholder="Buscar por nome ou email..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="flex-1 max-w-md bg-white/5 border border-border rounded-xl px-4 py-3 text-white placeholder-gray focus:outline-none focus:border-primary"
        />
        <button
          onClick={() => {
            if (!data?.data.length) return;
            downloadCSV(
              ['Nome', 'Email', 'Cargo', 'Pontos', 'Cadastro'],
              data.data.map((u) => [u.name, u.email, u.role, String(u.points), new Date(u.createdAt).toLocaleDateString('pt-BR')]),
              'usuarios.csv',
            );
          }}
          className="px-4 py-3 bg-white/5 text-gray rounded-xl text-sm font-medium hover:bg-white/10 transition-colors"
        >
          Exportar CSV
        </button>
      </div>

      {isLoading ? (
        <TableSkeleton rows={10} cols={6} />
      ) : (
        <>
          <DataTable
            columns={[
              {
                key: 'name',
                header: 'Nome',
                render: (user: User) => (
                  <button onClick={() => setSelected(user)} className="flex items-center gap-3 text-left">
                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-sm">👤</div>
                    <span className="text-white font-medium hover:text-primary transition-colors">{user.name}</span>
                  </button>
                ),
              },
              {
                key: 'email',
                header: 'Email',
                render: (user: User) => <span className="text-gray">{user.email}</span>,
              },
              {
                key: 'role',
                header: 'Tipo',
                render: (user: User) => <StatusBadge status={user.role} />,
              },
              {
                key: 'points',
                header: 'Pontos',
                render: (user: User) => <span className="text-primary font-semibold">{user.points}</span>,
              },
              {
                key: 'createdAt',
                header: 'Data',
                render: (user: User) => (
                  <span className="text-gray text-sm">
                    {new Date(user.createdAt).toLocaleDateString('pt-BR')}
                  </span>
                ),
              },
              {
                key: 'actions',
                header: 'Ações',
                render: (user: User) => (
                  <button
                    onClick={() => setSelected(user)}
                    className="px-3 py-1 bg-white/5 text-gray rounded-lg text-xs font-medium hover:bg-white/10 transition-colors"
                  >
                    Gerenciar
                  </button>
                ),
              },
            ]}
            data={data?.data ?? []}
            keyExtractor={(u) => u.id}
            emptyMessage="Nenhum usuário encontrado"
          />
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      {selected && <UserDetail user={selected} onClose={() => { setSelected(null); setPage(1); }} />}
    </div>
  );
}