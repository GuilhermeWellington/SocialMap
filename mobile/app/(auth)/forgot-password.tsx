import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import api from '../../services/api';
import { endpoints } from '../../constants/api';
import { colors, shadow } from '../../constants/theme';
import BackButton from '../../components/BackButton';

export default function ForgotPasswordScreen() {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setLoading(true);
    setError('');
    try {
      await api.post(endpoints.auth.forgotPassword, { email });
      setSent(true);
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      setError(apiError?.response?.data?.error || 'Erro ao enviar email. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <LinearGradient colors={['#050816', '#0F172A', '#050816']} style={{ flex: 1, paddingTop: insets.top }}>
      <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 24 }}>
        <View style={{ marginBottom: 24 }}>
          <BackButton label="Voltar" />
        </View>

        <Text style={{ fontSize: 28, fontWeight: '700', color: colors.white, marginBottom: 8 }}>
          Recuperar senha
        </Text>
        <Text style={{ fontSize: 14, color: colors.gray, marginBottom: 32 }}>
          {sent ? 'Verifique seu email para redefinir a senha' : 'Digite seu email para receber o link de recuperação'}
        </Text>

        {!sent ? (
          <View style={{ backgroundColor: colors.card, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: colors.border }}>
            <TextInput
              placeholder="Email"
              placeholderTextColor={colors.gray}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              style={{
                backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 16,
                color: colors.white, fontSize: 16, marginBottom: 24, borderWidth: 1, borderColor: colors.border,
              }}
            />
            {error ? (
              <Text style={{ color: colors.danger, fontSize: 13, marginBottom: 12, textAlign: 'center' }}>
                {error}
              </Text>
            ) : null}
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={loading}
              style={{
                backgroundColor: colors.primary, borderRadius: 12, padding: 16, alignItems: 'center',
                boxShadow: shadow(4, 12, colors.primary, 0.4), elevation: 8,
              }}
            >
              <Text style={{ color: colors.white, fontSize: 16, fontWeight: '700' }}>
                {loading ? 'Enviando...' : 'Enviar link'}
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>
    </LinearGradient>
  );
}
