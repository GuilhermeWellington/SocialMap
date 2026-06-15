import { Image } from 'react-native';

export default function AppleIcon() {
  return (
    <Image
      source={require('../../assets/icons/apple.png')}
      style={{ width: 20, height: 20 }}
      resizeMode="contain"
    />
  );
}
