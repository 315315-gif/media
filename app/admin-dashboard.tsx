import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';

import { supabase } from '@/lib/supabase';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAdminSession } from '@/components/admin-session-context';

type ComplaintRow = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  message: string;
  source: string;
  created_at: string;
};

type UploadRow = {
  id: string;
  category: string;
  title: string;
  media_type: 'image' | 'video';
  media_url: string;
  created_at: string;
};

type RatingRow = {
  id: string;
  stars: number;
  created_at: string;
};

export default function AdminDashboardScreen() {
  const router = useRouter();
  const { isAdminUnlocked, lockAdmin } = useAdminSession();

  const [loading, setLoading] = useState(true);
  const [complaints, setComplaints] = useState<ComplaintRow[]>([]);
  const [uploads, setUploads] = useState<UploadRow[]>([]);
  const [ratings, setRatings] = useState<RatingRow[]>([]);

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
        Alert.alert('Access Denied', 'Your account is not authorized.', [
          { text: 'OK', onPress: () => router.back() },
        ]);
        return;
      }

      setLoading(false);
    };

    void checkAdmin();
  }, [router]);

  const loadAll = async () => {
    const [compl, upl, rat] = await Promise.all([
      supabase
        .from('complaints')
        .select('id, name, email, phone, message, source, created_at')
        .order('created_at', { ascending: false }),
      supabase
        .from('uploads')
        .select('id, category, title, media_type, media_url, created_at')
        .order('created_at', { ascending: false }),
      supabase
        .from('ratings')
        .select('id, stars, created_at')
        .order('created_at', { ascending: false }),
    ]);

    if (!compl.error && compl.data) setComplaints(compl.data as ComplaintRow[]);
    if (!upl.error && upl.data) setUploads(upl.data as UploadRow[]);
    if (!rat.error && rat.data) setRatings(rat.data as RatingRow[]);
  };

  useEffect(() => {
    if (loading) return;
    void loadAll();

    const complaintsCh = supabase
      .channel('complaints-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'complaints' }, () => loadAll())
      .subscribe();

    const uploadsCh = supabase
      .channel('uploads-changes-admin')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'uploads' }, () => loadAll())
      .subscribe();

    const ratingsCh = supabase
      .channel('ratings-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ratings' }, () => loadAll())
      .subscribe();

    return () => {
      void supabase.removeChannel(complaintsCh);
      void supabase.removeChannel(uploadsCh);
      void supabase.removeChannel(ratingsCh);
    };
  }, [loading]);

  const ratingStats = useMemo(() => {
    const count = ratings.length;
    const avg = count === 0 ? 0 : ratings.reduce((s, r) => s + r.stars, 0) / count;
    const buckets = [0, 0, 0, 0, 0];
    for (const r of ratings) {
      if (r.stars >= 1 && r.stars <= 5) buckets[r.stars - 1] += 1;
    }
    return { count, avg, buckets };
  }, [ratings]);

  const deleteUpload = async (id: string) => {
    Alert.alert('Delete upload?', 'This will remove the upload record. Continue?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.from('uploads').delete().eq('id', id);
          if (error) Alert.alert('Delete failed', error.message);
        },
      },
    ]);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    lockAdmin();
    router.replace('/admin-login');
  };

  if (loading) {
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <IconSymbol name="chevron.left.forwardslash.chevron.right" size={24} color="#D4AF37" />
          </TouchableOpacity>
          <ThemedText type="title" style={styles.headerTitle}>Admin Dashboard</ThemedText>
          <TouchableOpacity onPress={signOut} style={styles.signOutBtn}>
            <ThemedText style={styles.signOutText}>Sign out</ThemedText>
          </TouchableOpacity>
        </ThemedView>
        <ThemedView style={styles.card}>
          <ThemedText style={styles.muted}>Loading…</ThemedText>
        </ThemedView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <IconSymbol name="chevron.left.forwardslash.chevron.right" size={24} color="#D4AF37" />
        </TouchableOpacity>
        <ThemedText type="title" style={styles.headerTitle}>Admin Dashboard</ThemedText>
        <TouchableOpacity onPress={signOut} style={styles.signOutBtn}>
          <ThemedText style={styles.signOutText}>Sign out</ThemedText>
        </TouchableOpacity>
      </ThemedView>

      <ScrollView contentContainerStyle={styles.scroll}>
        <ThemedView style={styles.card}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>Ratings</ThemedText>
          <ThemedText style={styles.muted}>Total ratings: {ratingStats.count}</ThemedText>
          <ThemedText style={styles.muted}>Average: {ratingStats.avg.toFixed(2)} / 5</ThemedText>
          <ThemedView style={styles.buckets}>
            {[1, 2, 3, 4, 5].map((s) => (
              <ThemedText key={s} style={styles.bucketText}>{s}★: {ratingStats.buckets[s - 1]}</ThemedText>
            ))}
          </ThemedView>
        </ThemedView>

        <ThemedView style={styles.card}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>Complaints / Messages</ThemedText>
          {complaints.length === 0 ? (
            <ThemedText style={styles.muted}>No complaints yet.</ThemedText>
          ) : (
            complaints.slice(0, 25).map((c) => (
              <ThemedView key={c.id} style={styles.row}>
                <ThemedText style={styles.rowTitle}>{(c.name || 'Anonymous') + ' • ' + c.source}</ThemedText>
                <ThemedText style={styles.rowSub}>{c.message}</ThemedText>
                <ThemedText style={styles.rowMeta}>{new Date(c.created_at).toLocaleString()}</ThemedText>
              </ThemedView>
            ))
          )}
        </ThemedView>

        <ThemedView style={styles.card}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>Uploads</ThemedText>
          {uploads.length === 0 ? (
            <ThemedText style={styles.muted}>No uploads yet.</ThemedText>
          ) : (
            uploads.slice(0, 50).map((u) => (
              <ThemedView key={u.id} style={styles.uploadRow}>
                <ThemedView style={styles.uploadMeta}>
                  <ThemedText style={styles.rowTitle}>{u.title}</ThemedText>
                  <ThemedText style={styles.rowSub}>{u.category} • {u.media_type}</ThemedText>
                  <ThemedText style={styles.rowMeta}>{new Date(u.created_at).toLocaleString()}</ThemedText>
                </ThemedView>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteUpload(u.id)}>
                  <ThemedText style={styles.deleteText}>Delete</ThemedText>
                </TouchableOpacity>
              </ThemedView>
            ))
          )}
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
    fontSize: 22,
    color: '#D4AF37',
    fontWeight: '900',
  },
  signOutBtn: {
    marginLeft: 'auto',
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.25)',
  },
  signOutText: {
    color: '#D4AF37',
    fontWeight: '900',
    textTransform: 'uppercase',
    fontSize: 12,
  },
  scroll: {
    padding: 20,
    gap: 12,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.2)',
    gap: 10,
  },
  sectionTitle: {
    color: '#FFFFFF',
  },
  muted: {
    color: 'rgba(255,255,255,0.75)',
  },
  buckets: {
    backgroundColor: 'transparent',
    gap: 4,
  },
  bucketText: {
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '700',
  },
  row: {
    backgroundColor: 'rgba(10, 31, 68, 0.75)',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.15)',
    gap: 6,
  },
  rowTitle: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  rowSub: {
    color: 'rgba(255,255,255,0.85)',
  },
  rowMeta: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 12,
  },
  uploadRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    backgroundColor: 'rgba(10, 31, 68, 0.75)',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.15)',
  },
  uploadMeta: {
    flex: 1,
    backgroundColor: 'transparent',
    gap: 4,
  },
  deleteBtn: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.25)',
  },
  deleteText: {
    color: '#D4AF37',
    fontWeight: '900',
    textTransform: 'uppercase',
    fontSize: 12,
  },
});
