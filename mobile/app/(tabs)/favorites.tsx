import { useCallback, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFavoriteEstablishments } from '../../hooks/useEstablishments';
import { colors } from '../../constants/theme';
import PlaceholderImage from '../../components/PlaceholderImage';

export default function FavoritesScreen() {
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
    error,
  } = useFavoriteEstablishments();

  const favorites = data?.pages?.flat() || [];

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <View style={{ paddingHorizontal: 16, paddingVertical: 16 }}>
        <Text style={{ fontSize: 24, fontWeight: '700', color: colors.white }}>Favoritos</Text>
        <Text style={{ fontSize: 14, color: colors.gray, marginTop: 4 }}>
          {isLoading ? 'Carregando...' : `${favorites.length} estabelecimentos salvos`}
        </Text>
      </View>

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 }}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>😵</Text>
          <Text style={{ color: colors.gray, fontSize: 16, textAlign: 'center' }}>Erro ao carregar favoritos</Text>
          <Text style={{ color: colors.gray, fontSize: 14, textAlign: 'center', marginTop: 4 }}>Verifique sua conexão e tente novamente</Text>
          <TouchableOpacity
            onPress={() => refetch()}
            style={{ marginTop: 20, backgroundColor: colors.primary, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 }}
          >
            <Text style={{ color: colors.white, fontSize: 15, fontWeight: '600' }}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : favorites.length > 0 ? (
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.5}
          ListFooterComponent={isFetchingNextPage ? <View style={{ padding: 20 }}><ActivityIndicator color={colors.primary} /></View> : null}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => router.push(`/establishment/${item.establishment.id}`)}
              style={{
                backgroundColor: colors.card, borderRadius: 16, overflow: 'hidden',
                borderWidth: 1, borderColor: colors.border, flexDirection: 'row',
              }}
            >
              <PlaceholderImage size={80} name={item.establishment.name} />
              <View style={{ flex: 1, padding: 12, justifyContent: 'center' }}>
                <Text style={{ color: colors.white, fontSize: 16, fontWeight: '600' }}>{item.establishment.name}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
                  <Text style={{ color: colors.primary, fontSize: 14 }}>★ {item.establishment.rating}</Text>
                  <Text style={{ color: colors.gray, fontSize: 12 }}>{item.establishment.category?.name}</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      ) : (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>❤️</Text>
          <Text style={{ color: colors.gray, fontSize: 16 }}>Nenhum favorito ainda</Text>
          <Text style={{ color: colors.gray, fontSize: 14, marginTop: 4 }}>
            Salve lugares que você ama
          </Text>
        </View>
      )}
    </View>
  );
}
