import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { endpoints } from '../../constants/api';
import { colors } from '../../styles/colors';
import BackButton from '../../components/BackButton';
import { useToast } from '../../components/Toast';

type Reward = {
  id: string;
  name: string;
  description: string;
  points: number;
  image?: string;
  available: boolean;
};

type Redemption = {
  id: string;
  reward: Reward;
  pointsSpent: number;
  createdAt: string;
};

export default function RewardsScreen() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [claimingId, setClaimingId] = useState<string | null>(null);

  const pointsQuery = useQuery({
    queryKey: ['rewards', 'points'],
    queryFn: async () => {
      const res = await api.get(endpoints.rewards.myPoints);
      return res.data as { points: number; totalEarned: number };
    },
  });

  const rewardsQuery = useQuery({
    queryKey: ['rewards'],
    queryFn: async () => {
      const res = await api.get(endpoints.rewards.list);
      return res.data as Reward[];
    },
  });

  const redemptionsQuery = useQuery({
    queryKey: ['rewards', 'redemptions'],
    queryFn: async () => {
      const res = await api.get(endpoints.rewards.myRedemptions);
      return res.data as Redemption[];
    },
  });

  const claimMutation = useMutation({
    mutationFn: async (rewardId: string) => {
      const res = await api.post(endpoints.rewards.claim, { rewardId });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rewards'] });
      queryClient.invalidateQueries({ queryKey: ['rewards', 'points'] });
      queryClient.invalidateQueries({ queryKey: ['rewards', 'redemptions'] });
      toast.show('Recompensa resgatada!', 'success');
    },
    onError: (err: unknown) => {
      const apiError = err as { response?: { data?: { error?: string } } };
      toast.show(apiError?.response?.data?.error || 'Erro ao resgatar', 'error');
    },
    onSettled: () => setClaimingId(null),
  });

  function handleClaim(rewardId: string) {
    setClaimingId(rewardId);
    claimMutation.mutate(rewardId);
  }

  const isLoading = pointsQuery.isLoading || rewardsQuery.isLoading;
  const queryError = pointsQuery.error || rewardsQuery.error;
  const points = pointsQuery.data?.points ?? 0;
  const rewards = rewardsQuery.data ?? [];
  const redemptions = redemptionsQuery.data ?? [];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <View style={{ paddingHorizontal: 16, paddingVertical: 16 }}>
        <BackButton />
        <Text style={{ fontSize: 28, fontWeight: '700', color: colors.white, marginTop: 12 }}>Recompensas</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 20 }} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <View style={{ paddingVertical: 60, alignItems: 'center' }}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : queryError ? (
          <View style={{ paddingVertical: 60, alignItems: 'center' }}>
            <Text style={{ fontSize: 48, marginBottom: 16 }}>😵</Text>
            <Text style={{ color: colors.gray, fontSize: 16, textAlign: 'center' }}>Erro ao carregar</Text>
            <Text style={{ color: colors.gray, fontSize: 14, textAlign: 'center', marginTop: 4 }}>Verifique sua conexão</Text>
          </View>
        ) : (
          <>
            <View style={styles.pointsCard}>
              <Text style={{ fontSize: 48 }}>⭐</Text>
              <Text style={styles.pointsValue}>{points}</Text>
              <Text style={styles.pointsLabel}>pontos disponíveis</Text>
            </View>

            <View>
              <Text style={styles.sectionTitle}>Resgatar pontos</Text>
              {rewards.length === 0 ? (
                <Text style={{ color: colors.gray, fontSize: 14, textAlign: 'center', paddingVertical: 20 }}>
                  Nenhuma recompensa disponível no momento
                </Text>
              ) : (
                <View style={{ gap: 12 }}>
                  {rewards.map((reward) => {
                    const canAfford = points >= reward.points;
                    return (
                      <View key={reward.id} style={[styles.rewardCard, !reward.available && { opacity: 0.5 }]}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.rewardName}>{reward.name}</Text>
                          <Text style={styles.rewardDesc}>{reward.description}</Text>
                          <Text style={[styles.rewardCost, !canAfford && { color: '#EF4444' }]}>
                            {reward.points} pontos
                          </Text>
                        </View>
                        <TouchableOpacity
                          onPress={() => handleClaim(reward.id)}
                          disabled={!canAfford || !reward.available || claimingId === reward.id}
                          style={[
                            styles.claimButton,
                            !canAfford && { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
                          ]}
                        >
                          {claimingId === reward.id ? (
                            <ActivityIndicator size="small" color={colors.white} />
                          ) : (
                            <Text style={[styles.claimText, !canAfford && { color: colors.gray }]}>
                              {canAfford ? 'Resgatar' : 'Sem pontos'}
                            </Text>
                          )}
                        </TouchableOpacity>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>

            {redemptions.length > 0 && (
              <View>
                <Text style={styles.sectionTitle}>Histórico de resgates</Text>
                <View style={{ gap: 8 }}>
                  {redemptions.map((r) => (
                    <View key={r.id} style={styles.historyCard}>
                      <Text style={{ color: colors.white, fontSize: 14, fontWeight: '500' }}>{r.reward.name}</Text>
                      <View style={{ flexDirection: 'row', gap: 12, marginTop: 4 }}>
                        <Text style={{ color: colors.primary, fontSize: 12 }}>-{r.pointsSpent} pts</Text>
                        <Text style={{ color: colors.gray, fontSize: 12 }}>
                          {new Date(r.createdAt).toLocaleDateString('pt-BR')}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  pointsCard: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  pointsValue: {
    fontSize: 48,
    fontWeight: '800',
    color: colors.orange,
    marginTop: 8,
  },
  pointsLabel: {
    fontSize: 14,
    color: colors.gray,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.white,
    marginBottom: 12,
  },
  rewardCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  rewardName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.white,
  },
  rewardDesc: {
    fontSize: 13,
    color: colors.gray,
    marginTop: 2,
  },
  rewardCost: {
    fontSize: 13,
    color: colors.orange,
    fontWeight: '600',
    marginTop: 4,
  },
  claimButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginLeft: 12,
  },
  claimText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  historyCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
