import { useState, useCallback } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSearchEstablishments } from '../../hooks/useEstablishments';
import { useDebounce } from '../../hooks/useDebounce';
import { colors } from '../../constants/theme';
import PlaceholderImage from '../../components/PlaceholderImage';

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const debouncedQuery = useDebounce(query, 300);
  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
    error,
  } = useSearchEstablishments(debouncedQuery);

  const results = data?.pages?.flat() || [];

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
      <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
        <TextInput
          placeholder="Buscar lugares, categorias..."
          placeholderTextColor={colors.gray}
          value={query}
          onChangeText={setQuery}
          autoFocus
          style={{
            backgroundColor: colors.card, borderRadius: 12, padding: 16,
            color: colors.white, fontSize: 16, borderWidth: 1, borderColor: colors.border,
          }}
        />
      </View>

      {isLoading && debouncedQuery ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : results.length > 0 ? (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.5}
          ListFooterComponent={isFetchingNextPage ? <View style={{ padding: 20 }}><ActivityIndicator color={colors.primary} /></View> : null}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => router.push(`/establishment/${item.id}`)}
              style={{
                backgroundColor: colors.card, borderRadius: 16, overflow: 'hidden',
                borderWidth: 1, borderColor: colors.border, flexDirection: 'row',
              }}
            >
              <PlaceholderImage size={80} name={item.name} />
              <View style={{ flex: 1, padding: 12, justifyContent: 'center' }}>
                <Text style={{ color: colors.white, fontSize: 16, fontWeight: '600' }}>{item.name}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
                  <Text style={{ color: colors.primary, fontSize: 14 }}>★ {item.rating}</Text>
                  <Text style={{ color: colors.gray, fontSize: 12 }}>{item.category?.name}</Text>
                  {item.distance && (
                    <Text style={{ color: colors.gray, fontSize: 12 }}>{item.distance.toFixed(1)} km</Text>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      ) : error ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 }}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>😵</Text>
          <Text style={{ color: colors.gray, fontSize: 16, textAlign: 'center' }}>Erro ao buscar</Text>
          <Text style={{ color: colors.gray, fontSize: 14, textAlign: 'center', marginTop: 4 }}>Verifique sua conexão e tente novamente</Text>
          <TouchableOpacity
            onPress={() => refetch()}
            style={{ marginTop: 20, backgroundColor: colors.primary, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 }}
          >
            <Text style={{ color: colors.white, fontSize: 15, fontWeight: '600' }}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : debouncedQuery ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>🔍</Text>
          <Text style={{ color: colors.gray, fontSize: 16 }}>Nenhum resultado encontrado</Text>
          <Text style={{ color: colors.gray, fontSize: 13, marginTop: 4 }}>Tente outro termo ou categoria</Text>
        </View>
      ) : (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>🔍</Text>
          <Text style={{ color: colors.gray, fontSize: 16 }}>Busque por lugares incríveis</Text>
          <Text style={{ color: colors.gray, fontSize: 13, marginTop: 4 }}>Restaurantes, bares, eventos e mais</Text>
        </View>
      )}
    </View>
  );
}
