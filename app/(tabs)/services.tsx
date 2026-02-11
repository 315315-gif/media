import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';

type UploadRow = {
  id: string;
  category: string;
  title: string;
  description: string | null;
  media_url: string;
  media_type: 'image' | 'video';
  created_at: string;
};

export default function ServicesScreen() {
  const router = useRouter();
  const [uploads, setUploads] = useState<UploadRow[]>([]);

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase
        .from('uploads')
        .select('id, category, title, description, media_url, media_type, created_at')
        .order('created_at', { ascending: false });

      if (!error && data) setUploads(data as UploadRow[]);
    };

    void load();

    const channel = supabase
      .channel('uploads-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'uploads' },
        () => load()
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  const uploadsByCategory = useMemo(() => {
    const map = new Map<string, UploadRow[]>();
    for (const u of uploads) {
      const arr = map.get(u.category) ?? [];
      arr.push(u);
      map.set(u.category, arr);
    }
    return map;
  }, [uploads]);

  const services = [
    {
      id: 'event-photography',
      title: 'Event Photography Kenya',
      description: 'Capture unforgettable moments at your events with professional photography services.',
      icon: 'camera.fill' as const,
      category: 'Events',
    },
    {
      id: 'corporate-photography',
      title: 'Corporate Photography Services',
      description: 'Enhance your brand with high-quality corporate photography tailored for businesses.',
      icon: 'sparkles' as const,
      category: 'Corporate',
    },
    {
      id: 'product-photography',
      title: 'Product Photography Kenya',
      description: 'Showcase your products beautifully with expert product photography.',
      icon: 'photo.fill' as const,
      category: 'Products',
    },
    {
      id: 'commercial-photography',
      title: 'Commercial Photography Services',
      description: 'Professional commercial photography for advertising and marketing needs.',
      icon: 'briefcase.fill' as const,
      category: 'Corporate',
    },
    {
      id: 'media-production',
      title: 'Media Production Services',
      description: 'Full media production including video, editing, and content creation.',
      icon: 'video.fill' as const,
      category: 'Media Production',
    },
    {
      id: 'digital-content',
      title: 'Digital Content Creation',
      description: 'Create engaging digital content for social media and online platforms.',
      icon: 'link' as const,
      category: 'Digital Content',
    },
    {
      id: 'brand-storytelling',
      title: 'Brand Storytelling & Visual Storytelling',
      description: "Tell your brand's story through compelling visual narratives.",
      icon: 'doc.text.fill' as const,
      category: 'Brand Storytelling',
    },
  ];

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}>
      <ThemedView style={styles.brandHeader}>
        <ThemedText type="title" style={styles.brandTitle}>Tikvah Media</ThemedText>
      </ThemedView>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Our Services</ThemedText>
        <ThemedText style={styles.subtitle}>Tap any service to see what you get.</ThemedText>
      </ThemedView>
      <ThemedView style={styles.grid}>
        {services.map((s) => (
          (() => {
            const items = uploadsByCategory.get(s.category) ?? [];
            const latestUpload = items[0];
            const uploadsSummary =
              items.length > 0
                ? `\n\nLatest uploads for ${s.category}:\n` +
                  items
                    .slice(0, 5)
                    .map((u, idx) => `${idx + 1}. ${u.title} (${u.media_type})`)
                    .join('\n')
                : '';

            return (
          <TouchableOpacity
            key={s.id}
            style={styles.card}
            onPress={() =>
              router.push({
                pathname: '/modal',
                params: {
                  title: s.title,
                  subtitle: 'Service',
                  body: s.description + uploadsSummary,
                  mediaType: latestUpload?.media_type,
                  mediaUri: latestUpload?.media_url,
                },
              })
            }>
            <ThemedView style={styles.cardHeader}>
              <ThemedView style={styles.iconWrap}>
                <IconSymbol name={s.icon} size={22} color="#0A1F44" />
              </ThemedView>
              <ThemedText type="subtitle" style={styles.cardTitle}>
                {s.title}
              </ThemedText>
            </ThemedView>
            <ThemedText style={styles.cardBody}>{s.description}</ThemedText>
            {items.length > 0 && (
              <ThemedText style={styles.uploadsHint}>{items.length} upload(s) available</ThemedText>
            )}
          </TouchableOpacity>
            );
          })()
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
  grid: {
    gap: 12,
  },
  card: {
    backgroundColor: 'rgba(10, 31, 68, 0.95)',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.2)',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
    backgroundColor: 'transparent',
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#D4AF37',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    flex: 1,
    color: '#FFFFFF',
  },
  cardBody: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
  uploadsHint: {
    marginTop: 10,
    color: '#D4AF37',
    fontWeight: '700',
    fontSize: 12,
  },
});
