import { View, Text, Image } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { colors } from '../../styles/colors';
import { typography } from '../../styles/typography';

type Props = {
  onReady?: () => void;
};

export default function LogoSection({ onReady }: Props) {
  const scale = useSharedValue(0.8);

  useEffect(() => {
    scale.value = withTiming(1, { duration: 800 });

    if (onReady) {
      const timer = setTimeout(onReady, 2500);
      return () => clearTimeout(timer);
    }
  }, []);

  const scaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <View style={{ alignItems: 'center', marginBottom: 28 }}>
      <Animated.View style={[{ alignItems: 'center', marginBottom: 16 }, scaleStyle]}>
        <Image
          source={require('../../assets/images/logo.png')}
          style={{ width: 380, height: 250 }}
          resizeMode="contain"
        />
      </Animated.View>

      <Text
        style={[
          typography.subtitle,
          { color: colors.gray, marginTop: 6 },
        ]}
      >
        Descubra experiências perto de você.
      </Text>
    </View>
  );
}
