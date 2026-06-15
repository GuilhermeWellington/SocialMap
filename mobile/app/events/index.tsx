import { useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useEvents } from '../../hooks/useEstablishments';
import { colors } from '../../constants/theme';
import { Event } from '../../types';
import BackButton from '../../components/BackButton';

export default function EventsScreen() {
  const insets = useSafeAreaInsets();
  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    error,
  } = useEvents();

  const events: Event[] = data?.pages?.flat() || [];

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <View style={{ paddingHorizontal: 16, paddingVertical: 16 }}>
        <BackButton />
        <Text style={{ fontSize: 24, fontWeight: '700', color: colors.white, marginTop: 12 }}>Eventos</Text>
        <Text style={{ fontSize: 14, color: colors.gray, marginTop: 4 }}>
          {isLoading ? 'Carregando...' : `${events.length} eventos encontrados`}
        </Text>
      </View>

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 }}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>😵</Text>
          <Text style={{ color: colors.gray, fontSize: 16, textAlign: 'center' }}>Erro ao carregar eventos</Text>
          <Text style={{ color: colors.gray, fontSize: 14, textAlign: 'center', marginTop: 4 }}>Verifique sua conexão e tente novamente</Text>
        </View>
      ) : (
      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
        ListFooterComponent={isFetchingNextPage ? <View style={{ padding: 20 }}><ActivityIndicator color={colors.primary} /></View> : null}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={{
              backgroundColor: colors.card, borderRadius: 16, overflow: 'hidden',
              borderWidth: 1, borderColor: colors.border,
            }}
            onPress={() => router.push(`/events/${item.id}`)}
          >
            <View style={{ height: 150, backgroundColor: '#1E293B', justifyContent: 'center', alignItems: 'center' }}>
              <Text style={{ fontSize: 48 }}>🎪</Text>
              <View style={{ position: 'absolute', top: 12, left: 12, backgroundColor: colors.primary, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 }}>
                <Text style={{ color: colors.white, fontSize: 12, fontWeight: '600' }}>
                  {new Date(item.date).toLocaleDateString('pt-BR')}
                </Text>
              </View>
            </View>
            <View style={{ padding: 16 }}>
              <Text style={{ fontSize: 18, fontWeight: '600', color: colors.white }}>{item.title}</Text>
              <Text style={{ color: colors.gray, fontSize: 14, marginTop: 4 }} numberOfLines={2}>
                {item.description}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 }}>
                <Text style={{ color: colors.gray, fontSize: 12 }}>📍 {item.establishment?.name}</Text>
                <Text style={{ color: colors.primary, fontSize: 12 }}>
                  {item._count?.participants || 0} participantes
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 }}>
            <Text style={{ fontSize: 48, marginBottom: 16 }}>🎪</Text>
            <Text style={{ color: colors.gray, fontSize: 16 }}>Nenhum evento encontrado</Text>
          </View>
        }
      />
      )}
    </View>
  );
}
