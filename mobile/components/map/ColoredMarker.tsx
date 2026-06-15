import React, { memo } from 'react';
import { View } from 'react-native';
import { colors, shadow } from '../../styles/colors';

const markerColors = ['#3B82F6', '#22C55E', '#A855F7', '#FF6A00'];

type Props = {
  color?: string;
  active?: boolean;
  index?: number;
};

function ColoredMarker({ color, active, index = 0 }: Props) {
  const markerColor = color || markerColors[index % markerColors.length];
  const size = active ? 34 : 24;

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: markerColor,
          boxShadow: shadow(0, active ? 14 : 6, markerColor, active ? 0.9 : 0.6),
          elevation: active ? 8 : 4,
          justifyContent: 'center',
          alignItems: 'center',
          borderWidth: 2.5,
          borderColor: colors.white,
        }}
      >
        <View
          style={{
            width: size * 0.4,
            height: size * 0.4,
            borderRadius: (size * 0.4) / 2,
            backgroundColor: colors.white,
            opacity: active ? 0.8 : 0.5,
          }}
        />
      </View>
    </View>
  );
}

export default memo(ColoredMarker);
