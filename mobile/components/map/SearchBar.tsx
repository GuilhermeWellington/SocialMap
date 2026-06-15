import React, { memo, useState, useCallback, useRef } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { colors, shadow } from '../../styles/colors';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
};

function SearchIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke={colors.gray} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

function SearchBar({ value, onChangeText, placeholder = 'Onde você quer ir?' }: Props) {
  const [focused, setFocused] = useState(false);
  const borderColor = useSharedValue<string>(colors.border);

  const animatedStyle = useAnimatedStyle(() => ({
    borderColor: borderColor.value,
  }));

  const handleFocus = useCallback(() => {
    setFocused(true);
    borderColor.value = withSpring(colors.orange, { stiffness: 200 });
  }, []);

  const handleBlur = useCallback(() => {
    setFocused(false);
    borderColor.value = withSpring(colors.border, { stiffness: 200 });
  }, []);

  return (
    <Animated.View style={[styles.container, animatedStyle, focused && styles.shadow]}>
      <SearchIcon />
      <TextInput
        placeholder={placeholder}
        placeholderTextColor={colors.gray}
        value={value}
        onChangeText={onChangeText}
        onFocus={handleFocus}
        onBlur={handleBlur}
        style={styles.input}
        accessibilityLabel="Buscar lugares"
        accessibilityHint="Digite o nome de um lugar ou categoria"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15,23,42,0.88)',
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 48,
    borderWidth: 1,
    boxShadow: shadow(4, 8, '#000', 0.3),
    elevation: 6,
  },
  shadow: {
    boxShadow: shadow(4, 12, '#000', 0.5),
  },
  input: {
    flex: 1,
    color: colors.white,
    fontSize: 15,
    marginLeft: 10,
    minHeight: 44,
  },
});

export default memo(SearchBar);
