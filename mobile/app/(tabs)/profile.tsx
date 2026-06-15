import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, } from 'react-native-reanimated';
import { useAuthStore } from '../../store/authStore';
import { useCategories } from '../../hooks/useCategories';
import api from '../../services/api';
import { endpoints } from '../../constants/api';
import { colors } from '../../styles/colors';
import { spacing } from '../../styles/spacing';
import { Ionicons } from '@expo/vector-icons';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

function StatItem({ value, label }: { value: number | string; label: string }) {
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <Text style={styles.statNumber}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function InterestChip({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function MenuItem({
  icon,
  label,
  onPress,
}: 
{
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View>
      <AnimatedTouchable onPress={onPress} onPressIn={() => { scale.value = withSpring(0.98); }} onPressOut={() => { scale.value = withSpring(1); }} activeOpacity={1} style={[styles.menuItem, animatedStyle]}>
        <View style={styles.menuIcon}>{icon}</View>
        <Text style={styles.menuLabel}>{label}</Text>
        <Text style={styles.menuArrow}>›</Text>
      </AnimatedTouchable>
    </Animated.View>
  );
}

function ClockIcon() {
  return (
    <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.gray, justifyContent: 'center', alignItems: 'center' }}>
      <View style={{ width: 2, height: 7, backgroundColor: colors.gray, position: 'absolute', bottom: 5, right: 7, transform: [{ rotate: '-45deg' }] }} />
      <View style={{ width: 1, height: 5, backgroundColor: colors.gray, position: 'absolute', top: 3, right: 8 }} />
      <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: colors.gray, position: 'absolute', bottom: 3, right: 4 }} />
    </View>
  );
}

function StarIcon() {
  return (
    <View style={{ width: 22, height: 22, justifyContent: 'center', alignItems: 'center' }}>
      <View style={{ width: 0, height: 0, borderLeftWidth: 4, borderRightWidth: 4, borderBottomWidth: 9, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: colors.gray, marginBottom: -2 }} />
      <View style={{ width: 0, height: 0, borderLeftWidth: 7, borderRightWidth: 7, borderTopWidth: 6, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: colors.gray }} />
    </View>
  );
}

function SettingsIcon() {
  return (
    <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.gray, justifyContent: 'center', alignItems: 'center' }}>
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gray }} />
    </View>
  );
}

