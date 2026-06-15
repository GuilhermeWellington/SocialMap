import { useState, useEffect } from 'react';
import { Platform } from 'react-native';
import * as Location from 'expo-location';

interface LocationState {
  latitude: number;
  longitude: number;
  error?: string;
}

const FALLBACK_LOCATION = { latitude: -8.0476, longitude: -34.8770 };

export function useLocation() {
  const [location, setLocation] = useState<LocationState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status === 'granted') {
          try {
            const loc = await Location.getCurrentPositionAsync({
              accuracy: Location.Accuracy.High,
            });
            setLocation({
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
            });
            setLoading(false);
            return;
          } catch (posError: unknown) {
            if (Platform.OS === 'web') {
              try {
                const last = await Location.getLastKnownPositionAsync();
                if (last) {
                  setLocation({
                    latitude: last.coords.latitude,
                    longitude: last.coords.longitude,
                  });
                  setLoading(false);
                  return;
                }
              } catch {}
            }
            setLocation({ ...FALLBACK_LOCATION, error: 'Não foi possível obter localização' });
            setLoading(false);
            return;
          }
        }

        if (Platform.OS !== 'web') {
          try {
            const last = await Location.getLastKnownPositionAsync();
            if (last) {
              setLocation({
                latitude: last.coords.latitude,
                longitude: last.coords.longitude,
              });
              setLoading(false);
              return;
            }
          } catch {}
        }

        setLocation({ ...FALLBACK_LOCATION, error: 'Permissão negada' });
      } catch {
        setLocation({ ...FALLBACK_LOCATION, error: 'Erro ao acessar localização' });
      }
      setLoading(false);
    })();
  }, []);

  return { location, loading };
}
