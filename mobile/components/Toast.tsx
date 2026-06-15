import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, shadow } from '../constants/theme';

type ToastType = 'success' | 'error' | 'info';

type ToastItem = {
  id: number;
  message: string;
  type: ToastType;
};

type ToastContextType = {
  show: (message: string, type?: ToastType) => void;
};

const ToastContext = createContext<ToastContextType>({ show: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const show = useCallback((message: string, type: ToastType = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  const bgColor = {
    success: '#065F46',
    error: '#991B1B',
    info: colors.card,
  };

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <View
        style={[styles.container, { top: insets.top + 8, pointerEvents: 'box-none' }]}
      >
        {toasts.map(toast => (
          <View
            key={toast.id}
            style={[styles.toast, { backgroundColor: bgColor[toast.type] }]}
          >
            <Text style={styles.text}>{toast.message}</Text>
          </View>
        ))}
      </View>
    </ToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 9999,
    gap: 8,
  },
  toast: {
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    boxShadow: shadow(4, 8, '#000', 0.3),
    elevation: 6,
  },
  text: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});
