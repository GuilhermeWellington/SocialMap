import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import api from '../../services/api';
import { endpoints } from '../../constants/api';
import { colors, shadow } from '../../constants/theme';
import { useToast } from '../../components/Toast';
import { Plan } from '../../types';

export default function PlansTab() {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [subscribingId, setSubscribingId] = useState<string | null>(null);

  const { data: plans, isLoading, error } = useQuery({
    queryKey: ['plans'],
    queryFn: async () => {
      const res = await api.get(endpoints.plans.list);
      return res.data as Plan[];
    },
  });

  const subscribe = useMutation({
    mutationFn: async (planId: string) => {
      await api.post(endpoints.plans.subscribe, { planId });
    },
    onSuccess: () => {
      setSubscribingId(null);
      queryClient.invalidateQueries({ queryKey: ['plans'] });
      toast.show('Plano ativado com sucesso!', 'success');
    },
    onError: (err: unknown) => {
      setSubscribingId(null);
      const apiError = err as { response?: { data?: { error?: string } } };
      toast.show(apiError?.response?.data?.error || 'Não foi possível assinar o plano.', 'error');
    },
  });

  function handleSubscribe(planId: string) {
    setSubscribingId(planId);
    subscribe.mutate(planId);
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <View style={{ paddingHorizontal: 16, paddingVertical: 16 }}>
        <Text style={{ fontSize: 28, fontWeight: '700', color: colors.white, marginTop: 12 }}>Planos</Text>
        <Text style={{ fontSize: 14, color: colors.gray, marginTop: 4 }}>
          Escolha o plano ideal para seu estabelecimento
        </Text>
      </View>

      {isLoading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 60 }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32, paddingVertical: 60 }}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>😵</Text>
          <Text style={{ color: colors.gray, fontSize: 16, textAlign: 'center' }}>Erro ao carregar planos</Text>
          <Text style={{ color: colors.gray, fontSize: 14, textAlign: 'center', marginTop: 4 }}>
            Verifique sua conexão e tente novamente
          </Text>
        </View>
      ) : (
        <View style={{ paddingHorizontal: 16, gap: 16, paddingBottom: 40 }}>
          {(plans || []).map((plan) => (
            <TouchableOpacity
              key={plan.id}
              style={{
                borderRadius: 20, overflow: 'hidden',
                borderWidth: plan.highlighted ? 0 : 1, borderColor: colors.border,
              }}
            >
              {plan.highlighted ? (
                <LinearGradient
                  colors={[colors.primary, colors.secondary]}
                  style={{ padding: 2, borderRadius: 20 }}
                >
                  <View style={{ backgroundColor: '#0A0F1F', borderRadius: 18, padding: 20 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={{ fontSize: 20, fontWeight: '700', color: colors.white }}>{plan.name}</Text>
                      <View style={{ backgroundColor: colors.primary, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 }}>
                        <Text style={{ color: colors.white, fontSize: 12, fontWeight: '600' }}>POPULAR</Text>
                      </View>
                    </View>
                    <Text style={{ fontSize: 14, color: colors.gray, marginTop: 8 }}>{plan.description}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 16 }}>
                      <Text style={{ fontSize: 36, fontWeight: '700', color: colors.white }}>R$ {plan.price}</Text>
                      <Text style={{ color: colors.gray, fontSize: 14, marginLeft: 4 }}>/mês</Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleSubscribe(plan.id)}
                      disabled={subscribingId === plan.id}
                      style={{
                        backgroundColor: colors.primary, borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 16,
                        boxShadow: shadow(4, 12, colors.primary, 0.4), elevation: 8,
                      }}
                    >
                      {subscribingId === plan.id ? (
                        <ActivityIndicator color={colors.white} />
                      ) : (
                        <Text style={{ color: colors.white, fontSize: 17, fontWeight: '700' }}>Assinar</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </LinearGradient>
              ) : (
                <View style={{ backgroundColor: colors.card, padding: 20 }}>
                  <Text style={{ fontSize: 20, fontWeight: '700', color: colors.white }}>{plan.name}</Text>
                  <Text style={{ fontSize: 14, color: colors.gray, marginTop: 8 }}>{plan.description}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 16 }}>
                    <Text style={{ fontSize: 36, fontWeight: '700', color: colors.white }}>
                      {plan.price === 0 ? 'Grátis' : `R$ ${plan.price}`}
                    </Text>
                    {plan.price > 0 && <Text style={{ color: colors.gray, fontSize: 14, marginLeft: 4 }}>/mês</Text>}
                  </View>
                  <TouchableOpacity
                    onPress={() => handleSubscribe(plan.id)}
                    disabled={subscribingId === plan.id}
                    style={{
                      backgroundColor: colors.card, borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 16,
                      borderWidth: 1, borderColor: colors.primary,
                    }}
                  >
                    {subscribingId === plan.id ? (
                      <ActivityIndicator color={colors.primary} />
                    ) : (
                      <Text style={{ color: colors.primary, fontSize: 17, fontWeight: '600' }}>
                        {plan.price === 0 ? 'Começar grátis' : 'Assinar'}
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
