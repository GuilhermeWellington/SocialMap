import { View, Text, ScrollView, TouchableOpacity, Modal, TextInput, Alert, Share, Image, FlatList, Dimensions, Linking } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';
import MapView, { Marker } from 'react-native-maps';
import { useQueryClient, useQuery } from '@tanstack/react-query';
import { useEstablishment } from '../../../hooks/useEstablishments';
import { createReview } from '../../../services/review.service';
import api from '../../../services/api';
import { endpoints } from '../../../constants/api';
import { useAuthStore } from '../../../store/authStore';
import { colors } from '../../../styles/colors';
import { spacing } from '../../../styles/spacing';
import BackButton from '../../../components/BackButton';
import { useToast } from '../../../components/Toast';
import PlaceholderImage from '../../../components/PlaceholderImage';
import type { Review } from '../../../types';

const { width } = Dimensions.get('window');

function SkeletonBlock({ width: w, height, style }: { width?: number | string; height: number; style?: any }) {
  return (
    <View style={[{ width: w || '100%', height, backgroundColor: '#1E293B', borderRadius: 8 }, style]} />
  );
}

function InfoRow({ icon, label, value }: { icon: string; label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 }}>
      <Text style={{ fontSize: 16 }}>{icon}</Text>
      <Text style={{ color: colors.gray, fontSize: 14, flex: 1 }}>{value}</Text>
    </View>
  );
}

function SectionTitle({ title }: { title: string }) {
  return (
    <Text style={{ fontSize: 18, fontWeight: '600', color: colors.white, marginTop: spacing.lg, marginBottom: spacing.sm }}>
      {title}
    </Text>
  );
}

