import { useState } from 'react';
import { View, Text, TouchableOpacity, Switch, ScrollView, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import api from '../../services/api';
import { endpoints } from '../../constants/api';
import { useAuthStore } from '../../store/authStore';
import { colors } from '../../constants/theme';
import BackButton from '../../components/BackButton';
import type { UserSettings } from '../../types';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout, updateUser } = useAuthStore();
  const [pushEnabled, setPushEnabled] = useState(user?.settings?.pushEnabled ?? true);
  const [locationEnabled, setLocationEnabled] = useState(user?.settings?.locationEnabled ?? true);
  const [emailEnabled, setEmailEnabled] = useState(user?.settings?.emailEnabled ?? true);

  const updateSetting = useMutation({
    mutationFn: (data: Partial<UserSettings>) => api.put(endpoints.users.settings, data),
    onSuccess: () => {
      updateUser({ settings: { ...user?.settings, ...{ pushEnabled, locationEnabled, emailEnabled } } } as any);
    },
  });

  function handleToggle(setter: (val: boolean) => void, value: boolean, key: string) {
    setter(!value);
    updateSetting.mutate({ [key]: !value });
  }

  const settings = [
    { label: 'Notificações Push', value: pushEnabled, onToggle: () => handleToggle(setPushEnabled, pushEnabled, 'pushEnabled'), icon: '🔔' },
    { label: 'Localização', value: locationEnabled, onToggle: () => handleToggle(setLocationEnabled, locationEnabled, 'locationEnabled'), icon: '📍' },
    { label: 'Notificações Email', value: emailEnabled, onToggle: () => handleToggle(setEmailEnabled, emailEnabled, 'emailEnabled'), icon: '📧' },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <View style={{ paddingHorizontal: 16, paddingVertical: 16 }}>
        <BackButton />
        <Text style={{ fontSize: 24, fontWeight: '700', color: colors.white, marginTop: 12 }}>Configurações</Text>
      </View>

      <View style={{ paddingHorizontal: 16, gap: 8 }}>
        {settings.map((item) => (
          <View
            key={item.label}
            style={{
              backgroundColor: colors.card, borderRadius: 12, padding: 16,
              flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border,
            }}
          >
            <Text style={{ fontSize: 20, marginRight: 12 }}>{item.icon}</Text>
            <Text style={{ color: colors.white, fontSize: 16, flex: 1 }}>{item.label}</Text>
            <Switch
              value={item.value}
              onValueChange={item.onToggle}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.white}
            />
          </View>
        ))}
      </View>

      <View style={{ paddingHorizontal: 16, marginTop: 24, gap: 8 }}>
        {[
          { label: 'Privacidade', icon: '🔒', onPress: () => router.push('/settings/privacy') },
          { label: 'Segurança', icon: '🛡️', onPress: () => router.push('/settings/security') },
          { label: 'Ajuda', icon: '❓', onPress: () => router.push('/settings/help') },
          { label: 'Sobre', icon: 'ℹ️', onPress: () => router.push('/settings/about') },
        ].map((item) => (
          <TouchableOpacity
            key={item.label}
            onPress={item.onPress}
            style={{
              backgroundColor: colors.card, borderRadius: 12, padding: 16,
              flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border,
            }}
          >
            <Text style={{ fontSize: 20, marginRight: 12 }}>{item.icon}</Text>
            <Text style={{ color: colors.white, fontSize: 16, flex: 1 }}>{item.label}</Text>
            <Text style={{ color: colors.gray, fontSize: 16 }}>›</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        onPress={async () => {
          await logout();
          router.replace('/(auth)/splash');
        }}
        style={{
          marginHorizontal: 16, marginTop: 24, marginBottom: 40,
          backgroundColor: 'rgba(239,68,68,0.1)', borderRadius: 12, paddingVertical: 16, alignItems: 'center',
          borderWidth: 1, borderColor: 'rgba(239,68,68,0.2)',
        }}
      >
        <Text style={{ color: colors.danger, fontSize: 17, textAlign: 'center', fontWeight: '700' }}>
          Sair da conta
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
