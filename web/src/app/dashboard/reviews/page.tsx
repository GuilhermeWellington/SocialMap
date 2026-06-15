'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { PaginatedResponse, Review } from '@/lib/types';
import { useToast } from '@/components/toast';
import DataTable from '@/components/data-table';
import Pagination from '@/components/pagination';
import { TableSkeleton } from '@/components/loading-skeleton';

export default function ReviewsPage() {
  const [page, setPage] = useState(1);
  const limit = 20;
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery<PaginatedResponse<Review>>({
    queryKey: ['admin-reviews', page],
    queryFn: () =>
      api.get('/reviews', { params: { limit, offset: (page - 1) * limit } }).then((r) => ({
        data: r.data.reviews ?? [],
        total: r.data.total ?? 0,
        limit,
        offset: (page - 1) * limit,
      })),
  });

  const totalPages = data ? Math.ceil(data.total / limit) : 0;

  const { addToast } = useToast();

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/reviews/${id}`),
    onSuccess: () => {
      addToast('success', 'Avaliação removida com sucesso');
      queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
    },
    onError: () => {
      addToast('error', 'Erro ao remover avaliação');
    },
  });

  function handleDelete(id: string) {
    if (!confirm('Remover esta avaliação?')) return;
    deleteMutation.mutate(id);
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-2">Avaliações</h1>
      <p className="text-gray mb-6">{data?.total ?? 0} avaliações</p>

      {isLoading ? (
        <TableSkeleton rows={10} cols={5} />
      ) : (
        <>
          <DataTable
            columns={[
              {
                key: 'user',
                header: 'Usuário',
                render: (review: Review) => (
                  <span className="text-white">{review.establishment?.name || review.user?.name}</span>
                ),
              },
              {
                key: 'rating',
                header: 'Nota',
                render: (review: Review) => (
                  <span className="text-primary font-semibold">{'★'.repeat(review.rating)}</span>
                ),
              },
              {
                key: 'comment',
                header: 'Comentário',
                render: (review: Review) => (
                  <span className="text-gray max-w-xs truncate block">{review.comment || '—'}</span>
                ),
              },
              {
                key: 'createdAt',
                header: 'Data',
                render: (review: Review) => (
                  <span className="text-gray text-sm">
                    {new Date(review.createdAt).toLocaleDateString('pt-BR')}
                  </span>
                ),
              },
              {
                key: 'actions',
                header: 'Ações',
                render: (review: Review) => (
                  <button
                    onClick={() => handleDelete(review.id)}
                    className="px-3 py-1 bg-red-500/10 text-red-500 rounded-lg text-xs font-medium hover:bg-red-500/20 transition-colors"
                  >
                    Remover
                  </button>
                ),
              },
            ]}
            data={data?.data ?? []}
            keyExtractor={(r) => r.id}
            emptyMessage="Nenhuma avaliação encontrada"
          />
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