export default function EstablishmentDetailScreen() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const { user, refreshProfile } = useAuthStore();
  const { data: establishment, isLoading, error } = useEstablishment(id as string);
  const [reviewModal, setReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [sendingReview, setSendingReview] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);
  const { show: showToast } = useToast();
  const queryClient = useQueryClient();

  const { data: checkinData, refetch: refetchCheckin } = useQuery({
    queryKey: ['checkin', 'user', id],
    queryFn: async () => {
      const res = await api.get(endpoints.checkins.userCheckin(id as string));
      return res.data;
    },
    enabled: !!id,
  });
  const checkedIn = checkinData?.checkedIn;

  const { data: checkinStats } = useQuery({
    queryKey: ['checkin', 'stats', id],
    queryFn: async () => {
      const res = await api.get(endpoints.checkins.establishmentStats(id as string));
      return res.data;
    },
    enabled: !!id,
  });

  const { data: favData, refetch: refetchFav } = useQuery({
    queryKey: ['favorite', 'check', id],
    queryFn: async () => {
      const res = await api.get(endpoints.favorites.check(id as string));
      return res.data;
    },
    enabled: !!id,
  });
  const isFavorited = favData?.favorited;

  async function handleFavorite() {
    try {
      if (isFavorited) {
        await api.delete(endpoints.favorites.remove(id as string));
        showToast('Removido dos favoritos', 'info');
      } else {
        await api.post(endpoints.favorites.add, { establishmentId: id });
        showToast('Adicionado aos favoritos', 'success');
      }
      refetchFav();
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      refreshProfile();
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      showToast(apiError.response?.data?.error || 'Erro ao favoritar', 'error');
    }
  }

  async function handleShare() {
    try {
      await Share.share({
        message: `${establishment?.name}\n${establishment?.description || ''}\n📍 ${establishment?.address || ''}`,
      });
    } catch {}
  }

  async function handleCheckin() {
    if (checkingIn) return;
    setCheckingIn(true);
    try {
      const res = await api.post(endpoints.checkins.create, { establishmentId: id });
      refetchCheckin();
      queryClient.invalidateQueries({ queryKey: ['checkins', 'history'] });
      queryClient.invalidateQueries({ queryKey: ['checkin', 'stats', id] });
      refreshProfile();
      if (res.data?.removed) {
        showToast('Check-in removido', 'info');
      } else {
        showToast('Check-in realizado!', 'success');
      }
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      showToast(apiError.response?.data?.error || 'Erro ao fazer check-in', 'error');
    } finally {
      setCheckingIn(false);
    }
  }

  async function handleSubmitReview() {
    if (sendingReview) return;
    setSendingReview(true);
    try {
      await createReview({ rating: reviewRating, comment: reviewComment, establishmentId: id as string });
      setReviewModal(false);
      setReviewComment('');
      setReviewRating(5);
      queryClient.invalidateQueries({ queryKey: ['establishment', id] });
      showToast('Avaliação enviada com sucesso', 'success');
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      showToast(apiError.response?.data?.error || 'Erro ao enviar avaliação', 'error');
    } finally {
      setSendingReview(false);
    }
  }

  function handleDeleteReview(reviewId: string) {
    Alert.alert('Excluir avaliação', 'Tem certeza?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir', style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(endpoints.reviews.delete(reviewId));
            queryClient.invalidateQueries({ queryKey: ['establishment', id] });
            showToast('Avaliação excluída', 'success');
          } catch (err: unknown) {
            const apiError = err as { response?: { data?: { error?: string } } };
            showToast(apiError.response?.data?.error || 'Erro ao excluir', 'error');
          }
        },
      },
    ]);
  }

  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [editModal, setEditModal] = useState(false);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState('');

  function handleEditReview(review: Review) {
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
      queryClient.invalidateQueries({ queryKey: ['establishment', id] });
      showToast('Avaliação editada com sucesso', 'success');
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      showToast(apiError.response?.data?.error || 'Erro ao editar avaliação', 'error');
    }
  }

  function handleOpenLink(url?: string | null) {
    if (url) Linking.openURL(url);
  }

  if (error) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center', padding: 32 }}>
        <Text style={{ fontSize: 48, marginBottom: 16 }}>😵</Text>
        <Text style={{ color: colors.gray, fontSize: 16, textAlign: 'center' }}>Erro ao carregar</Text>
        <Text style={{ color: colors.gray, fontSize: 14, textAlign: 'center', marginTop: 4 }}>Verifique sua conexão e tente novamente</Text>
      </View>
    );
  }

  if (isLoading || !establishment) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ height: 250, backgroundColor: '#1E293B' }} />
        <View style={{ padding: 16, gap: 12 }}>
          <SkeletonBlock width="60%" height={24} />
          <SkeletonBlock width="40%" height={16} />
          <SkeletonBlock height={60} style={{ marginTop: 8 }} />
          <SkeletonBlock width="80%" height={16} />
          <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
            <SkeletonBlock style={{ flex: 1 }} height={56} />
            <SkeletonBlock width={56} height={56} />
            <SkeletonBlock width={56} height={56} />
          </View>
        </View>
      </View>
    );
  }

  const totalCheckins = checkinStats?.total ?? establishment._count?.checkins ?? 0;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }}>
      {establishment.photos?.length > 0 ? (
        <View style={{ height: 260 }}>
          <FlatList
            data={establishment.photos}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Image source={{ uri: item.thumbUrl || item.url }} style={{ width, height: 260 }} resizeMode="cover" />
            )}
          />
          <View style={{ position: 'absolute', bottom: 12, right: 12, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5 }}>
            <Text style={{ color: colors.white, fontSize: 12 }}>{establishment.photos.length} foto(s)</Text>
          </View>
          <View style={{ position: 'absolute', top: insets.top + 8, left: 16 }}>
            <BackButton variant="overlay" />
          </View>
        </View>
      ) : (
        <View style={{ height: 260, justifyContent: 'center', alignItems: 'center' }}>
          <PlaceholderImage size={120} name={establishment.name} />
          <View style={{ position: 'absolute', top: insets.top + 8, left: 16 }}>
            <BackButton variant="overlay" />
          </View>
        </View>
      )}

      <View style={{ padding: spacing.md }}>
        <Text style={{ fontSize: 24, fontWeight: '700', color: colors.white }}>{establishment.name}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Text style={{ color: colors.orange, fontSize: 18, fontWeight: '600' }}>★</Text>
            <Text style={{ color: colors.white, fontSize: 16, fontWeight: '600' }}>{establishment.rating?.toFixed(1)}</Text>
            <Text style={{ color: colors.gray, fontSize: 13 }}>({establishment.reviewCount || establishment._count?.reviews || 0})</Text>
          </View>
          <Text style={{ color: colors.orange, fontSize: 13, fontWeight: '500', backgroundColor: colors.orange + '20', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 }}>
            {establishment.category?.icon} {establishment.category?.name}
          </Text>
          {establishment.priceRange && (
            <Text style={{ color: colors.gray, fontSize: 13 }}>
              {'💰'.repeat(establishment.priceRange)}
            </Text>
          )}
        </View>

        <SectionTitle title="Informações" />

        <View style={{ backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: spacing.md }}>
          {establishment.description && (
            <Text style={{ color: colors.gray, fontSize: 14, lineHeight: 22, marginBottom: spacing.sm }}>
              {establishment.description}
            </Text>
          )}
          <InfoRow icon="📍" label="Endereço" value={establishment.address} />
          <InfoRow icon="📞" label="Telefone" value={establishment.phone} />
          <InfoRow icon="🕐" label="Horário" value={establishment.openTime ? `${establishment.openTime} - ${establishment.closeTime || 'Fechamento'}` : null} />
          {establishment.website && (
            <TouchableOpacity onPress={() => handleOpenLink(establishment.website)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 }}>
              <Text style={{ fontSize: 16 }}>🌐</Text>
              <Text style={{ color: colors.orange, fontSize: 14, flex: 1 }}>{establishment.website.replace(/^https?:\/\//, '')}</Text>
            </TouchableOpacity>
          )}
          {establishment.instagram && (
            <TouchableOpacity onPress={() => handleOpenLink(`https://instagram.com/${establishment.instagram}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 }}>
              <Text style={{ fontSize: 16 }}>📷</Text>
              <Text style={{ color: colors.orange, fontSize: 14, flex: 1 }}>@{establishment.instagram}</Text>
            </TouchableOpacity>
          )}
          {establishment.whatsapp && (
            <TouchableOpacity onPress={() => handleOpenLink(`https://wa.me/${establishment.whatsapp}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 }}>
              <Text style={{ fontSize: 16 }}>💬</Text>
              <Text style={{ color: colors.orange, fontSize: 14, flex: 1 }}>WhatsApp</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={{ flexDirection: 'row', gap: 12, marginTop: spacing.md }}>
          <TouchableOpacity
            onPress={handleCheckin}
            disabled={checkingIn}
            style={{
              flex: 1, backgroundColor: checkedIn ? '#065F46' : colors.orange, borderRadius: 12, padding: 16, alignItems: 'center',
              shadowColor: colors.orange, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8, opacity: checkingIn ? 0.6 : 1,
            }}
          >
            <Text style={{ color: colors.white, fontSize: 16, fontWeight: '700' }}>
              {checkingIn ? '...' : checkedIn ? '✅ Check-in feito' : '📍 Check-in'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleFavorite}
            style={{
              backgroundColor: colors.card, borderRadius: 12, padding: 16, alignItems: 'center',
              borderWidth: 1, borderColor: isFavorited ? colors.orange : colors.border, minWidth: 56,
            }}
          >
            <Text style={{ color: colors.white, fontSize: 22 }}>{isFavorited ? '💚' : '🤍'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleShare}
            style={{
              backgroundColor: colors.card, borderRadius: 12, padding: 16, alignItems: 'center',
              borderWidth: 1, borderColor: colors.border, minWidth: 56,
            }}
          >
            <Text style={{ color: colors.white, fontSize: 22 }}>📤</Text>
          </TouchableOpacity>
        </View>

        {establishment.events && establishment.events.length > 0 && (
          <>
            <SectionTitle title="Eventos" />
            <View style={{ gap: spacing.sm }}>
              {establishment.events.map(event => (
                <TouchableOpacity
                  key={event.id}
                  style={{ backgroundColor: colors.card, borderRadius: 12, padding: spacing.sm, borderWidth: 1, borderColor: colors.border }}
                  onPress={() => router.push(`/events/${event.id}`)}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: colors.orange + '20', justifyContent: 'center', alignItems: 'center' }}>
                      <Text style={{ fontSize: 18 }}>📅</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: colors.white, fontWeight: '600', fontSize: 14 }}>{event.title}</Text>
                      <Text style={{ color: colors.gray, fontSize: 12 }}>{new Date(event.date).toLocaleDateString('pt-BR')}</Text>
                    </View>
                    <Text style={{ color: colors.orange, fontSize: 12 }}>{event._count?.participants || 0} participantes</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        <SectionTitle title="Atividade" />
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <View style={{ flex: 1, backgroundColor: colors.card, borderRadius: 12, padding: spacing.sm, borderWidth: 1, borderColor: colors.border, alignItems: 'center' }}>
            <Text style={{ color: colors.orange, fontSize: 22, fontWeight: '700' }}>{totalCheckins}</Text>
            <Text style={{ color: colors.gray, fontSize: 12 }}>Check-ins</Text>
          </View>
          <View style={{ flex: 1, backgroundColor: colors.card, borderRadius: 12, padding: spacing.sm, borderWidth: 1, borderColor: colors.border, alignItems: 'center' }}>
            <Text style={{ color: colors.orange, fontSize: 22, fontWeight: '700' }}>{establishment._count?.favorites || 0}</Text>
            <Text style={{ color: colors.gray, fontSize: 12 }}>Favoritos</Text>
          </View>
          <View style={{ flex: 1, backgroundColor: colors.card, borderRadius: 12, padding: spacing.sm, borderWidth: 1, borderColor: colors.border, alignItems: 'center' }}>
            <Text style={{ color: colors.orange, fontSize: 22, fontWeight: '700' }}>{establishment.reviewCount || establishment._count?.reviews || 0}</Text>
            <Text style={{ color: colors.gray, fontSize: 12 }}>Avaliações</Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.lg, marginBottom: spacing.sm }}>
          <Text style={{ fontSize: 18, fontWeight: '600', color: colors.white }}>
            Avaliações
          </Text>
          <TouchableOpacity
            onPress={() => setReviewModal(true)}
            style={{ backgroundColor: colors.orange, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8 }}
          >
            <Text style={{ color: colors.white, fontSize: 14, fontWeight: '600' }}>Avaliar</Text>
          </TouchableOpacity>
        </View>

        {establishment.reviews && establishment.reviews.length > 0 ? (
          establishment.reviews.map((review) => (
            <View
              key={review.id}
              style={{
                backgroundColor: colors.card, borderRadius: 12, padding: spacing.md, marginBottom: spacing.sm,
                borderWidth: 1, borderColor: colors.border,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                {review.user?.avatar ? (
                  <Image source={{ uri: review.user.avatar }} style={{ width: 36, height: 36, borderRadius: 18 }} />
                ) : (
                  <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#1E293B', justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={{ color: colors.gray, fontSize: 16 }}>{review.user?.name?.[0] || '?'}</Text>
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.white, fontWeight: '600', fontSize: 14 }}>{review.user?.name}</Text>
                  <View style={{ flexDirection: 'row', gap: 2 }}>
                    {[1, 2, 3, 4, 5].map(i => (
                      <Text key={i} style={{ color: i <= review.rating ? colors.orange : colors.gray, fontSize: 12 }}>★</Text>
                    ))}
                  </View>
                </View>
                {review.user?.id === user?.id && (
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TouchableOpacity onPress={() => handleEditReview(review)} style={{ padding: 4 }}>
                      <Text style={{ color: colors.gray, fontSize: 16 }}>✏️</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDeleteReview(review.id)} style={{ padding: 4 }}>
                      <Text style={{ color: '#EF4444', fontSize: 16 }}>🗑️</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
              {review.comment && (
                <Text style={{ color: colors.gray, fontSize: 14, marginTop: 8, lineHeight: 20 }}>{review.comment}</Text>
              )}
              <Text style={{ color: '#475569', fontSize: 11, marginTop: 6 }}>
                {new Date(review.createdAt).toLocaleDateString('pt-BR')}
              </Text>
            </View>
          ))
        ) : (
          <View style={{ backgroundColor: colors.card, borderRadius: 12, padding: spacing.lg, borderWidth: 1, borderColor: colors.border, alignItems: 'center' }}>
            <Text style={{ color: '#475569', fontSize: 14 }}>Nenhuma avaliação ainda. Seja o primeiro!</Text>
          </View>
        )}

        {establishment.latitude && establishment.longitude && (
          <>
            <SectionTitle title="Localização" />
            <View style={{ height: 200, borderRadius: 16, overflow: 'hidden' }}>
              <MapView
                style={{ flex: 1 }}
                scrollEnabled={false}
                customMapStyle={[
                  { elementType: 'geometry', stylers: [{ color: '#050816' }] },
                  { elementType: 'labels.text.fill', stylers: [{ color: '#94A3B8' }] },
                  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1E293B' }] },
                ]}
                initialRegion={{
                  latitude: establishment.latitude,
                  longitude: establishment.longitude,
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }}
              >
                <Marker
                  coordinate={{ latitude: establishment.latitude, longitude: establishment.longitude }}
                  pinColor={colors.orange}
                />
              </MapView>
            </View>
          </>
        )}
      </View>

      <Modal visible={reviewModal} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 24 }}>
          <View style={{ backgroundColor: colors.card, borderRadius: 16, padding: 24, borderWidth: 1, borderColor: colors.border }}>
            <Text style={{ fontSize: 20, fontWeight: '700', color: colors.white, textAlign: 'center', marginBottom: 16 }}>
              Avaliar {establishment.name}
            </Text>
            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 20 }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => setReviewRating(star)}>
                  <Text style={{ fontSize: 32, color: star <= reviewRating ? colors.orange : colors.gray }}>★</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              placeholder="Comentário (opcional)"
              placeholderTextColor={colors.gray}
              value={reviewComment}
              onChangeText={setReviewComment}
              multiline
              style={{
                backgroundColor: 'rgba(255,255,255,0.05)',
                borderRadius: 12, padding: 16, color: colors.white, fontSize: 14,
                borderWidth: 1, borderColor: colors.border, minHeight: 80, textAlignVertical: 'top',
              }}
            />
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
              <TouchableOpacity
                onPress={() => { setReviewModal(false); setReviewComment(''); setReviewRating(5); }}
                style={{ flex: 1, backgroundColor: colors.card, borderRadius: 12, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: colors.border }}
              >
                <Text style={{ color: colors.gray, fontSize: 16, fontWeight: '600' }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSubmitReview}
                disabled={sendingReview}
                style={{ flex: 1, backgroundColor: colors.orange, borderRadius: 12, padding: 16, alignItems: 'center', opacity: sendingReview ? 0.6 : 1 }}
              >
                <Text style={{ color: colors.white, fontSize: 16, fontWeight: '700' }}>{sendingReview ? 'Enviando...' : 'Enviar'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={editModal} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 24 }}>
          <View style={{ backgroundColor: colors.card, borderRadius: 16, padding: 24, borderWidth: 1, borderColor: colors.border }}>
            <Text style={{ fontSize: 20, fontWeight: '700', color: colors.white, textAlign: 'center', marginBottom: 16 }}>
              Editar avaliação
            </Text>
            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 20 }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => setEditRating(star)}>
                  <Text style={{ fontSize: 32, color: star <= editRating ? colors.orange : colors.gray }}>★</Text>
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
                style={{ flex: 1, backgroundColor: colors.orange, borderRadius: 12, padding: 16, alignItems: 'center' }}
              >
                <Text style={{ color: colors.white, fontSize: 16, fontWeight: '700' }}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
