import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState, useCallback } from 'react';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import api from '../../../services/api';
import { endpoints } from '../../../constants/api';
import { colors } from '../../../constants/theme';
import { Checkin } from '../../../types';
import BackButton from '../../../components/BackButton';

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['checkins', 'history'],
    queryFn: async () => {
      const res = await api.get(endpoints.checkins.history);
      return res.data;
    },
  });

  const checkins: Checkin[] = data?.checkins || [];

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <View style={{ paddingHorizontal: 16, paddingVertical: 16 }}>
        <BackButton />
        <Text style={{ fontSize: 24, fontWeight: '700', color: colors.white, marginTop: 12 }}>Histórico</Text>
        <Text style={{ fontSize: 14, color: colors.gray, marginTop: 4 }}>
          {isLoading ? 'Carregando...' : `${checkins.length} check-ins realizados`}
        </Text>
      </View>

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 }}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>😵</Text>
          <Text style={{ color: colors.gray, fontSize: 16, textAlign: 'center' }}>Erro ao carregar histórico</Text>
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
        data={checkins}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        renderItem={({ item }) => (
          <View style={{
            backgroundColor: colors.card, borderRadius: 12, padding: 16,
            flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border,
          }}>
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#1A2744', justifyContent: 'center', alignItems: 'center' }}>
              <Text style={{ fontSize: 20 }}>📍</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={{ color: colors.white, fontWeight: '600' }}>{item.establishment.name}</Text>
              <Text style={{ color: colors.gray, fontSize: 12, marginTop: 2 }}>
                {new Date(item.createdAt).toLocaleDateString('pt-BR')}
              </Text>
            </View>
            <View style={{ backgroundColor: colors.primary, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 }}>
              <Text style={{ color: colors.white, fontSize: 12, fontWeight: '600' }}>+{item.pointsEarned}</Text>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 }}>
            <Text style={{ fontSize: 48, marginBottom: 16 }}>📍</Text>
            <Text style={{ color: colors.gray, fontSize: 16 }}>Nenhum check-in ainda</Text>
            <Text style={{ color: colors.gray, fontSize: 14, marginTop: 4 }}>Faça check-in em lugares que visitar</Text>
          </View>
        }
      />
      )}
    </View>
  );
}
