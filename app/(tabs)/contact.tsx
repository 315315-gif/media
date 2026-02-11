import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Linking, Platform, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { useMemo, useState } from 'react';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { supabase } from '@/lib/supabase';

export default function ContactScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  const businessPhone = useMemo(() => '+254115458461', []);
  const businessEmail = useMemo(() => 'tikvahmediakenya@gmail.com', []);
  const businessLocation = useMemo(() => 'Nairobi, Kenya', []);

  const openWhatsApp = async (prefillText?: string) => {
    const url =
      'https://wa.me/254115458461' +
      (prefillText ? `?text=${encodeURIComponent(prefillText)}` : '');
    await Linking.openURL(url);
  };

  const openEmail = async (subject: string, body: string) => {
    const url = `mailto:${businessEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    await Linking.openURL(url);
  };

  const openMaps = async () => {
    const query = encodeURIComponent(businessLocation);
    const url = Platform.select({
      ios: `http://maps.apple.com/?q=${query}`,
      default: `https://www.google.com/maps/search/?api=1&query=${query}`,
    });
    if (url) await Linking.openURL(url);
  };

  const onSendMessage = async () => {
    await supabase.from('complaints').insert({
      name,
      email,
      phone,
      message,
      source: 'contact_form',
    });

    const subject = `New inquiry from ${name || 'Client'}`;
    const body =
      `Name: ${name || '-'}\n` +
      `Email: ${email || '-'}\n` +
      `Phone: ${phone || '-'}\n\n` +
      `Message:\n${message || '-'}`;

    await openEmail(subject, body);
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}>
      <ThemedView style={styles.brandHeader}>
        <ThemedText type="title" style={styles.brandTitle}>Tikvah Media</ThemedText>
      </ThemedView>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Contact Us</ThemedText>
        <ThemedText style={styles.subtitle}>Quick links + a form that actually sends.</ThemedText>
      </ThemedView>
      <ThemedView style={styles.contactContainer}>
        <ThemedText type="subtitle">Get in Touch</ThemedText>

        <ThemedView style={styles.quickGrid}>
          <TouchableOpacity style={styles.quickCard} onPress={() => Linking.openURL(`tel:${businessPhone}`)}>
            <ThemedView style={styles.quickIcon}>
              <IconSymbol name="phone.fill" size={20} color="#0A1F44" />
            </ThemedView>
            <ThemedView style={styles.quickMeta}>
              <ThemedText type="defaultSemiBold">Call</ThemedText>
              <ThemedText style={styles.quickSub}>{businessPhone}</ThemedText>
            </ThemedView>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickCard} onPress={() => openEmail('Tikvah Media Inquiry', 'Hi Tikvah Media,')}>
            <ThemedView style={styles.quickIcon}>
              <IconSymbol name="envelope.fill" size={20} color="#0A1F44" />
            </ThemedView>
            <ThemedView style={styles.quickMeta}>
              <ThemedText type="defaultSemiBold">Email</ThemedText>
              <ThemedText style={styles.quickSub}>{businessEmail}</ThemedText>
            </ThemedView>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickCard} onPress={openMaps}>
            <ThemedView style={styles.quickIcon}>
              <IconSymbol name="location.fill" size={20} color="#0A1F44" />
            </ThemedView>
            <ThemedView style={styles.quickMeta}>
              <ThemedText type="defaultSemiBold">Location</ThemedText>
              <ThemedText style={styles.quickSub}>{businessLocation}</ThemedText>
            </ThemedView>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickCard}
            onPress={() => openWhatsApp(`Hi Tikvah Media, I'm interested in your services. Name: ${name || '-'}\nPhone: ${phone || '-'}`)}>
            <ThemedView style={[styles.quickIcon, styles.whatsIcon]}>
              <IconSymbol name="paperplane.fill" size={20} color="#0A1F44" />
            </ThemedView>
            <ThemedView style={styles.quickMeta}>
              <ThemedText type="defaultSemiBold">WhatsApp</ThemedText>
              <ThemedText style={styles.quickSub}>Fast reply</ThemedText>
            </ThemedView>
          </TouchableOpacity>
        </ThemedView>
      </ThemedView>
      <ThemedView style={styles.formContainer}>
        <ThemedText type="subtitle">Send a Message</ThemedText>
        <ThemedText style={styles.helper}>We’ll respond ASAP. You can also use the quick links above.</ThemedText>
        <TextInput placeholder="Name" value={name} onChangeText={setName} style={styles.input} placeholderTextColor="#8A8A8A" />
        <TextInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
          placeholderTextColor="#8A8A8A"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          placeholder="Phone"
          value={phone}
          onChangeText={setPhone}
          style={styles.input}
          placeholderTextColor="#8A8A8A"
          keyboardType="phone-pad"
        />
        <TextInput
          placeholder="Message"
          value={message}
          onChangeText={setMessage}
          multiline
          style={[styles.input, styles.textArea]}
          placeholderTextColor="#8A8A8A"
        />
        <ThemedView style={styles.actions}>
          <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={() => openWhatsApp(message || 'Hi Tikvah Media,') }>
            <ThemedText style={[styles.buttonText, styles.secondaryButtonText]}>Send via WhatsApp</ThemedText>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, styles.primaryButton]} onPress={onSendMessage}>
            <ThemedText style={[styles.buttonText, styles.primaryButtonText]}>Send Email</ThemedText>
          </TouchableOpacity>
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
  titleContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  subtitle: {
    marginTop: 8,
    opacity: 0.8,
    textAlign: 'center',
  },
  contactContainer: {
    marginBottom: 20,
  },
  quickGrid: {
    marginTop: 12,
    gap: 10,
  },
  quickCard: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(10, 31, 68, 0.95)',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.2)',
  },
  quickIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#D4AF37',
    alignItems: 'center',
    justifyContent: 'center',
  },
  whatsIcon: {
    backgroundColor: '#25D366',
  },
  quickMeta: {
    flex: 1,
    gap: 2,
    backgroundColor: 'transparent',
  },
  quickText: {
    color: '#FFFFFF',
  },
  quickSub: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  formContainer: {
    backgroundColor: 'rgba(10, 31, 68, 0.95)',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.2)',
    gap: 10,
  },
  formTitle: {
    color: '#FFFFFF',
  },
  helper: {
    color: 'rgba(255, 255, 255, 0.7)',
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
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    backgroundColor: 'transparent',
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignItems: 'center',
    minWidth: 140,
  },
  primaryButton: {
    backgroundColor: '#0A1F44',
  },
  secondaryButton: {
    backgroundColor: '#D4AF37',
  },
  buttonText: {
    fontWeight: '800',
  },
  primaryButtonText: {
    color: '#fff',
  },
  secondaryButtonText: {
    color: '#0A1F44',
  },
});
