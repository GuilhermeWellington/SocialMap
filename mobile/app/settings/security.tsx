import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMutation } from '@tanstack/react-query';
import { Platform } from 'react-native';
import api from '../../services/api';
import { endpoints } from '../../constants/api';
import { useToast } from '../../components/Toast';
import { colors, shadow } from '../../constants/theme';
import BackButton from '../../components/BackButton';

export default function SecurityScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const changePassword = useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) =>
      api.put(endpoints.users.password, data),
    onSuccess: () => {
      toast.show('Senha alterada com sucesso!', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    },
    onError: (err: unknown) => {
      const apiError = err as { response?: { data?: { error?: string } } };
      toast.show(apiError.response?.data?.error || 'Não foi possível alterar a senha.', 'error');
    },
  });

  function handleSubmit() {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Campos obrigatórios', 'Preencha todos os campos.');
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert('Senha fraca', 'A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Senhas não conferem', 'A nova senha e a confirmação não são iguais.');
      return;
    }
    changePassword.mutate({ currentPassword, newPassword });
  }

  const inputStyle = {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 16,
    color: colors.white,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.border,
  };

  const device = Platform.OS === 'web'
    ? navigator?.platform || 'Navegador'
    : Platform.OS === 'ios' ? 'iOS' : 'Android';

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <View style={{ paddingHorizontal: 16, paddingVertical: 16 }}>
        <BackButton />
        <Text style={{ fontSize: 24, fontWeight: '700', color: colors.white, marginTop: 12 }}>Segurança</Text>
      </View>

      <View style={{ paddingHorizontal: 16, gap: 16 }}>
        <View style={{
          backgroundColor: colors.card, borderRadius: 16, padding: 20,
          borderWidth: 1, borderColor: colors.border,
        }}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: colors.white, marginBottom: 16 }}>
            🔑 Alterar Senha
          </Text>

          <TextInput
            placeholder="Senha Atual"
            placeholderTextColor={colors.gray}
            value={currentPassword}
            onChangeText={setCurrentPassword}
            secureTextEntry
            style={[inputStyle, { marginBottom: 12 }]}
          />
          <TextInput
            placeholder="Nova Senha"
            placeholderTextColor={colors.gray}
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
            style={[inputStyle, { marginBottom: 12 }]}
          />
          <TextInput
            placeholder="Confirmar Nova Senha"
            placeholderTextColor={colors.gray}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            style={[inputStyle, { marginBottom: 20 }]}
          />

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={changePassword.isPending}
            style={{
              backgroundColor: colors.primary, borderRadius: 12, padding: 16, alignItems: 'center',
              boxShadow: shadow(4, 12, colors.primary, 0.4), elevation: 8,
              opacity: changePassword.isPending ? 0.7 : 1,
            }}
          >
            <Text style={{ color: colors.white, fontSize: 16, fontWeight: '700' }}>
              {changePassword.isPending ? 'Alterando...' : 'Alterar senha'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{
          backgroundColor: colors.card, borderRadius: 16, padding: 20,
          borderWidth: 1, borderColor: colors.border,
        }}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: colors.white, marginBottom: 12 }}>
            📱 Sessão Ativa
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{
              width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(34,197,94,0.1)',
              justifyContent: 'center', alignItems: 'center',
            }}>
              <Text style={{ fontSize: 20 }}>🟢</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.white, fontSize: 15, fontWeight: '600' }}>
                Logado em: {device}
              </Text>
              <Text style={{ color: colors.gray, fontSize: 13, marginTop: 2 }}>
                Recife - Brasil
              </Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
