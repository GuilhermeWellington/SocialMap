import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../constants/theme';

interface PlaceholderImageProps {
  size?: number;
  emoji?: string;
  name?: string;
}

export default function PlaceholderImage({ size = 80, emoji = '🍽️', name }: PlaceholderImageProps) {
  const initials = name
    ? name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
    : null;

  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 4 }]}>
      <View style={[styles.gradient, { borderRadius: size / 4 }]}>
        <View style={[styles.overlay, { borderRadius: size / 4 }]} />
        <Text style={[styles.emoji, { fontSize: size * 0.4 }]}>{initials || emoji}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  gradient: {
    flex: 1,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(148,163,184,0.05)',
  },
  emoji: {
    color: colors.gray,
    opacity: 0.6,
    fontWeight: '700',
  },
});
