import { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Image, StyleSheet,
  RefreshControl, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { useFeed } from '../../hooks/useFeed';
import { useCategories } from '../../hooks/useCategories';
import { colors } from '../../styles/colors';
import { spacing } from '../../styles/spacing';
import type { Event, Establishment, Review } from '../../types';

const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

function CalendarIcon() {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path d="M3 10h18M8 2v4m8-4v4M4 4h16a1 1 0 011 1v14a1 1 0 01-1 1H4a1 1 0 01-1-1V5a1 1 0 011-1z" stroke={colors.orange} strokeWidth={1.5} strokeLinecap="round" />
    </Svg>
  );
}

function StarIcon({ filled, size = 14 }: { filled: boolean; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? colors.orange : 'none'}>
      <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" stroke={filled ? colors.orange : colors.gray} strokeWidth={1.5} />
    </Svg>
  );
}

function TrendingIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke={colors.orange} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  const dias = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  return `${dias[d.getDay()]}, ${d.getDate()} ${meses[d.getMonth()]}`;
}

function isNew(dateStr: string) {
  return Date.now() - new Date(dateStr).getTime() < SEVEN_DAYS;
}

function Skeleton() {
  return (
    <View style={{ padding: spacing.md, gap: spacing.sm }}>
      {Array.from({ length: 4 }).map((_, i) => (
        <View key={i} style={{ height: 140, backgroundColor: '#1E293B', borderRadius: 16 }} />
      ))}
    </View>
  );
}

function EventCard({ event }: { event: Event }) {
  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={() => router.push(`/establishment/${event.establishment?.id}`)}
    >
      <View style={styles.cardRow}>
        {event.image ? (
          <Image source={{ uri: event.image }} style={styles.cardThumb} resizeMode="cover" />
        ) : (
          <View style={[styles.cardThumb, styles.cardThumbEmpty]}>
            <CalendarIcon />
          </View>
        )}
        <View style={styles.cardBody}>
          <View style={styles.tag}>
            <CalendarIcon />
            <Text style={styles.tagText}>{formatDate(event.date)}</Text>
          </View>
          <Text style={styles.cardTitle} numberOfLines={1}>{event.title}</Text>
          <Text style={styles.cardSub} numberOfLines={1}>{event.establishment?.name}</Text>
          <Text style={styles.cardMeta}>{event._count?.participants || 0} participantes</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function PlaceCard({ place }: { place: Establishment }) {
  const isRecent = isNew(place.createdAt);
  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={() => router.push(`/establishment/${place.id}`)}
    >
      <View style={styles.cardRow}>
        {place.photos?.[0]?.url ? (
          <Image source={{ uri: place.photos[0].url }} style={styles.cardThumb} resizeMode="cover" />
        ) : (
          <View style={[styles.cardThumb, styles.cardThumbEmpty]}>
            <Text style={{ fontSize: 28 }}>📍</Text>
          </View>
        )}
        {isRecent && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Novo!</Text>
          </View>
        )}
        <View style={styles.cardBody}>
          <Text style={styles.cardTitle} numberOfLines={1}>{place.name}</Text>
          <Text style={styles.categoryLabel}>{place.category?.icon} {place.category?.name}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <StarIcon filled />
            <Text style={styles.ratingText}>{place.rating?.toFixed(1)}</Text>
            <Text style={styles.metaText}>({place.reviewCount})</Text>
            {place._count?.checkins > 0 && (
              <Text style={styles.metaText}> • {place._count.checkins} check-ins</Text>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function ReviewCard({ review }: { review: Review }) {
  return (
    <TouchableOpacity
      style={styles.reviewCard}
      activeOpacity={0.7}
      onPress={() => router.push(`/establishment/${review.establishmentId}`)}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        {review.user?.avatar ? (
          <Image source={{ uri: review.user.avatar }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarEmpty]}>
            <Text style={styles.avatarLetter}>{review.user?.name?.[0] || '?'}</Text>
          </View>
        )}
        <View style={{ flex: 1 }}>
          <Text style={styles.reviewerName}>{review.user?.name}</Text>
          <Text style={styles.reviewPlace}>avaliou {review.establishment?.name || review.establishmentId}</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 1 }}>
          {[1, 2, 3, 4, 5].map(i => (
            <StarIcon key={i} filled={i <= review.rating} size={12} />
          ))}
        </View>
      </View>
      {review.comment && (
        <Text style={styles.reviewComment}>"{review.comment}"</Text>
      )}
      {review.photos?.[0]?.url && (
        <Image source={{ uri: review.photos[0].url }} style={styles.reviewPhoto} resizeMode="cover" />
      )}
      <Text style={styles.reviewDate}>
        {new Date(review.createdAt).toLocaleDateString('pt-BR')}
      </Text>
    </TouchableOpacity>
  );
}

