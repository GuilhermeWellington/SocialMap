import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { endpoints } from '../../constants/api';
import { colors } from '../../constants/theme';
import BackButton from '../../components/BackButton';
import { Event } from '../../types';

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const [joining, setJoining] = useState(false);

  const { data: event, isLoading, error } = useQuery({
    queryKey: ['event', id],
    queryFn: async () => {
      const res = await api.get(endpoints.events.details(id as string));
      return res.data as Event;
    },
    enabled: !!id,
  });

  async function handleJoin() {
    setJoining(true);
    try {
      await api.post(endpoints.events.join(id as string));
      Alert.alert('✅', 'Você está participando deste evento!');
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      Alert.alert('Erro', apiError?.response?.data?.error || 'Não foi possível participar.');
    } finally {
      setJoining(false);
    }
  }

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error || !event) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center', padding: 32 }}>
        <Text style={{ fontSize: 48, marginBottom: 16 }}>😵</Text>
        <Text style={{ color: colors.gray, fontSize: 16, textAlign: 'center' }}>Erro ao carregar evento</Text>
        <Text style={{ color: colors.gray, fontSize: 14, textAlign: 'center', marginTop: 4 }}>Verifique sua conexão e tente novamente</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ paddingTop: insets.top }}>
        <View style={{ paddingHorizontal: 16, paddingVertical: 16 }}>
          <BackButton />
        </View>

        <View style={{ height: 200, backgroundColor: '#1E293B', justifyContent: 'center', alignItems: 'center', marginHorizontal: 16, borderRadius: 16 }}>
          <Text style={{ fontSize: 64 }}>🎪</Text>
        </View>

        <View style={{ padding: 16, gap: 16 }}>
          <View>
            <Text style={{ fontSize: 24, fontWeight: '700', color: colors.white }}>{event.title}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
              <Text style={{ color: colors.primary, fontSize: 14, fontWeight: '600' }}>
                {new Date(event.date).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </Text>
            </View>
          </View>

          {event.description && (
            <View style={{ backgroundColor: colors.card, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: colors.border }}>
              <Text style={{ fontSize: 16, fontWeight: '600', color: colors.white, marginBottom: 8 }}>📝 Descrição</Text>
              <Text style={{ color: colors.gray, fontSize: 14, lineHeight: 22 }}>{event.description}</Text>
            </View>
          )}

          <View style={{ backgroundColor: colors.card, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: colors.border, gap: 8 }}>
            <Text style={{ fontSize: 16, fontWeight: '600', color: colors.white, marginBottom: 4 }}>📍 Local</Text>
            <TouchableOpacity onPress={() => router.push(`/establishment/${event.establishment.id}`)}>
              <Text style={{ color: colors.primary, fontSize: 14, fontWeight: '500' }}>{event.establishment.name}</Text>
            </TouchableOpacity>
            {event.address && <Text style={{ color: colors.gray, fontSize: 13 }}>{event.address}</Text>}
          </View>

          <View style={{ backgroundColor: colors.card, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: colors.border }}>
            <Text style={{ fontSize: 16, fontWeight: '600', color: colors.white, marginBottom: 4 }}>👥 Participantes</Text>
            <Text style={{ color: colors.gray, fontSize: 14 }}>
              {event._count?.participants || 0}{event.maxParticipants ? ` / ${event.maxParticipants}` : ''}
            </Text>
          </View>

          <TouchableOpacity
            onPress={handleJoin}
            disabled={joining}
            style={{
              backgroundColor: colors.primary, borderRadius: 12, padding: 16,
              alignItems: 'center', marginTop: 8,
            }}
          >
            <Text style={{ color: colors.white, fontSize: 16, fontWeight: '700' }}>
              {joining ? 'Participando...' : '🎉 Participar do evento'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}
