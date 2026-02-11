import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';

export default function BlogScreen() {
  const router = useRouter();

  const articles = [
    {
      id: 'tips-beginners',
      title: 'Photography Tips for Beginners',
      excerpt: 'Essential tips to get started with photography in Kenya.',
      imageUri: 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?auto=format&fit=crop&w=1400&q=80',
      body:
        'Start with natural light, learn composition, and focus on consistency. Practice with one lens, shoot daily, and review your work to identify patterns. For events, plan your shot list and always capture emotion.',
    },
    {
      id: 'content-creation',
      title: 'Content Creation Tips',
      excerpt: 'Learn how to create engaging content for your audience.',
      imageUri: 'https://images.unsplash.com/photo-1526498460520-4c246339dccb?auto=format&fit=crop&w=1400&q=80',
      body:
        'Build a simple content system: define pillars, batch-create weekly, and repurpose across platforms. Prioritize storytelling, strong hooks, and consistent visual style. Track performance and iterate.',
    },
    {
      id: 'branding-through-photo',
      title: 'Branding Through Photography',
      excerpt: 'How photography can elevate your brand identity.',
      imageUri: 'https://images.unsplash.com/photo-1526481280695-3c687fd5432c?auto=format&fit=crop&w=1400&q=80',
      body:
        "Your images are your brand's first impression. Align color, lighting, and composition with your brand values. Use consistent backgrounds, strong product angles, and lifestyle scenes that match your audience.",
    },
    {
      id: 'small-business',
      title: 'Best Photography Tips for Small Businesses in Kenya',
      excerpt: 'Affordable photography strategies for Kenyan small businesses.',
      imageUri: 'https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1400&q=80',
      body:
        'Use window light, keep a clean set, and shoot in a consistent location. Create a mini brand kit: a few props, one background, and a simple editing preset. Focus on clarity, not complexity.',
    },
  ];

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}>
      <ThemedView style={styles.brandHeader}>
        <ThemedText type="title" style={styles.brandTitle}>Tikvah Media</ThemedText>
      </ThemedView>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Blog</ThemedText>
        <ThemedText style={styles.subtitle}>Tap an article to read the quick details.</ThemedText>
      </ThemedView>
      <ThemedView style={styles.list}>
        {articles.map((a) => (
          <TouchableOpacity
            key={a.id}
            style={styles.card}
            onPress={() =>
              router.push({
                pathname: '/modal',
                params: {
                  title: a.title,
                  subtitle: 'Blog',
                  body: a.body,
                  imageUri: a.imageUri,
                },
              })
            }>
            <Image source={{ uri: a.imageUri }} style={styles.image} contentFit="cover" />
            <ThemedView style={styles.meta}>
              <ThemedText type="subtitle" style={styles.cardTitle}>
                {a.title}
              </ThemedText>
              <ThemedText style={styles.excerpt}>{a.excerpt}</ThemedText>
            </ThemedView>
          </TouchableOpacity>
        ))}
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
  titleContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  subtitle: {
    marginTop: 8,
    opacity: 0.8,
    textAlign: 'center',
  },
  list: {
    gap: 12,
  },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'rgba(10, 31, 68, 0.95)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.2)',
  },
  image: {
    width: '100%',
    height: 160,
  },
  meta: {
    padding: 12,
    gap: 6,
    backgroundColor: 'transparent',
  },
  cardTitle: {
    fontSize: 18,
    color: '#FFFFFF',
  },
  excerpt: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
});
