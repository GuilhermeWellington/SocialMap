import { View, Text, FlatList, TouchableOpacity, Modal, TextInput, Alert, ActivityIndicator, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import BackButton from '../../../components/BackButton';
import { useState, useCallback } from 'react';
import api from '../../../services/api';
import { endpoints } from '../../../constants/api';
import { colors } from '../../../constants/theme';
import { useToast } from '../../../components/Toast';
import PlaceholderImage from '../../../components/PlaceholderImage';
import type { Review } from '../../../types';

export default function MyReviewsScreen() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { show: showToast } = useToast();
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['reviews', 'my'],
    queryFn: async () => {
      const res = await api.get(endpoints.reviews.my);
      return res.data;
    },
  });

  const reviews = data?.reviews || [];
  const [editModal, setEditModal] = useState(false);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState('');

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  function openEdit(review: Review) {
    setEditingReview(review);
    setEditRating(review.rating);
    setEditComment(review.comment || '');
    setEditModal(true);
  }

  async function handleSaveEdit() {
    if (!editingReview) return;
    try {
      await api.put(endpoints.reviews.update(editingReview.id), {
        rating: editRating,
        comment: editComment,
      });
      setEditModal(false);
      setEditingReview(null);
      queryClient.invalidateQueries({ queryKey: ['reviews', 'my'] });
      showToast('Avaliação editada com sucesso', 'success');
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      showToast(apiError.response?.data?.error || 'Erro ao editar avaliação', 'error');
    }
  }

  function handleDelete(reviewId: string) {
    Alert.alert('Excluir avaliação', 'Tem certeza?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir', style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(endpoints.reviews.delete(reviewId));
            queryClient.invalidateQueries({ queryKey: ['reviews', 'my'] });
            showToast('Avaliação excluída', 'success');
          } catch (err: unknown) {
            const apiError = err as { response?: { data?: { error?: string } } };
            showToast(apiError.response?.data?.error || 'Erro ao excluir', 'error');
          }
        },
      },
    ]);
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <View style={{ paddingHorizontal: 16, paddingVertical: 16 }}>
        <BackButton />
        <Text style={{ fontSize: 24, fontWeight: '700', color: colors.white, marginTop: 12 }}>Minhas Avaliações</Text>
        <Text style={{ fontSize: 14, color: colors.gray, marginTop: 4 }}>
          {isLoading ? 'Carregando...' : `${reviews.length} avaliações`}
        </Text>
      </View>

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 }}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>😵</Text>
          <Text style={{ color: colors.gray, fontSize: 16, textAlign: 'center' }}>Erro ao carregar avaliações</Text>
          <Text style={{ color: colors.gray, fontSize: 14, textAlign: 'center', marginTop: 4 }}>Verifique sua conexão e tente novamente</Text>
          <TouchableOpacity
            onPress={() => refetch()}
            style={{ marginTop: 20, backgroundColor: colors.primary, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 }}
          >
            <Text style={{ color: colors.white, fontSize: 15, fontWeight: '600' }}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : (
      <FlatList
        data={reviews}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        renderItem={({ item }) => (
          <View style={{
            backgroundColor: colors.card, borderRadius: 12, padding: 16,
            borderWidth: 1, borderColor: colors.border,
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <TouchableOpacity
                onPress={() => router.push(`/establishment/${item.establishmentId}`)}
                style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}
              >
                  <PlaceholderImage size={40} name={item.establishment.name} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.white, fontWeight: '600' }}>{item.establishment.name}</Text>
                  <Text style={{ color: colors.gray, fontSize: 12 }}>{item.establishment.category?.name}</Text>
                </View>
              </TouchableOpacity>
              <Text style={{ color: colors.primary, fontSize: 16 }}>{'★'.repeat(item.rating)}</Text>
              <TouchableOpacity onPress={() => openEdit(item)} style={{ padding: 4 }}>
                <Text style={{ color: colors.gray, fontSize: 18 }}>✏️</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDelete(item.id)} style={{ padding: 4 }}>
                <Text style={{ color: '#EF4444', fontSize: 18 }}>🗑️</Text>
              </TouchableOpacity>
            </View>
            {item.comment && (
              <Text style={{ color: colors.gray, fontSize: 13, marginTop: 8, lineHeight: 20 }} numberOfLines={2}>
                {item.comment}
              </Text>
            )}
            <Text style={{ color: colors.gray, fontSize: 11, marginTop: 6 }}>
              {new Date(item.createdAt).toLocaleDateString('pt-BR')}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 }}>
            <Text style={{ fontSize: 48, marginBottom: 16 }}>⭐</Text>
            <Text style={{ color: colors.gray, fontSize: 16 }}>Nenhuma avaliação ainda</Text>
            <Text style={{ color: colors.gray, fontSize: 14, marginTop: 4 }}>Avalie estabelecimentos que visitar</Text>
          </View>
        }
      />
      )}

      <Modal visible={editModal} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 24 }}>
          <View style={{ backgroundColor: colors.card, borderRadius: 16, padding: 24, borderWidth: 1, borderColor: colors.border }}>
            <Text style={{ fontSize: 20, fontWeight: '700', color: colors.white, textAlign: 'center', marginBottom: 16 }}>
              Editar avaliação
            </Text>
            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 20 }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => setEditRating(star)}>
                  <Text style={{ fontSize: 32, color: star <= editRating ? colors.primary : colors.gray }}>★</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              placeholder="Comentário (opcional)"
              placeholderTextColor={colors.gray}
              value={editComment}
              onChangeText={setEditComment}
              multiline
              style={{
                backgroundColor: 'rgba(255,255,255,0.05)',
                borderRadius: 12, padding: 16, color: colors.white, fontSize: 14,
                borderWidth: 1, borderColor: colors.border, minHeight: 80, textAlignVertical: 'top',
              }}
            />
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
              <TouchableOpacity
                onPress={() => { setEditModal(false); setEditingReview(null); }}
                style={{ flex: 1, backgroundColor: colors.card, borderRadius: 12, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: colors.border }}
              >
                <Text style={{ color: colors.gray, fontSize: 16, fontWeight: '600' }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSaveEdit}
                style={{ flex: 1, backgroundColor: colors.primary, borderRadius: 12, padding: 16, alignItems: 'center' }}
              >
                <Text style={{ color: colors.white, fontSize: 16, fontWeight: '700' }}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
