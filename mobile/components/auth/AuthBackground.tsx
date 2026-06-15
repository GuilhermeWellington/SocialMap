import { View, Image, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../styles/colors';

type Props = {
  children: React.ReactNode;
};

function BokehCircle({ size, top, left, opacity }: { size: number; top: number; left: number; opacity: number }) {
  return (
    <View
      style={{
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.orange,
        opacity,
        top: `${top}%`,
        left: `${left}%`,
        transform: [{ translateX: -size / 2 }, { translateY: -size / 2 }],
      }}
    />
  );
}

export default function AuthBackground({ children }: Props) {
  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/images/bg-city.jpg')}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />

      <LinearGradient
        colors={['rgba(5,8,22,0.7)', 'rgba(5,8,22,0.85)', '#050816']}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
      />

      <BokehCircle size={120} top={15} left={20} opacity={0.03} />
      <BokehCircle size={80} top={35} left={75} opacity={0.04} />
      <BokehCircle size={160} top={55} left={40} opacity={0.02} />
      <BokehCircle size={60} top={70} left={15} opacity={0.03} />
      <BokehCircle size={100} top={25} left={60} opacity={0.025} />

      <LinearGradient
        colors={['transparent', 'rgba(255,106,0,0.03)']}
        style={styles.ambientGlow}
      />
      <LinearGradient
        colors={['transparent', '#050816']}
        style={[styles.bottomFade, { pointerEvents: 'none' }]}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  ambientGlow: {
    position: 'absolute',
    top: '20%',
    left: '10%',
    right: '10%',
    height: '30%',
  },
  bottomFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '40%',
  },
});
