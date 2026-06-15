//splash
import { useState, useEffect } from 'react';
import {
  View, TextInput, KeyboardAvoidingView, Platform, Text,
  TouchableOpacity, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import AuthBackground from '../../components/auth/AuthBackground';
import LogoSection from '../../components/auth/LogoSection';
import PrimaryButton from '../../components/auth/PrimaryButton';
import SecondaryButton from '../../components/auth/SecondaryButton';
import SocialButton from '../../components/auth/SocialButton';
import GoogleIcon from '../../components/auth/GoogleIcon';
import AppleIcon from '../../components/auth/AppleIcon';
import LegalText from '../../components/auth/LegalText';
import { useAuthStore } from '../../store/authStore';
import { colors } from '../../styles/colors';
import { spacing } from '../../styles/spacing';
import { GOOGLE_CLIENT_ID } from '../../constants/api';

WebBrowser.maybeCompleteAuthSession();

export default function SplashScreen() {
  const insets = useSafeAreaInsets();
  const { login, register, loginWithGoogle } = useAuthStore();
  const [mode, setMode] = useState<'none' | 'login' | 'register'>('none');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const onGoogleToken = async (idToken: string) => {
    setLoading(true);
    setError('');
    try {
      await loginWithGoogle(idToken);
      router.replace('/(tabs)');
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      setError(apiError.response?.data?.error || 'Erro ao fazer login com Google');
    } finally {
      setLoading(false);
    }
  };

  const [_, response, googlePromptAsync] = Google.useIdTokenAuthRequest(
    { clientId: GOOGLE_CLIENT_ID },
  );

  useEffect(() => {
    if (response?.type === 'success') {
      const { id_token } = response.params;
      onGoogleToken(id_token);
    } else if (response?.type === 'error') {
      setError(response.params?.error_description || 'Erro na autenticação com Google');
    } else if (response?.type === 'dismiss') {
      setError('');
    }
  }, [response]);

  useEffect(() => {
    function handleDeepLink(url: string | null) {
      if (!url) return;
      if (url.includes('id_token=')) {
        const hash = url.split('#')[1];
        if (!hash) return;
        const params = new URLSearchParams(hash);
        const idToken = params.get('id_token');
        if (idToken) {
          onGoogleToken(idToken);
        }
      }
    }

    Linking.getInitialURL().then(handleDeepLink).catch(() => {});
    const handler = Linking.addEventListener('url', (event) => {
      handleDeepLink(event.url);
    });
    return () => handler.remove();
  }, []);

  const isForm = mode !== 'none';

  async function handleLogin() {
    if (!email || !password) {
      setError('Preencha todos os campos');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await login(email, password);
      router.replace('/(tabs)');
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      setError(apiError.response?.data?.error || 'Erro ao fazer login');
    } finally {
      setLoading(false);
    }
  }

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

  function resetForm() {
    setMode('none');
    setName('');
    setEmail('');
    setPassword('');
    setError('');
  }

  function handleGooglePress() {
    if (!GOOGLE_CLIENT_ID) {
      Alert.alert(
        'Google não configurado',
        'Preencha o GOOGLE_CLIENT_ID em constants/api.ts com o Client ID do tipo "Aplicativo Web".\n\n' +
        'Certifique-se de que no Google Cloud Console tenha:\n' +
        '• Origens JS: http://localhost:8081, http://localhost:8082, https://auth.expo.io\n' +
        '• Redirect URIs: https://auth.expo.io/@klebsonfelix286/socialmap\n' +
        '• Seu email como test user no OAuth consent screen\n\n' +
        'Use Email/Senha enquanto isso.',
        [{ text: 'OK' }]
      );
      return;
    }

    googlePromptAsync();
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

  return (
    <View style={{ flex: 1 }}>
      <AuthBackground>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View
            style={{
              flex: 1,
              paddingTop: insets.top + spacing.md,
              paddingBottom: insets.bottom + spacing.lg,
              paddingHorizontal: spacing.lg,
            }}
          >
            <View style={{ flex: 1, justifyContent: isForm ? 'flex-start' : 'center' }}>
              <Animated.View entering={FadeInUp.duration(800).springify()}>
                <LogoSection />
              </Animated.View>

              {error ? (
                <Text style={{ color: '#EF4444', fontSize: 14, textAlign: 'center', marginBottom: 8 }}>
                  {error}
                </Text>
              ) : null}

              <View style={{ gap: 12 }}>
                {isForm && (
                  <Animated.View entering={FadeInDown.duration(400)} style={{ gap: 12, marginBottom: 4 }}>
                    {mode === 'register' && (
                      <TextInput
                        placeholder="Nome"
                        placeholderTextColor={colors.gray}
                        value={name}
                        onChangeText={setName}
                        style={inputStyle}
                      />
                    )}
                    <TextInput
                      placeholder="Email"
                      placeholderTextColor={colors.gray}
                      value={email}
                      onChangeText={setEmail}
                      autoCapitalize="none"
                      keyboardType="email-address"
                      style={inputStyle}
                    />
                    <TextInput
                      placeholder="Senha"
                      placeholderTextColor={colors.gray}
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry
                      style={inputStyle}
                    />
                  </Animated.View>
                )}

                  <Animated.View entering={FadeInDown.duration(600).delay(300)}>
                    <PrimaryButton
                      title={
                        mode === 'login' ? (loading ? 'Entrando...' : 'Entrar') :
                        mode === 'register' ? (loading ? 'Cadastrando...' : 'Criar conta') :
                        'Entrar'
                      }
                      onPress={
                        mode === 'login' ? handleLogin :
                        mode === 'register' ? handleRegister :
                        () => setMode('login')
                      }
                      loading={isForm && loading}
                    />
                  </Animated.View>

                <Animated.View entering={FadeInDown.duration(600).delay(400)}>
                  <SecondaryButton
                    title={isForm ? 'Voltar' : 'Criar conta'}
                    onPress={isForm ? resetForm : () => setMode('register')}
                  />
                </Animated.View>

                {!isForm && (
                  <>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 8 }}>
                      <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
                    </View>

                    <Animated.View entering={FadeInDown.duration(600).delay(500)}>
                      <SocialButton
                        icon={<GoogleIcon />}
                        title={loading ? 'Entrando...' : 'Continuar com Google'}
                        onPress={handleGooglePress}
                      />
                    </Animated.View>

                    {Platform.OS === 'ios' && (
                      <Animated.View entering={FadeInDown.duration(600).delay(600)}>
                        <SocialButton
                          icon={<AppleIcon />}
                          title="Continuar com Apple"
                          onPress={() => Alert.alert('Em breve', 'Login com Apple estará disponível em breve.')}
                        />
                      </Animated.View>
                    )}
                  </>
                )}
              </View>

              {!isForm && (
                <Animated.View entering={FadeInUp.duration(600).delay(700)}>
                  <LegalText />
                </Animated.View>
              )}
            </View>
          </View>
        </KeyboardAvoidingView>
      </AuthBackground>
    </View>
  );
}

