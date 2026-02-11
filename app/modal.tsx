import { Link, useLocalSearchParams } from 'expo-router';
import { StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Video } from 'expo-av';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function ModalScreen() {
  const { title, subtitle, body, imageUri, mediaType, mediaUri } = useLocalSearchParams<{
    title?: string;
    subtitle?: string;
    body?: string;
    imageUri?: string;
    mediaType?: 'image' | 'video';
    mediaUri?: string;
  }>();

  const effectiveType = mediaType ?? (imageUri ? 'image' : undefined);
  const effectiveUri = mediaUri ?? imageUri;

  return (
    <ThemedView style={styles.container}>
      {effectiveType === 'image' && !!effectiveUri && (
        <Image
          source={{ uri: effectiveUri }}
          style={styles.hero}
          contentFit="cover"
        />
      )}
      {effectiveType === 'video' && !!effectiveUri && (
        <Video
          source={{ uri: effectiveUri }}
          style={styles.hero}
          useNativeControls
          resizeMode="cover"
          shouldPlay={false}
        />
      )}
      <ThemedView style={styles.card}>
        <ThemedView style={styles.modalHeader}>
          <ThemedText type="title" style={styles.title}>
            {title || 'Details'}
          </ThemedText>
        </ThemedView>
        {!!subtitle && <ThemedText style={styles.subtitle}>{subtitle}</ThemedText>}
        {!!body && <ThemedText style={styles.body}>{body}</ThemedText>}
        <Link href="/" dismissTo style={styles.link}>
          <ThemedText type="link" style={styles.closeLink}>Close</ThemedText>
        </Link>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  hero: {
    width: '100%',
    height: 220,
    borderRadius: 18,
    overflow: 'hidden',
  },
  card: {
    backgroundColor: 'rgba(10, 31, 68, 0.95)',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.2)',
    gap: 12,
  },
  modalHeader: {
    backgroundColor: 'transparent',
  },
  title: {
    fontSize: 28,
    lineHeight: 30,
    color: '#FFFFFF',
    fontWeight: '800',
  },
  subtitle: {
    color: '#D4AF37',
    fontWeight: '700',
    fontSize: 16,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  body: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 16,
    lineHeight: 24,
  },
  link: {
    marginTop: 15,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
  },
  closeLink: {
    color: '#D4AF37',
    fontWeight: '700',
  },
});