function SectionHeader({ title, onSeeAll }: { title: string; onSeeAll?: () => void }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {onSeeAll && (
        <TouchableOpacity onPress={onSeeAll}>
          <Text style={styles.seeAll}>Ver todos</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function SectionEmpty({ message }: { message: string }) {
  return (
    <View style={styles.emptySection}>
      <Text style={styles.emptyText}>{message}</Text>
    </View>
  );
}

function CategoryChip({ name, icon, active, onPress }: { name: string; icon?: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      style={[styles.chip, active && styles.chipActive]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {icon && <Text style={{ fontSize: 16 }}>{icon}</Text>}
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{name}</Text>
    </TouchableOpacity>
  );
}

type Category = { id: string; name: string; icon?: string; slug: string };

export default function FeedScreen() {
  const insets = useSafeAreaInsets();
  const { data, isLoading, error, refetch, isRefetching } = useFeed();
  const [activeCategory, setActiveCategory] = useState('all');

  const { data: categories } = useCategories();

  const onRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const allCategories = [{ id: 'all', name: 'Todos', icon: '✨' }, ...(categories || [])];

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
        <Text style={styles.headerTitle}>Explorar</Text>
        <Skeleton />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top, justifyContent: 'center', alignItems: 'center', padding: 32 }}>
        <Text style={{ fontSize: 48, marginBottom: 16 }}>😵</Text>
        <Text style={{ color: colors.gray, fontSize: 16, textAlign: 'center' }}>Erro ao carregar o feed</Text>
        <Text style={{ color: colors.gray, fontSize: 14, textAlign: 'center', marginTop: 4 }}>Verifique sua conexão e tente novamente</Text>
      </View>
    );
  }

  let events = data?.events || [];
  let newPlaces = data?.newPlaces || [];
  let trending = data?.trending || [];
  const reviews = data?.reviews || [];

  if (activeCategory !== 'all') {
    trending = trending.filter(p => p.categoryId === activeCategory);
    newPlaces = newPlaces.filter(p => p.categoryId === activeCategory);
  }

  const hasContent = events.length > 0 || newPlaces.length > 0 || trending.length > 0 || reviews.length > 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: insets.top + spacing.sm, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={onRefresh}
            tintColor={colors.orange}
            colors={[colors.orange]}
            progressBackgroundColor={colors.card}
          />
        }
      >
        <Text style={styles.headerTitle}>Explorar</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: spacing.md, gap: spacing.sm, marginBottom: spacing.lg }}
        >
          {allCategories.map(cat => (
            <CategoryChip
              key={cat.id}
              name={cat.name}
              icon={cat.icon}
              active={activeCategory === cat.id}
              onPress={() => setActiveCategory(cat.id)}
            />
          ))}
        </ScrollView>

        {trending.length > 0 && (
          <View style={{ marginBottom: spacing.xl }}>
            <SectionHeader title="Em Alta" onSeeAll={() => router.push('/(tabs)/search')} />
            <View style={{ paddingHorizontal: spacing.md, gap: spacing.sm }}>
              {trending.slice(0, 5).map(place => (
                <PlaceCard key={place.id} place={place} />
              ))}
            </View>
          </View>
        )}

        {events.length > 0 ? (
          <View style={{ marginBottom: spacing.xl }}>
            <SectionHeader title="Eventos Próximos" onSeeAll={() => router.push('/(tabs)/search')} />
            <View style={{ paddingHorizontal: spacing.md, gap: spacing.sm }}>
              {events.map(event => (
                <EventCard key={event.id} event={event} />
              ))}
            </View>
          </View>
        ) : (
          <View style={{ marginBottom: spacing.xl }}>
            <SectionHeader title="Eventos Próximos" />
            <SectionEmpty message="Nenhum evento nos próximos dias" />
          </View>
        )}

        {newPlaces.length > 0 && (
          <View style={{ marginBottom: spacing.xl }}>
            <SectionHeader title="Novos Lugares" onSeeAll={() => router.push('/(tabs)/search')} />
            <View style={{ paddingHorizontal: spacing.md, gap: spacing.sm }}>
              {newPlaces.map(place => (
                <PlaceCard key={place.id} place={place} />
              ))}
            </View>
          </View>
        )}

        {reviews.length > 0 ? (
          <View style={{ marginBottom: spacing.xl }}>
            <SectionHeader title="Avaliações Recentes" />
            <View style={{ paddingHorizontal: spacing.md, gap: spacing.sm }}>
              {reviews.map(review => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </View>
          </View>
        ) : (
          <View style={{ marginBottom: spacing.xl }}>
            <SectionHeader title="Avaliações Recentes" />
            <SectionEmpty message="Nenhuma avaliação ainda" />
          </View>
        )}

        {!hasContent && (
          <View style={styles.emptyState}>
            <Text style={{ fontSize: 48, marginBottom: spacing.sm }}>📭</Text>
            <Text style={{ color: colors.gray, fontSize: 16 }}>Nenhuma novidade por enquanto</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.white,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.white,
  },
  seeAll: {
    fontSize: 13,
    color: colors.orange,
    fontWeight: '500',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.orange + '20',
    borderColor: colors.orange,
  },
  chipText: {
    fontSize: 13,
    color: colors.gray,
    fontWeight: '500',
  },
  chipTextActive: {
    color: colors.orange,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  cardRow: {
    flexDirection: 'row',
  },
  cardThumb: {
    width: 100,
    height: 100,
  },
  cardThumbEmpty: {
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardBody: {
    flex: 1,
    padding: spacing.sm,
    gap: 3,
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.white,
  },
  cardSub: {
    fontSize: 13,
    color: colors.orange,
  },
  cardMeta: {
    fontSize: 12,
    color: '#475569',
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tagText: {
    fontSize: 12,
    color: colors.orange,
  },
  categoryLabel: {
    fontSize: 12,
    color: colors.gray,
  },
  ratingText: {
    fontSize: 13,
    color: colors.white,
    fontWeight: '500',
  },
  metaText: {
    fontSize: 12,
    color: '#475569',
  },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: colors.orange,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    zIndex: 1,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
  },
  reviewCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  avatarEmpty: {
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarLetter: {
    color: colors.gray,
    fontSize: 16,
    fontWeight: '600',
  },
  reviewerName: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 14,
  },
  reviewPlace: {
    color: colors.gray,
    fontSize: 12,
  },
  reviewComment: {
    color: colors.gray,
    fontSize: 13,
    marginTop: spacing.sm,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  reviewPhoto: {
    width: '100%',
    height: 150,
    borderRadius: 12,
    marginTop: spacing.sm,
  },
  reviewDate: {
    color: '#475569',
    fontSize: 11,
    marginTop: 4,
  },
  emptySection: {
    padding: spacing.lg,
    alignItems: 'center',
  },
  emptyText: {
    color: '#475569',
    fontSize: 13,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 60,
  },
});
