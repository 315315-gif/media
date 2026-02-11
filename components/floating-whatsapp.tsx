import { Linking, StyleSheet, TouchableOpacity } from 'react-native';
import { IconSymbol } from '@/components/ui/icon-symbol';

export function FloatingWhatsApp() {
  const handlePress = () => {
    Linking.openURL('https://wa.me/254115458461'); // WhatsApp link
  };

  return (
    <TouchableOpacity style={styles.button} onPress={handlePress}>
      <IconSymbol name="paperplane.fill" size={24} color="#fff" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    backgroundColor: '#25D366', // WhatsApp green
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
});
