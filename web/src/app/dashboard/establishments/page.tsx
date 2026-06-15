'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Phone, MapPin, Clock, Eye, Calendar } from 'lucide-react';
import api from '@/lib/api';
import type { PaginatedResponse, Establishment } from '@/lib/types';
import { useToast } from '@/components/toast';
import { downloadCSV } from '@/lib/csv';
import DataTable from '@/components/data-table';
import StatusBadge from '@/components/status-badge';
import Pagination from '@/components/pagination';
import { TableSkeleton } from '@/components/loading-skeleton';

function EstablishmentDetail({ est, onClose }: { est: Establishment; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
      <div className="bg-card border border-border rounded-2xl p-6 max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">{est.name}</h2>
          <button onClick={onClose} className="text-gray hover:text-white text-xl">&times;</button>
        </div>

        <div className="space-y-4">
          <div>
            <span className="text-gray text-xs uppercase tracking-wide">Descricao</span>
            <p className="text-white mt-1">{est.description || 'Sem descricao'}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-gray text-xs uppercase tracking-wide">Categoria</span>
              <p className="text-white mt-1">{est.category?.name || '—'}</p>
            </div>
            <div>
              <span className="text-gray text-xs uppercase tracking-wide">Status</span>
              <div className="mt-1"><StatusBadge status={est.status} /></div>
            </div>
          </div>

          {est.address && (
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-gray mt-0.5 shrink-0" />
              <div>
                <span className="text-gray text-xs uppercase tracking-wide">Endereco</span>
                <p className="text-white text-sm mt-0.5">{est.address}</p>
                {est.latitude && est.longitude && (
                  <p className="text-gray text-xs">{est.latitude}, {est.longitude}</p>
                )}
              </div>
            </div>
          )}

          {est.phone && (
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-gray shrink-0" />
              <div>
                <span className="text-gray text-xs uppercase tracking-wide">Telefone</span>
                <p className="text-white text-sm mt-0.5">{est.phone}</p>
              </div>
            </div>
          )}

          {(est.openTime || est.closeTime) && (
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray shrink-0" />
              <div>
                <span className="text-gray text-xs uppercase tracking-wide">Horario</span>
                <p className="text-white text-sm mt-0.5">
                  {est.openTime || '—'} as {est.closeTime || '—'}
                  {est.openOnWeekends === false && <span className="text-gray ml-2">(fecha fim de semana)</span>}
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
            <div className="text-center">
              <p className="text-primary font-bold text-lg">{est.rating?.toFixed(1) ?? '—'}</p>
              <p className="text-gray text-xs">Rating</p>
            </div>
            <div className="text-center">
              <p className="text-white font-bold text-lg">{est.reviewCount ?? 0}</p>
              <p className="text-gray text-xs">Reviews</p>
            </div>
            <div className="text-center">
              <p className="text-white font-bold text-lg">{est._count?.checkins ?? 0}</p>
              <p className="text-gray text-xs">Check-ins</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-gray shrink-0" />
            <span className="text-gray text-sm">{est.viewCount ?? 0} visualizacoes</span>
            <Calendar className="w-4 h-4 text-gray shrink-0 ml-4" />
            <span className="text-gray text-sm">
              {new Date(est.createdAt).toLocaleDateString('pt-BR')}
            </span>
          </div>

          {est.owner && (
            <div className="pt-4 border-t border-border">
              <span className="text-gray text-xs uppercase tracking-wide">Proprietario</span>
              <p className="text-white mt-1">{est.owner.name}</p>
              {est.owner.email && <p className="text-gray text-sm">{est.owner.email}</p>}
            </div>
          )}

          <div className="flex gap-2 pt-2">
            {est.website && (
              <a href={est.website} target="_blank" rel="noopener noreferrer" className="text-primary text-sm hover:underline">Site</a>
            )}
            {est.instagram && (
              <a href={`https://instagram.com/${est.instagram}`} target="_blank" rel="noopener noreferrer" className="text-primary text-sm hover:underline">Instagram</a>
            )}
            {est.whatsapp && (
              <a href={`https://wa.me/${est.whatsapp}`} target="_blank" rel="noopener noreferrer" className="text-primary text-sm hover:underline">WhatsApp</a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const STATUS_FILTERS = [
  { label: 'Todos', value: '' },
  { label: 'Pendentes', value: 'PENDING' },
  { label: 'Aprovados', value: 'APPROVED' },
  { label: 'Rejeitados', value: 'REJECTED' },
];

type StatusFilter = '' | 'PENDING' | 'APPROVED' | 'REJECTED';

export default function EstablishmentsPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('');
  const [selected, setSelected] = useState<Establishment | null>(null);
  const limit = 20;
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const { data, isLoading } = useQuery<PaginatedResponse<Establishment>>({
    queryKey: ['admin-establishments', statusFilter, page],
    queryFn: () =>
      api.get('/admin/establishments', { params: { limit, offset: (page - 1) * limit, status: statusFilter || undefined } }).then((r) => ({
        data: r.data.establishments ?? [],
        total: r.data.total ?? 0,
        limit,
        offset: (page - 1) * limit,
      })),
  });

  const totalPages = data ? Math.ceil(data.total / limit) : 0;

  const mutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'APPROVED' | 'REJECTED' }) => {
      const endpoint =
        status === 'APPROVED' ? `/admin/establishments/${id}/approve` : `/admin/establishments/${id}/reject`;
      return api.put(endpoint);
    },
    onSuccess: (_data, variables) => {
      const label = variables.status === 'APPROVED' ? 'aprovado' : 'rejeitado';
      addToast('success', `Estabelecimento ${label} com sucesso`);
      queryClient.invalidateQueries({ queryKey: ['admin-establishments'] });
    },
    onError: () => {
      addToast('error', 'Erro ao atualizar status do estabelecimento');
    },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-2">Estabelecimentos</h1>
      <div className="flex items-center justify-between mb-4">
        <p className="text-gray">{data?.total ?? 0} estabelecimentos</p>
        <button
          onClick={() => {
            if (!data?.data.length) return;
            downloadCSV(
              ['Nome', 'Categoria', 'Endereço', 'Telefone', 'Status', 'Rating'],
              data.data.map((e) => [
                e.name, e.category?.name || '', e.address || '', e.phone || '', e.status, String(e.rating ?? ''),
              ]),
              'estabelecimentos.csv',
            );
          }}
          className="px-4 py-2 bg-white/5 text-gray rounded-lg text-sm font-medium hover:bg-white/10 transition-colors"
        >
          Exportar CSV
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => { setStatusFilter(f.value as StatusFilter); setPage(1); }}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              statusFilter === f.value
                ? 'bg-primary/10 text-primary border border-primary/20'
                : 'bg-white/5 text-gray hover:text-white hover:bg-white/10 border border-transparent'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <TableSkeleton rows={10} cols={7} />
      ) : (
        <>
          <DataTable
            columns={[
              {
                key: 'name',
                header: 'Nome',
                render: (est: Establishment) => (
                  <button onClick={() => setSelected(est)} className="text-white font-medium hover:text-primary transition-colors text-left">
                    {est.name}
                  </button>
                ),
              },
              {
                key: 'category',
                header: 'Categoria',
                render: (est: Establishment) => <span className="text-gray">{est.category?.name}</span>,
              },
              {
                key: 'address',
                header: 'Endereco',
                render: (est: Establishment) => (
                  <span className="text-gray text-sm max-w-[200px] truncate block">{est.address || '—'}</span>
                ),
              },
              {
                key: 'phone',
                header: 'Telefone',
                render: (est: Establishment) => <span className="text-gray">{est.phone || '—'}</span>,
              },
              {
                key: 'schedule',
                header: 'Horario',
                render: (est: Establishment) => (
                  <span className="text-gray text-sm">
                    {est.openTime && est.closeTime ? `${est.openTime}-${est.closeTime}` : '—'}
                  </span>
                ),
              },
              {
                key: 'rating',
                header: 'Rating',
                render: (est: Establishment) => (
                  <span className="text-primary font-semibold">
                    ★ {est.rating?.toFixed(1) ?? '—'}
                  </span>
                ),
              },
              {
                key: 'status',
                header: 'Status',
                render: (est: Establishment) => <StatusBadge status={est.status} />,
              },
              {
                key: 'actions',
                header: 'Acoes',
                render: (est: Establishment) => (
                  <div className="flex gap-2">
                    {est.status === 'PENDING' ? (
                      <>
                        <button
                          onClick={() => {
                              if (confirm('Tem certeza que deseja aprovar este estabelecimento?'))
                                mutation.mutate({ id: est.id, status: 'APPROVED' });
                            }}
                          className="px-3 py-1 bg-green-500/10 text-green-500 rounded-lg text-xs font-medium hover:bg-green-500/20 transition-colors"
                        >
                          Aprovar
                        </button>
                        <button
                          onClick={() => {
                              if (confirm('Tem certeza que deseja rejeitar este estabelecimento?'))
                                mutation.mutate({ id: est.id, status: 'REJECTED' });
                            }}
                          className="px-3 py-1 bg-red-500/10 text-red-500 rounded-lg text-xs font-medium hover:bg-red-500/20 transition-colors"
                        >
                          Rejeitar
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => setSelected(est)}
                        className="px-3 py-1 bg-white/5 text-gray rounded-lg text-xs font-medium hover:bg-white/10 transition-colors"
                      >
                        Detalhes
                      </button>
                    )}
                  </div>
                ),
              },
            ]}
            data={data?.data ?? []}
            keyExtractor={(e) => e.id}
            emptyMessage="Nenhum estabelecimento encontrado"
          />
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      {selected && <EstablishmentDetail est={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}