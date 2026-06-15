import { TouchableOpacity, Text, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { colors } from '../constants/theme'

type Props = {
  onPress?: () => void
  label?: string
  variant?: 'default' | 'overlay'
}

export default function BackButton({ onPress, label, variant = 'default' }: Props) {
  return (
    <TouchableOpacity
      onPress={onPress || (() => router.back())}
      style={[styles.button, variant === 'overlay' && styles.overlayButton]}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      {variant === 'overlay' ? (
        <View style={styles.circle}>
          <Text style={styles.arrow}>←</Text>
        </View>
      ) : (
        <Text style={styles.arrow}>{label ? `← ${label}` : '←'}</Text>
      )}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'flex-start',
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
  },
  overlayButton: {
    minWidth: 48,
    minHeight: 48,
  },
  circle: {
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 24,
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  arrow: {
    color: colors.primary,
    fontSize: 28,
    fontWeight: '700',
  },
})
