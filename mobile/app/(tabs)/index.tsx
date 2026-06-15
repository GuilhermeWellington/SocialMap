import React from 'react';
import { View, TouchableOpacity, StyleSheet, ActivityIndicator, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Circle } from 'react-native-svg';
import CustomMapView from '../../components/map/MapView';
import SearchBar from '../../components/map/SearchBar';
import CategoryTabs from '../../components/map/CategoryTabs';
import PlacePreviewCard from '../../components/map/PlacePreviewCard';
import ChatBot from '../../components/chat/ChatBot';
import { useMap } from '../../hooks/useMap';
import { colors, shadow } from '../../styles/colors';
import { spacing } from '../../styles/spacing';

function GpsIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={3} stroke={colors.orange} strokeWidth={1.5} />
      <Path d="M12 2v4m0 12v4m10-10h-4M6 12H2" stroke={colors.orange} strokeWidth={1.5} strokeLinecap="round" />
    </Svg>
  );
}

function PlusIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M12 5v14m-7-7h14" stroke={colors.gray} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function MinusIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M5 12h14" stroke={colors.gray} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function FloatingButton({ icon, onPress, accessibilityLabel }: { icon: React.ReactNode; onPress: () => void; accessibilityLabel: string }) {
  return (
    <TouchableOpacity
      style={styles.floatingButton}
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
    >
      {icon}
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const {
    mapRef,
    location,
    establishments,
    isLoading,
    error,
    query,
    activeCategory,
    selectedPlace,
    setQuery,
    setCategory,
    selectPlace,
    handleMapPress,
    getCurrentLocation,
    zoomIn,
    zoomOut,
  } = useMap();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, pointerEvents: 'box-none' }}>
      <CustomMapView
        mapRef={mapRef}
        location={location}
        establishments={establishments || []}
        selectedId={selectedPlace?.id || null}
        onMarkerPress={selectPlace}
        onMapPress={handleMapPress}
      />

      <LinearGradient
        colors={['rgba(5,8,22,0.92)', 'transparent']}
        style={[
          styles.topOverlay,
          { paddingTop: insets.top + spacing.sm, pointerEvents: 'box-none' },
        ]}
      >
        <SearchBar value={query} onChangeText={setQuery} />
        <CategoryTabs active={activeCategory} onSelect={setCategory} />
      </LinearGradient>

      <View
        style={[
          styles.floatingButtons,
          { top: insets.top + 140, right: spacing.md },
        ]}
      >
        <FloatingButton icon={<GpsIcon />} onPress={getCurrentLocation} accessibilityLabel="Minha localização" />
        <View style={styles.divider} />
        <FloatingButton icon={<PlusIcon />} onPress={zoomIn} accessibilityLabel="Aumentar zoom" />
        <View style={styles.divider} />
        <FloatingButton icon={<MinusIcon />} onPress={zoomOut} accessibilityLabel="Diminuir zoom" />
      </View>

      {selectedPlace && (
        <PlacePreviewCard
          place={selectedPlace}
          onCenterMap={(lat, lng) =>
            mapRef.current?.animateToRegion({
              latitude: lat,
              longitude: lng,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            }, 400)
          }
        />
      )}

      <ChatBot />

      {isLoading && (
        <View style={{ position: 'absolute', top: insets.top + 80, left: 0, right: 0, alignItems: 'center' }}>
          <View style={{ backgroundColor: 'rgba(15,23,42,0.9)', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <ActivityIndicator size="small" color={colors.orange} />
            <Text style={{ color: colors.gray, fontSize: 13 }}>Carregando lugares...</Text>
          </View>
        </View>
      )}
      {error && (
        <View style={{ position: 'absolute', top: insets.top + 80, left: 0, right: 0, alignItems: 'center' }}>
          <View style={{ backgroundColor: 'rgba(239,68,68,0.15)', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, borderWidth: 1, borderColor: 'rgba(239,68,68,0.3)' }}>
            <Text style={{ color: '#EF4444', fontSize: 13 }}>Erro ao carregar lugares</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.md,
    paddingBottom: 60,
  },
  floatingButtons: {
    position: 'absolute',
    backgroundColor: 'rgba(15,23,42,0.9)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    boxShadow: shadow(4, 12, '#000', 0.4),
    elevation: 8,
    zIndex: 10,
  },
  floatingButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: 8,
  },
});
