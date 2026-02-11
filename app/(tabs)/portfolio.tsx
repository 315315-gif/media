import { Image } from 'expo-image';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

const portfolioItems = [
  {
    id: '1',
    title: 'Event Photography',
    category: 'Events',
    imageUri: 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: '2',
    title: 'Corporate Headshots',
    category: 'Corporate',
    imageUri: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: '3',
    title: 'Product Shoot',
    category: 'Products',
    imageUri: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: '4',
    title: 'Portrait Session',
    category: 'Portraits',
    imageUri: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: '5',
    title: 'Brand Lifestyle',
    category: 'Corporate',
    imageUri: 'https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&w=1200&q=80',
  },
];

export default function TabTwoScreen() {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState<'All' | 'Events' | 'Corporate' | 'Portraits' | 'Products'>('All');

  const categories = useMemo(() => ['All', 'Events', 'Corporate', 'Portraits', 'Products'] as const, []);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'All') return portfolioItems;
    return portfolioItems.filter((i) => i.category === activeCategory);
  }, [activeCategory]);

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#D0D0D0', dark: '#353636' }}>
      <ThemedView style={styles.brandHeader}>
        <ThemedText type="title" style={styles.brandTitle}>Tikvah Media</ThemedText>
      </ThemedView>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Portfolio</ThemedText>
        <ThemedText style={styles.subtitle}>Explore highlights. Tap any item for details.</ThemedText>
      </ThemedView>
      <ThemedView style={styles.filterContainer}>
        {categories.map((c) => {
          const isActive = c === activeCategory;
          return (
            <TouchableOpacity
              key={c}
              style={[styles.filterButton, isActive ? styles.filterButtonActive : undefined]}
              onPress={() => setActiveCategory(c)}>
              <ThemedText style={isActive ? styles.filterTextActive : undefined}>{c}</ThemedText>
            </TouchableOpacity>
          );
        })}
      </ThemedView>
      <ThemedView style={styles.grid}>
        {filteredItems.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.itemContainer}
            onPress={() =>
              router.push({
                pathname: '/modal',
                params: {
                  title: item.title,
                  subtitle: item.category,
                  body: 'Sample gallery item. Replace with your real project description and deliverables.',
                  imageUri: item.imageUri,
                },
              })
            }>
            <Image source={{ uri: item.imageUri }} style={styles.image} contentFit="cover" />
            <ThemedView style={styles.itemMeta}>
              <ThemedText type="subtitle" style={styles.itemTitle}>
                {item.title}
              </ThemedText>
              <ThemedText style={styles.itemCategory}>{item.category}</ThemedText>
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
  filterContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  filterButton: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    margin: 5,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
  },
  filterButtonActive: {
    backgroundColor: '#D4AF37',
    borderColor: 'rgba(0,0,0,0.08)',
  },
  filterTextActive: {
    color: '#0A1F44',
    fontWeight: '800',
  },
  grid: {
    paddingHorizontal: 10,
    paddingBottom: 24,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  itemContainer: {
    width: '48%',
    marginBottom: 12,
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
  itemMeta: {
    padding: 10,
    gap: 4,
    backgroundColor: 'transparent',
  },
  itemTitle: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  itemCategory: {
    color: '#D4AF37',
    fontWeight: '600',
    fontSize: 12,
  },
});
