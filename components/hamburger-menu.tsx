import React, { useState, useCallback } from 'react';
import { StyleSheet, TouchableOpacity, Modal, Pressable, Animated, Dimensions, Platform, Alert, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { IconSymbol } from './ui/icon-symbol';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import { useAdminSession } from './admin-session-context';
import { supabase } from '@/lib/supabase';

const { width } = Dimensions.get('window');

export function HamburgerMenu() {
  const [visible, setVisible] = useState(false);
  const [rating, setRating] = useState(0);
  const [adminTapCount, setAdminTapCount] = useState(0);
  const [showPasswordInput, setShowPasswordInput] = useState(false);
  const [password, setPassword] = useState('');
  const router = useRouter();
  const { isAdminUnlocked, unlockAdmin } = useAdminSession();
  
  const slideAnim = React.useRef(new Animated.Value(-width)).current;

  const toggleMenu = useCallback((open: boolean) => {
    if (open) {
      setVisible(true);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: -width,
        duration: 250,
        useNativeDriver: true,
      }).start(() => setVisible(false));
    }
  }, [slideAnim]);

  const handleAdminTap = () => {
    const newCount = adminTapCount + 1;
    setAdminTapCount(newCount);
    if (newCount === 3) {
      setShowPasswordInput(true);
      setAdminTapCount(0);
    }
  };

  const handlePasswordSubmit = () => {
    if (password === 'Tikvah3120') {
      setShowPasswordInput(false);
      setPassword('');
      toggleMenu(false);
      unlockAdmin();
      router.push({ pathname: '/admin-login' });
    } else {
      Alert.alert('Access Denied', 'Incorrect password');
      setPassword('');
      setShowPasswordInput(false);
    }
  };

  const submitRating = async (stars: number) => {
    setRating(stars);
    await supabase.from('ratings').insert({ stars });
  };

  const renderStars = () => {
    return (
      <ThemedView style={styles.starContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity key={star} onPress={() => submitRating(star)}>
            <IconSymbol
              name="star.fill"
              size={24}
              color={star <= rating ? '#D4AF37' : 'rgba(255,255,255,0.2)'}
            />
          </TouchableOpacity>
        ))}
      </ThemedView>
    );
  };

  return (
    <>
      <TouchableOpacity style={styles.hamburgerBtn} onPress={() => toggleMenu(true)}>
        <IconSymbol name="line.3.horizontal" size={28} color="#D4AF37" />
      </TouchableOpacity>

      <Modal
        transparent
        visible={visible}
        animationType="none"
        onRequestClose={() => toggleMenu(false)}
      >
        <Pressable style={styles.overlay} onPress={() => toggleMenu(false)}>
          <Animated.View 
            style={[
              styles.drawer, 
              { transform: [{ translateX: slideAnim }] }
            ]}
          >
            <Pressable style={styles.drawerContent}>
              <ThemedText style={styles.drawerTitle}>Menu</ThemedText>

              <TouchableOpacity style={styles.menuItem} onPress={handleAdminTap}>
                <IconSymbol name="lock.fill" size={22} color="#D4AF37" />
                <ThemedText style={styles.menuText}>Admin Upload</ThemedText>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  if (!isAdminUnlocked) {
                    Alert.alert('Admin Locked', 'Tap Admin Upload 3 times and enter the password to unlock admin.');
                    return;
                  }

                  toggleMenu(false);
                  router.push({ pathname: '/admin-dashboard' });
                }}>
                <IconSymbol name="briefcase.fill" size={22} color="#D4AF37" />
                <ThemedText style={styles.menuText}>Admin Dashboard</ThemedText>
              </TouchableOpacity>

              {showPasswordInput && (
                <ThemedView style={styles.passwordContainer}>
                  <TextInput
                    style={styles.passwordInput}
                    placeholder="Enter Password"
                    placeholderTextColor="rgba(255,255,255,0.5)"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                    autoFocus
                  />
                  <TouchableOpacity style={styles.passwordBtn} onPress={handlePasswordSubmit}>
                    <ThemedText style={styles.passwordBtnText}>Enter</ThemedText>
                  </TouchableOpacity>
                </ThemedView>
              )}

              <TouchableOpacity 
                style={styles.menuItem} 
                onPress={() => {
                    toggleMenu(false);
                    router.push('/contact');
                }}
              >
                <IconSymbol name="exclamationmark.bubble.fill" size={22} color="#D4AF37" />
                <ThemedText style={styles.menuText}>Leave a Complaint</ThemedText>
              </TouchableOpacity>

              <ThemedView style={styles.ratingSection}>
                <ThemedText style={styles.menuText}>Rate the Website</ThemedText>
                {renderStars()}
                {rating > 0 && <ThemedText style={styles.ratingText}>Thank you for your {rating}-star rating!</ThemedText>}
              </ThemedView>

              <TouchableOpacity style={styles.closeBtn} onPress={() => toggleMenu(false)}>
                <ThemedText style={styles.closeBtnText}>Close</ThemedText>
              </TouchableOpacity>
            </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  hamburgerBtn: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 40,
    right: 20,
    zIndex: 1000,
    backgroundColor: 'rgba(10, 31, 68, 0.8)',
    padding: 10,
    borderRadius: 12,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  drawer: {
    width: width * 0.75,
    height: '100%',
    backgroundColor: '#0A1F44',
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  drawerContent: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  drawerTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#D4AF37',
    marginBottom: 30,
    textTransform: 'uppercase',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(212, 175, 55, 0.1)',
  },
  menuText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  passwordContainer: {
    marginTop: 10,
    marginBottom: 10,
    backgroundColor: 'transparent',
    gap: 10,
  },
  passwordInput: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: '#D4AF37',
    borderRadius: 10,
    padding: 12,
    color: '#FFFFFF',
  },
  passwordBtn: {
    backgroundColor: '#D4AF37',
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  passwordBtnText: {
    color: '#0A1F44',
    fontWeight: '800',
  },
  ratingSection: {
    marginTop: 30,
    backgroundColor: 'transparent',
    gap: 15,
  },
  starContainer: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: 'transparent',
  },
  ratingText: {
    color: '#D4AF37',
    fontSize: 14,
    fontStyle: 'italic',
  },
  closeBtn: {
    marginTop: 'auto',
    marginBottom: 40,
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  closeBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
