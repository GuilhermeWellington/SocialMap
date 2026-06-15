import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { endpoints } from '../../constants/api';
import { colors } from '../../constants/theme';
import { Notification } from '../../types';
import BackButton from '../../components/BackButton';

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await api.get(endpoints.notifications.list);
      return res.data;
    },
  });

  const markRead = useMutation({
    mutationFn: (id: string) => api.put(endpoints.notifications.markRead(id)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const notifications: Notification[] = data?.notifications || [];

  function timeAgo(date: string) {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins} min`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    return `${days}d`;
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <View style={{ paddingHorizontal: 16, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <BackButton />
        <Text style={{ fontSize: 22, fontWeight: '700', color: colors.white }}>Notificações</Text>
        <Text style={{ color: colors.gray, fontSize: 15 }}>
          {isLoading ? '' : `${data?.unreadCount || 0} novas`}
        </Text>
      </View>

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 }}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>😵</Text>
          <Text style={{ color: colors.gray, fontSize: 16, textAlign: 'center' }}>Erro ao carregar notificações</Text>
          <Text style={{ color: colors.gray, fontSize: 14, textAlign: 'center', marginTop: 4 }}>Verifique sua conexão e tente novamente</Text>
        </View>
      ) : (
      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => markRead.mutate(item.id)}
            style={{
              backgroundColor: item.read ? colors.card : '#1A2744',
              borderRadius: 12, padding: 16, borderWidth: 1, borderColor: colors.border,
            }}
          >
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ fontSize: 18 }}>🔔</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.white, fontWeight: '600' }}>{item.title}</Text>
                <Text style={{ color: colors.gray, fontSize: 14, marginTop: 4 }}>{item.body}</Text>
                <Text style={{ color: colors.gray, fontSize: 12, marginTop: 4 }}>{timeAgo(item.createdAt)}</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 }}>
            <Text style={{ fontSize: 48, marginBottom: 16 }}>🔔</Text>
            <Text style={{ color: colors.gray, fontSize: 16 }}>Nenhuma notificação</Text>
          </View>
        }
      />
      )}
    </View>
  );
}