function BellIcon() {
  return (
    <View style={{ width: 22, height: 22, justifyContent: 'center', alignItems: 'center' }}>
      <View style={{ width: 16, height: 18, borderRadius: 8, borderWidth: 2, borderColor: colors.gray, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }} />
      <View style={{ width: 8, height: 3, backgroundColor: colors.gray, borderRadius: 1, marginTop: -1 }} />
    </View>
  );
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuthStore();
  const username = user?.email ? `@${user.email.split('@')[0]}` : '@usuario';
  const [interests, setInterests] = useState<string[]>([]);
  const [savingInterest, setSavingInterest] = useState(false);

  useEffect(() => {
    const saved = user?.settings?.interests || ''; setInterests(saved ? saved.split(',').filter(Boolean) : []);
  }, [user?.settings?.interests]);

  async function toggleInterest(label: string) {
    const next = interests.includes(label) ? interests.filter((i) => i !== label) : [...interests, label];
    setInterests(next);
    setSavingInterest(true);
    try {
      await api.put(endpoints.users.settings, { interests: next.join(',') });
    } 
    catch {
    } 
    finally {
      setSavingInterest(false);
    }
  }

  const { data: interestCategories } = useCategories();

  return (
    <View style={{ flex: 1, backgroundColor: colors.card }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.lg + 80, paddingHorizontal: spacing.md,
}}
        showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View style={styles.avatarWrapper}>
            <View style={styles.avatar}>
              {user?.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.avatarImage} />
              ) : (
                <Text style={{ fontSize: 32 }}>👤</Text>
              )}
            </View>
          </View>
          <View style={styles.headerText}>
            <Text style={styles.name}>{user?.name || 'Usuário'}</Text>
            <Text style={styles.username}>{username}</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <StatItem value={user?._count?.checkins ?? 0} label="Check-ins" />
          <StatItem value={user?._count?.favorites ?? 0} label="Favoritos" />
          <StatItem value={user?._count?.reviews ?? 0} label="Avaliações" />
        </View>

        <View style={styles.divider} />

        <View style={styles.interestsSection}>
          <Text style={styles.sectionTitle}>Interesses</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>{(interestCategories || []).map(cat => (
              <InterestChip key={cat.id} label={cat.name} active={interests.includes(cat.name)} onPress={() => toggleInterest(cat.name)}/>
            ))}
          </ScrollView>
        </View>

        <View style={styles.divider} />

        <TouchableOpacity
          style={[styles.businessButton, { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }]} onPress={() => router.push('/business/registre')}>
          <Ionicons name="business-outline" size={20} color="#FFF" />
          <Text style={styles.businessButtonText}>Anunciar Meu Estabelecimento</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.businessButton, { marginTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }]} onPress={() => router.push('/business/dashboard')}>
          <Ionicons name="stats-chart-outline" size={20} color="#FFF" />
          <Text style={styles.businessButtonText}>Acessar Meu Painel</Text>
        </TouchableOpacity>
        <View style={styles.divider} />

        <View>
          <MenuItem icon={<BellIcon />} label="Notificações" onPress={() => router.push('/notifications')}/>
          <View style={styles.menuSeparator} />
          <MenuItem icon={<SettingsIcon />} label="Editar Perfil" onPress={() => router.push('/profile/edit')}/>
          <View style={styles.menuSeparator} />

          <MenuItem icon={<ClockIcon />} label="Histórico" onPress={() => router.push('/profile/history')}/>
          <View style={styles.menuSeparator} />
          <MenuItem icon={<StarIcon />} label="Avaliações" onPress={() => router.push('/profile/reviews')}/>
          <View style={styles.menuSeparator} />
          <MenuItem icon={<SettingsIcon />} label="Configurações" onPress={() => router.push('/settings')}/>
        </View>

        <View>
          <TouchableOpacity onPress={async () => { await logout(); router.replace('/(auth)/splash'); }} style={styles.logoutButton}>
            <Text style={styles.logoutText}>Sair da conta</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  avatarWrapper: {
    position: 'relative',
    marginRight: spacing.md,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.orange,
  },
  avatarImage: {
    width: 86,
    height: 86,
    borderRadius: 43,
  },
  headerText: {
    flex: 1,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.white,
    marginBottom: 4,
  },
  username: {
    fontSize: 15,
    color: colors.gray,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.white,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    color: colors.gray,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  interestsSection: {
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.white,
    marginBottom: spacing.xs,
  },
  chip: {
    backgroundColor: colors.background,
    borderRadius: 999,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipText: {
    fontSize: 14,
    color: colors.gray,
    fontWeight: '500',
    marginBottom: -1,
  },
  chipActive: {
    backgroundColor: colors.orange,
    borderColor: colors.orange,
  },
  chipTextActive: {
    color: colors.white,
    fontWeight: '600',
  },
  businessButton: {
    backgroundColor: colors.orange,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.xs,
  },
  businessButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 4,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(148,163,184,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  menuLabel: {
    flex: 1,
    fontSize: 16,
    color: colors.white,
    fontWeight: '500',
  },
  menuArrow: {
    fontSize: 22,
    color: colors.gray,
    opacity: 0.5,
  },
  menuSeparator: {
    height: 1,
    backgroundColor: colors.border,
    opacity: 0.5,
  },
  logoutButton: {
    marginTop: spacing.lg,
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: 'rgba(239,68,68,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.2)',
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '700',
  },
});