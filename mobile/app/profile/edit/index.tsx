import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMutation } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import api from '../../../services/api';
import { endpoints } from '../../../constants/api';
import { useAuthStore } from '../../../store/authStore';
import { useToast } from '../../../components/Toast';
import { colors } from '../../../constants/theme';
import BackButton from '../../../components/BackButton';
import type { User } from '../../../types';

export default function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, updateUser } = useAuthStore();
  const toast = useToast();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const mutation = useMutation({
    mutationFn: (data: Partial<User>) => api.put(endpoints.users.profile, data),
    onSuccess: () => {
      updateUser({ name, phone } as Partial<User>);
      router.back();
    },
  });

  async function handlePickPhoto() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permissão necessária', 'Precisamos de acesso à sua galeria para alterar a foto.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'images',
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled) return;
    const uri = result.assets[0].uri;
    setUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append('file', { uri, type: 'image/jpeg', name: 'avatar.jpg' } as unknown as Blob);
      const res = await api.post(endpoints.users.avatar, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateUser({ avatar: res.data.url } as Partial<User>);
      toast.show('Foto alterada com sucesso!', 'success');
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { error?: string } } };
      toast.show(apiError?.response?.data?.error || 'Erro ao enviar foto.', 'error');
    } finally {
      setUploadingPhoto(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={{ paddingTop: insets.top, paddingHorizontal: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12 }}>
          <BackButton />
          <Text style={{ fontSize: 22, fontWeight: '700', color: colors.white }}>Editar Perfil</Text>
        </View>

        <View style={{ alignItems: 'center', marginVertical: 24 }}>
          <View style={{
            width: 96, height: 96, borderRadius: 48, backgroundColor: colors.card,
            justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: colors.primary,
          }}>
            <Text style={{ fontSize: 40 }}>👤</Text>
          </View>
          <TouchableOpacity onPress={handlePickPhoto} disabled={uploadingPhoto} style={{ marginTop: 12, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.05)' }}>
            <Text style={{ color: colors.primary, fontSize: 15, fontWeight: '600' }}>
              {uploadingPhoto ? 'Enviando...' : 'Alterar foto'}
            </Text>
          </TouchableOpacity>
        </View>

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
            placeholder="Telefone"
            placeholderTextColor={colors.gray}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            style={{
              backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 16,
              color: colors.white, fontSize: 16, marginBottom: 24, borderWidth: 1, borderColor: colors.border,
            }}
          />

          <TouchableOpacity
            onPress={() => mutation.mutate({ name, phone })}
            disabled={mutation.isPending}
            style={{
              backgroundColor: colors.primary, borderRadius: 12, padding: 16, alignItems: 'center',
              shadowColor: colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8,
            }}
          >
            <Text style={{ color: colors.white, fontSize: 16, fontWeight: '700' }}>
              {mutation.isPending ? 'Salvando...' : 'Salvar'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
