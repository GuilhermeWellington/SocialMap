import { View, Text } from 'react-native';
import { colors } from '../../styles/colors';
import { typography } from '../../styles/typography';

export default function LegalText() {
  return (
    <View style={{ alignItems: 'center', marginTop: 24 }}>
      <Text style={[typography.legal, { color: colors.gray, textAlign: 'center' }]}>
        Ao continuar, você concorda com nossos{' '}
        <Text style={{ color: colors.white }}>Termos</Text> e{' '}
        <Text style={{ color: colors.white }}>Privacidade</Text>
      </Text>
    </View>
  );
}
