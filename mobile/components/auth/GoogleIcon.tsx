import { Image } from 'react-native';

export default function GoogleIcon() {
  return (
    <Image
      source={require('../../assets/icons/google.png')}
      style={{ width: 20, height: 20 }}
      resizeMode="contain"
    />
  );
}
