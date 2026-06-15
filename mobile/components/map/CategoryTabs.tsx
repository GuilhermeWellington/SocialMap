import React, { memo, useCallback, useRef } from 'react';
import { Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { useCategories } from '../../hooks/useCategories';
import { colors, shadow } from '../../styles/colors';

type Props = {
  active: string;
  onSelect: (id: string) => void;
};

function CategoryChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.94); }}
        onPressOut={() => { scale.value = withSpring(1); }}
        activeOpacity={1}
        style={[styles.chip, active && styles.chipActive]}
        accessibilityLabel={label}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
      >
        <Text style={[styles.chipText, active && styles.chipTextActive]}>
          {label}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

function CategoryTabs({ active, onSelect }: Props) {
  const { data: categories } = useCategories();

  const items = [
    { id: 'all', name: 'Todos' },
    ...(categories || []).map(c => ({ id: c.id, name: c.name })),
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {items.map((cat) => (
        <CategoryChip
          key={cat.id}
          label={cat.name}
          active={active === cat.id}
          onPress={() => onSelect(cat.id)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
    marginTop: 12,
  },
  chip: {
    backgroundColor: colors.background,
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.orange,
    borderColor: colors.orange,
    boxShadow: shadow(0, 8, colors.orange, 0.4),
    elevation: 4,
  },
  chipText: {
    fontSize: 13,
    color: colors.gray,
    fontWeight: '500',
  },
  chipTextActive: {
    color: colors.white,
    fontWeight: '700',
  },
});

export default memo(CategoryTabs);
