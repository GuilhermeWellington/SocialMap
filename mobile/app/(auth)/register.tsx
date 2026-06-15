import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '../../store/authStore';
import { colors, shadow } from '../../constants/theme';
import BackButton from '../../components/BackButton';

export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const { register } = useAuthStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleRegister() {
    if (!name || !email || !password) {
      setError('Preencha todos os campos');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await register(name, email, password);
      router.replace('/(tabs)');
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      setError(apiError.response?.data?.error || 'Erro ao cadastrar');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={['#050816', '#0F172A', '#050816']}
        style={{ flex: 1, paddingTop: insets.top }}
      >
        <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 24 }}>
          <View style={{ marginBottom: 24 }}>
            <BackButton label="Voltar" />
          </View>

          <Text style={{ fontSize: 28, fontWeight: '700', color: colors.white, marginBottom: 8 }}>
            Criar conta
          </Text>
          <Text style={{ fontSize: 14, color: colors.gray, marginBottom: 32 }}>
            Descubra lugares incríveis perto de você
          </Text>

          {error ? (
            <Text style={{ color: colors.danger, fontSize: 14, marginBottom: 16, textAlign: 'center' }}>
              {error}
            </Text>
          ) : null}

          <View style={{ backgroundColor: colors.card, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: colors.border }}>
            <TextInput
              placeholder="Nome"
              placeholderTextColor={colors.gray}
              value={name}
              onChangeText={setName}
              style={{
                backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 16,
                color: colors.white, fontSize: 16, marginBottom: 12, borderWidth: 1, borderColor: colors.border,
              }}
            />
            <TextInput
              placeholder="Email"
              placeholderTextColor={colors.gray}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              style={{
                backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 16,
                color: colors.white, fontSize: 16, marginBottom: 12, borderWidth: 1, borderColor: colors.border,
              }}
            />
            <TextInput
              placeholder="Senha"
              placeholderTextColor={colors.gray}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              style={{
                backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 16,
                color: colors.white, fontSize: 16, marginBottom: 24, borderWidth: 1, borderColor: colors.border,
              }}
            />

            <TouchableOpacity
              onPress={handleRegister}
              disabled={loading}
              style={{
                backgroundColor: colors.primary, borderRadius: 12, padding: 16, alignItems: 'center',
                boxShadow: shadow(4, 12, colors.primary, 0.4), elevation: 8,
              }}
            >
              <Text style={{ color: colors.white, fontSize: 16, fontWeight: '700' }}>
                {loading ? 'Cadastrando...' : 'Criar conta'}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 16, alignItems: 'center' }}>
            <Text style={{ color: colors.gray, fontSize: 14 }}>
              Já tem conta? <Text style={{ color: colors.primary, fontWeight: '600' }}>Entrar</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}
