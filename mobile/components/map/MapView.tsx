import React, { memo } from 'react';
import { View, StyleSheet } from 'react-native';
import MapView, { Marker, MapPressEvent } from 'react-native-maps';
import ColoredMarker from './ColoredMarker';
import { colors } from '../../styles/colors';
import { Establishment } from '../../types';

type Props = {
  mapRef: React.RefObject<MapView | null>;
  location: { latitude: number; longitude: number } | null;
  establishments: Establishment[];
  selectedId: string | null;
  onMarkerPress: (id: string) => void;
  onMapPress: () => void;
};

const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#050816' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#94A3B8' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#050816' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1E293B' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#94A3B8' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0F172A' }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#1E293B' }] },
  { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#1E293B' }] },
  { featureType: 'administrative', elementType: 'geometry', stylers: [{ color: '#1E293B' }] },
];

function CustomMapView({
  mapRef,
  location,
  establishments,
  selectedId,
  onMarkerPress,
  onMapPress,
}: Props) {
  return (
    <MapView
      ref={mapRef}
      style={StyleSheet.absoluteFill}
      customMapStyle={darkMapStyle}
      initialRegion={{
        latitude: location?.latitude || -8.0476,
        longitude: location?.longitude || -34.8770,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }}
      showsUserLocation
      showsMyLocationButton={false}
      onPress={onMapPress}
      accessibilityLabel="Mapa"
    >
      {(establishments || []).map((est, index) => (
        <Marker
          key={est.id}
          coordinate={{ latitude: est.latitude, longitude: est.longitude }}
          onPress={() => onMarkerPress(est.id)}
          tracksViewChanges
        >
          <ColoredMarker index={index} active={selectedId === est.id} />
        </Marker>
      ))}
    </MapView>
  );
}

export default memo(CustomMapView);
