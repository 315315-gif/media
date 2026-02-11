import React, { useEffect, useState } from 'react';
import { StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAdminSession } from '@/components/admin-session-context';
import { supabase } from '@/lib/supabase';
import * as ImagePicker from 'expo-image-picker';

const CATEGORIES = ['Events', 'Corporate', 'Products', 'Portraits', 'Media Production', 'Digital Content', 'Brand Storytelling'];

export default function AdminUploadScreen() {
  const router = useRouter();
  const { isAdminUnlocked } = useAdminSession();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [isAllowed, setIsAllowed] = useState(false);
  const [pickedUri, setPickedUri] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!isAdminUnlocked) {
      Alert.alert('Access Denied', 'Admin area is locked. Use the hamburger menu and enter the password.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    }
  }, [isAdminUnlocked, router]);

  useEffect(() => {
    const checkAdmin = async () => {
      const { data } = await supabase.auth.getUser();
      const user = data.user;

      if (!user) {
        Alert.alert('Admin Login Required', 'Please sign in to continue.', [
          { text: 'OK', onPress: () => router.replace('/admin-login') },
        ]);
        return;
      }

      const { data: adminRow, error } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error || !adminRow) {
        Alert.alert('Access Denied', 'Your account is not authorized for admin uploads.', [
          { text: 'OK', onPress: () => router.back() },
        ]);
        return;
      }

      setIsAllowed(true);
    };

    void checkAdmin();
  }, [router]);

  const pickFromDevice = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Please allow photo library access to pick media.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      quality: 1,
      allowsMultipleSelection: false,
    });

    if (result.canceled || !result.assets?.[0]) return;

    const asset = result.assets[0];
    setPickedUri(asset.uri);
    setMediaType(asset.type === 'video' ? 'video' : 'image');
  };

  const handleUpload = async () => {
    if (!isAllowed) {
      Alert.alert('Access Denied', 'Admin access is required.');
      return;
    }

    if (!title) {
      Alert.alert('Error', 'Please fill in the title');
      return;
    }

    if (!pickedUri && !mediaUrl) {
      Alert.alert('Error', 'Pick a file from device OR provide a media URL');
      return;
    }

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;
    if (!user) {
      Alert.alert('Admin Login Required', 'Please sign in again.');
      router.replace('/admin-login');
      return;
    }

    setUploading(true);
    try {
      let finalUrl = mediaUrl;

      if (pickedUri) {
        const ext = pickedUri.split('.').pop()?.split('?')[0]?.toLowerCase() || (mediaType === 'video' ? 'mp4' : 'jpg');
        const path = `${user.id}/${Date.now()}-${Math.random().toString(16).slice(2)}.${ext}`;

        const res = await fetch(pickedUri);
        const blob = await res.blob();

        const { error: uploadError } = await supabase.storage
          .from('uploads')
          .upload(path, blob, { contentType: blob.type || undefined, upsert: false });

        if (uploadError) {
          Alert.alert('Upload failed', uploadError.message);
          return;
        }

        const { data: publicData } = supabase.storage.from('uploads').getPublicUrl(path);
        finalUrl = publicData.publicUrl;
      }

      const { error } = await supabase.from('uploads').insert({
        category,
        title,
        description,
        media_url: finalUrl,
        media_type: mediaType,
        created_by: user.id,
      });

      if (error) {
        Alert.alert('Upload failed', error.message);
        return;
      }

      Alert.alert('Success', `Uploaded ${mediaType} to ${category} successfully!`, [
        {
          text: 'OK',
          onPress: () => {
            setTitle('');
            setDescription('');
            setMediaUrl('');
            setPickedUri(null);
            setMediaType('image');
            router.back();
          },
        },
      ]);
    } finally {
      setUploading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <IconSymbol name="chevron.left.forwardslash.chevron.right" size={24} color="#D4AF37" />
        </TouchableOpacity>
        <ThemedText type="title" style={styles.headerTitle}>Admin Upload</ThemedText>
      </ThemedView>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ThemedView style={styles.formCard}>
          <ThemedText style={styles.label}>Category</ThemedText>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.catBtn, category === cat && styles.catBtnActive]}
                onPress={() => setCategory(cat)}
              >
                <ThemedText style={[styles.catText, category === cat && styles.catTextActive]}>{cat}</ThemedText>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <ThemedText style={styles.label}>Title</ThemedText>
          <TextInput
            style={styles.input}
            placeholder="Item Title"
            placeholderTextColor="rgba(255,255,255,0.4)"
            value={title}
            onChangeText={setTitle}
          />

          <ThemedText style={styles.label}>Media Type</ThemedText>
          <ThemedView style={styles.toggleRow}>
            <TouchableOpacity
              style={[styles.toggleBtn, mediaType === 'image' && styles.toggleBtnActive]}
              onPress={() => setMediaType('image')}
            >
              <IconSymbol name="photo.fill" size={20} color={mediaType === 'image' ? '#0A1F44' : '#D4AF37'} />
              <ThemedText style={[styles.toggleText, mediaType === 'image' && styles.toggleTextActive]}>Image</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleBtn, mediaType === 'video' && styles.toggleBtnActive]}
              onPress={() => setMediaType('video')}
            >
              <IconSymbol name="video.fill" size={20} color={mediaType === 'video' ? '#0A1F44' : '#D4AF37'} />
              <ThemedText style={[styles.toggleText, mediaType === 'video' && styles.toggleTextActive]}>Video</ThemedText>
            </TouchableOpacity>
          </ThemedView>

          <TouchableOpacity style={styles.pickBtn} onPress={pickFromDevice} disabled={uploading}>
            <IconSymbol name="photo.fill" size={22} color="#0A1F44" />
            <ThemedText style={styles.pickBtnText}>{pickedUri ? 'File selected' : 'Pick from device'}</ThemedText>
          </TouchableOpacity>

          <ThemedText style={styles.label}>Media URL (Unsplash/Direct Link)</ThemedText>
          <TextInput
            style={styles.input}
            placeholder="https://..."
            placeholderTextColor="rgba(255,255,255,0.4)"
            value={mediaUrl}
            onChangeText={setMediaUrl}
            autoCapitalize="none"
          />

          <ThemedText style={styles.label}>Description</ThemedText>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Write details..."
            placeholderTextColor="rgba(255,255,255,0.4)"
            multiline
            numberOfLines={4}
            value={description}
            onChangeText={setDescription}
          />

          <TouchableOpacity style={styles.uploadBtn} onPress={handleUpload} disabled={uploading}>
            <IconSymbol name="plus.circle.fill" size={24} color="#0A1F44" />
            <ThemedText style={styles.uploadBtnText}>{uploading ? 'Uploading…' : 'Upload Content'}</ThemedText>
          </TouchableOpacity>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A1F44',
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: 20,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 31, 68, 0.95)',
  },
  backBtn: {
    padding: 8,
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 24,
    color: '#D4AF37',
    fontWeight: '900',
  },
  scrollContent: {
    padding: 20,
  },
  formCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.2)',
    gap: 15,
  },
  label: {
    color: '#D4AF37',
    fontSize: 14,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
    borderRadius: 12,
    padding: 15,
    color: '#FFFFFF',
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  catScroll: {
    marginHorizontal: -5,
  },
  catBtn: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  catBtnActive: {
    backgroundColor: '#D4AF37',
    borderColor: '#D4AF37',
  },
  catText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  catTextActive: {
    color: '#0A1F44',
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: 'transparent',
  },
  toggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  toggleBtnActive: {
    backgroundColor: '#D4AF37',
    borderColor: '#D4AF37',
  },
  toggleText: {
    color: '#D4AF37',
    fontWeight: '700',
  },
  toggleTextActive: {
    color: '#0A1F44',
  },
  pickBtn: {
    backgroundColor: '#D4AF37',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 12,
    borderRadius: 14,
  },
  pickBtnText: {
    color: '#0A1F44',
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  uploadBtn: {
    backgroundColor: '#D4AF37',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 15,
    marginTop: 10,
  },
  uploadBtnText: {
    color: '#0A1F44',
    fontSize: 18,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
});
