import { Image } from 'expo-image';
import { Linking, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function HomeScreen() {
  const router = useRouter();

  const onBookSession = async () => {
    await Linking.openURL(
      'https://wa.me/254115458461?text=' +
        encodeURIComponent('Hi Tikvah Media, I would like to book a photography/video session.')
    );
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}
      headerImage={
        <Image
          source={{ uri: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80' }}
          style={styles.heroImage}
        />
      }>
      <ThemedView style={styles.brandHeader}>
        <ThemedText type="title" style={styles.brandTitle}>Tikvah Media</ThemedText>
      </ThemedView>
      <ThemedView style={styles.heroContainer}>
        <ThemedView style={styles.heroCard}>
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1400&q=80',
            }}
            style={styles.heroPhoto}
            contentFit="cover"
          />
          <ThemedView style={styles.heroOverlay}>
            <ThemedText type="title" style={styles.tagline}>
              Capturing Moments.
            </ThemedText>
            <ThemedText type="subtitle" style={styles.subtagline}>
              Creating Impact.
            </ThemedText>
            <ThemedText style={styles.intro}>
              Tikvah Media is a professional media company in Kenya specializing in photography, media production, digital content creation, and brand storytelling.
            </ThemedText>

            <ThemedView style={styles.ctaContainer}>
              <TouchableOpacity style={[styles.button, styles.primaryButton]} onPress={onBookSession}>
                <ThemedText style={[styles.buttonText, styles.primaryButtonText]}>Book a Session</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.secondaryButton]}
                onPress={() => router.push('/portfolio')}>
                <ThemedText style={[styles.buttonText, styles.secondaryButtonText]}>View Portfolio</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.secondaryButton]}
                onPress={() => router.push('/contact')}>
                <ThemedText style={[styles.buttonText, styles.secondaryButtonText]}>Contact Us</ThemedText>
              </TouchableOpacity>
            </ThemedView>
          </ThemedView>
        </ThemedView>
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  brandHeader: {
    paddingHorizontal: 20,
    paddingTop: 10,
    backgroundColor: 'transparent',
  },
  brandTitle: {
    fontSize: 18,
    color: '#D4AF37',
    textTransform: 'uppercase',
    letterSpacing: 2,
    fontWeight: '900',
  },
  heroContainer: {
    paddingTop: 8,
  },
  heroCard: {
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#0A1F44',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.2)',
  },
  heroPhoto: {
    height: 420,
    width: '100%',
  },
  heroOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 18,
    gap: 10,
    backgroundColor: 'rgba(10,31,68,0.72)',
  },
  tagline: {
    fontSize: 28,
    lineHeight: 30,
    fontWeight: '800',
  },
  subtagline: {
    fontSize: 20,
    fontWeight: '700',
    color: '#D4AF37',
  },
  intro: {
    fontSize: 15,
    lineHeight: 22,
    opacity: 0.95,
  },
  ctaContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    minWidth: 120,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#D4AF37',
  },
  secondaryButton: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  buttonText: {
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  primaryButtonText: {
    color: '#0A1F44',
  },
  secondaryButtonText: {
    color: '#fff',
  },
  heroImage: {
    height: 300,
    width: '100%',
    bottom: 0,
    position: 'absolute',
  },
});
