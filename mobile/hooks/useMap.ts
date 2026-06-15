import { useRef, useState, useCallback, useMemo } from 'react';
import { useLocation } from './useLocation';
import { useNearbyEstablishments } from './useEstablishments';
import MapView from 'react-native-maps';

const FALLBACK_COORDS = { latitude: -8.0476, longitude: -34.8770 };

export function useMap() {
  const mapRef = useRef<MapView>(null);
  const { location } = useLocation();
  const coords = location || FALLBACK_COORDS;
  const { data: establishments, isLoading, error } = useNearbyEstablishments(
    coords.latitude,
    coords.longitude,
  );
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const lastMarkerPress = useRef(0);

  const filteredEstablishments = useMemo(() => {
    if (!establishments) return [];
    let result = establishments;
    if (activeCategory !== 'all') {
      result = result.filter(e => e.categoryId === activeCategory);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter(e =>
        e.name.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.category?.name.toLowerCase().includes(q)
      );
    }
    return result;
  }, [establishments, activeCategory, query]);

  const selectedPlace = useMemo(
    () => (selectedId ? filteredEstablishments.find((e) => e.id === selectedId) : null),
    [selectedId, filteredEstablishments],
  );

  const getCurrentLocation = useCallback(() => {
    if (location) {
      mapRef.current?.animateToRegion?.({
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }, 500);
    }
  }, [location]);

  const selectPlace = useCallback((id: string | null) => {
    lastMarkerPress.current = Date.now();
    setSelectedId(id);
    if (id && establishments) {
      const place = establishments.find(e => e.id === id);
      if (place && mapRef.current) {
        mapRef.current.animateToRegion({
          latitude: place.latitude,
          longitude: place.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }, 400);
      }
    }
  }, [establishments]);

  const handleMapPress = useCallback(() => {
    if (Date.now() - lastMarkerPress.current > 300) {
      setSelectedId(null);
    }
  }, []);

  const fitMapToEstablishments = useCallback((list: { latitude: number; longitude: number }[]) => {
    if (list.length === 0) return;
    if (mapRef.current?.fitToCoordinates) {
      mapRef.current.fitToCoordinates(list, {
        edgePadding: { top: 200, right: 80, bottom: 250, left: 80 },
        animated: true,
      });
    }
  }, []);

  const setCategory = useCallback((id: string) => {
    setActiveCategory(id);
    setSelectedId(null);
    const all = establishments || [];
    const filtered = id === 'all' ? all : all.filter(e => e.categoryId === id);
    if (filtered.length > 0) {
      setTimeout(() => {
        fitMapToEstablishments(filtered);
      }, 150);
    }
  }, [establishments, fitMapToEstablishments]);

  const searchPlaces = useCallback((text: string) => {
    setQuery(text);
  }, []);

  const zoomIn = useCallback(() => {
    mapRef.current?.animateCamera?.({ zoom: 16 }, { duration: 300 });
  }, []);

  const zoomOut = useCallback(() => {
    mapRef.current?.animateCamera?.({ zoom: 12 }, { duration: 300 });
  }, []);

  return {
    mapRef,
    location,
    establishments: filteredEstablishments,
    isLoading,
    error,
    query,
    activeCategory,
    selectedId,
    selectedPlace,
    setQuery: searchPlaces,
    setCategory,
    selectPlace,
    handleMapPress,
    getCurrentLocation,
    zoomIn,
    zoomOut,
  };
}
