import React, { memo, useCallback } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { colors, shadow } from '../../styles/colors';
import { spacing } from '../../styles/spacing';
import { Establishment } from '../../types';

type Props = {
  place: Establishment;
  onCenterMap?: (latitude: number, longitude: number) => void;
};

function PlacePreviewCard({ place, onCenterMap }: Props) {
  const handleDetails = useCallback(() => {
    router.push(`/establishment/${place.id}`);
  }, [place.id]);

  const handleCenter = useCallback(() => {
    if (onCenterMap) {
      onCenterMap(place.latitude, place.longitude);
    }
  }, [place.latitude, place.longitude, onCenterMap]);

  return (
    <Animated.View entering={FadeInUp.duration(400).springify()} style={styles.container}>
      <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={handleCenter}>
        <View style={styles.image}>
          {place.photos?.[0]?.url ? (
            <Image source={{ uri: place.photos[0].url }} style={{ width: 56, height: 56, borderRadius: 12 }} />
          ) : (
            <Text style={{ fontSize: 24 }}>🍽️</Text>
          )}
        </View>
        <View style={styles.body}>
          <Text style={styles.name} numberOfLines={1}>
            {place.name}
          </Text>
          <View style={styles.subRow}>
            <Text style={styles.sub}>{place.category?.name || 'Categoria'}</Text>
            {place.distance && (
              <>
                <Text style={styles.dot}>•</Text>
                <Text style={styles.sub}>{place.distance.toFixed(1)} km</Text>
              </>
            )}
          </View>
        </View>
        <View style={styles.rating}>
          <Text style={styles.ratingText}>★ {place.rating || '-'}</Text>
        </View>
        <TouchableOpacity
          style={styles.action}
          onPress={handleDetails}
          accessibilityLabel={`Ver detalhes de ${place.name}`}
          accessibilityRole="button"
        >
          <Text style={{ color: colors.orange, fontSize: 18, fontWeight: '700' }}>›</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 100,
    left: spacing.md,
    right: spacing.md,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15,23,42,0.95)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    boxShadow: shadow(6, 20, '#000', 0.5),
    elevation: 12,
  },
  image: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  body: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.white,
    marginBottom: 3,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sub: {
    fontSize: 12,
    color: colors.gray,
  },
  dot: {
    fontSize: 12,
    color: colors.gray,
    opacity: 0.5,
  },
  rating: {
    backgroundColor: colors.orange,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 8,
  },
  ratingText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  action: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,106,0,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
});

export default memo(PlacePreviewCard);
