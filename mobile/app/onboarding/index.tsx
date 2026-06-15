import { useState } from 'react';
import { View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { storage } from '../../services/storage';
import { colors, shadow } from '../../constants/theme';

const ONBOARDING_KEY = 'socialmap_onboarding_seen';

const { width } = Dimensions.get('window');

const slides = [
  {
    title: 'Descubra lugares incríveis',
    subtitle: 'Encontre bares, restaurantes e eventos perto de você',
    emoji: '🌆',
  },
  {
    title: 'Eventos próximos',
    subtitle: 'Fique por dentro dos melhores eventos da cidade',
    emoji: '🎵',
  },
  {
    title: 'Ganhe pontos',
    subtitle: 'Acumule pontos a cada check-in e avaliação',
    emoji: '⭐',
  },
  {
    title: 'Avalie experiências',
    subtitle: 'Compartilhe sua opinião e ajude outros usuários',
    emoji: '💬',
  },
];

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const [currentSlide, setCurrentSlide] = useState(0);

  async function handleNext() {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      await storage.setItem(ONBOARDING_KEY, 'true');
      router.replace('/(auth)/splash');
    }
  }

  async function handleSkip() {
    await storage.setItem(ONBOARDING_KEY, 'true');
    router.replace('/(auth)/splash');
  }

  const slide = slides[currentSlide];

  return (
    <LinearGradient
      colors={['#050816', '#0F172A', '#050816']}
      style={{ flex: 1, paddingTop: insets.top }}
    >
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 }}>
        <Text style={{ fontSize: 100, marginBottom: 32 }}>{slide.emoji}</Text>
        <Text style={{ fontSize: 28, fontWeight: '700', color: colors.white, textAlign: 'center' }}>
          {slide.title}
        </Text>
        <Text style={{ fontSize: 16, color: colors.gray, textAlign: 'center', marginTop: 12, lineHeight: 24 }}>
          {slide.subtitle}
        </Text>
      </View>

      <View style={{ paddingHorizontal: 32, paddingBottom: insets.bottom + 32 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 32 }}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={{
                width: index === currentSlide ? 24 : 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: index === currentSlide ? colors.primary : colors.border,
              }}
            />
          ))}
        </View>

        <TouchableOpacity
          onPress={handleNext}
          style={{
            backgroundColor: colors.primary, borderRadius: 12, padding: 16, alignItems: 'center',
            boxShadow: shadow(4, 12, colors.primary, 0.4), elevation: 8,
          }}
        >
          <Text style={{ color: colors.white, fontSize: 16, fontWeight: '700' }}>
            {currentSlide < slides.length - 1 ? 'Continuar' : 'Começar'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleSkip}
          style={{ marginTop: 16, alignItems: 'center' }}
        >
          <Text style={{ color: colors.gray, fontSize: 14 }}>Pular</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}
