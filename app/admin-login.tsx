import React, { useState } from 'react';
import { Alert, Platform, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';

import { supabase } from '@/lib/supabase';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function AdminLoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const signIn = async () => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      Alert.alert('Missing details', 'Enter email and password');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: normalizedEmail, password });
      if (error) {
        Alert.alert(
          'Login failed',
          `${error.message}\n\nIf you created this user using Magic Link, you must set a password first via "Reset password".`
        );
        return;
      }
      router.replace('/admin-upload');
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      Alert.alert('Missing email', 'Enter your admin email first');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail);
      if (error) {
        const msg = error.message || 'Unknown error';
        if (msg.toLowerCase().includes('rate limit')) {
          Alert.alert(
            'Reset limited',
            'Email rate limit exceeded. Wait a bit, or in Supabase Dashboard go to Authentication → Rate Limits and increase the email limits for development.'
          );
        } else {
          Alert.alert('Reset failed', msg);
        }
        return;
      }
      Alert.alert('Email sent', 'Check your inbox to set a new password, then come back and sign in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <IconSymbol name="chevron.left.forwardslash.chevron.right" size={22} color="#D4AF37" />
        </TouchableOpacity>
        <ThemedText type="title" style={styles.headerTitle}>Admin Login</ThemedText>
      </ThemedView>

      <ThemedView style={styles.card}>
        <ThemedText style={styles.label}>Email</ThemedText>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="admin@tikvahmedia.co"
          placeholderTextColor="rgba(255,255,255,0.4)"
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <ThemedText style={styles.label}>Password</ThemedText>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          placeholderTextColor="rgba(255,255,255,0.4)"
          secureTextEntry
        />

        <TouchableOpacity style={styles.button} onPress={signIn} disabled={loading}>
          <ThemedText style={styles.buttonText}>{loading ? 'Signing in…' : 'Sign In'}</ThemedText>
        </TouchableOpacity>

        <TouchableOpacity style={styles.linkBtn} onPress={resetPassword} disabled={loading}>
          <ThemedText style={styles.linkBtnText}>Reset password</ThemedText>
        </TouchableOpacity>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A1F44',
    padding: 16,
    gap: 12,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'transparent',
  },
  backBtn: {
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
  },
  headerTitle: {
    color: '#D4AF37',
    fontWeight: '900',
    fontSize: 22,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.2)',
    gap: 10,
  },
  label: {
    color: '#D4AF37',
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    color: '#FFFFFF',
  },
  button: {
    marginTop: 6,
    backgroundColor: '#D4AF37',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  buttonText: {
    color: '#0A1F44',
    fontWeight: '900',
    fontSize: 16,
    textTransform: 'uppercase',
  },
  linkBtn: {
    marginTop: 2,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.25)',
  },
  linkBtnText: {
    color: '#D4AF37',
    fontWeight: '900',
    textTransform: 'uppercase',
    fontSize: 13,
  },
  hint: {
    marginTop: 6,
    color: 'rgba(255,255,255,0.75)',
  },
});
