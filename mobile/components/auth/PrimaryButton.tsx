import { Text, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { colors, shadow } from '../../styles/colors';
import { typography } from '../../styles/typography';

type Props = {
  title: string;
  onPress: () => void;
  loading?: boolean;
};

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export default function PrimaryButton({ title, onPress, loading }: Props) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  function handlePressIn() {
    scale.value = withSpring(0.96);
  }

  function handlePressOut() {
    scale.value = withSpring(1);
  }

  return (
    <AnimatedTouchable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={loading}
      activeOpacity={1}
      style={[
        styles.button,
        animatedStyle,
        loading && { opacity: 0.7 },
      ]}
    >
      <Text style={[typography.button, { color: colors.white }]}>
        {loading ? 'Entrando...' : title}
      </Text>
    </AnimatedTouchable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.orange,
    borderRadius: 14,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    boxShadow: shadow(4, 12, '#000', 0.3),
    elevation: 8,
  },
});
