import { Tabs } from 'expo-router';
import React from 'react';
import type { ColorSchemeName } from 'react-native';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { HamburgerMenu } from '@/components/hamburger-menu';
import { FloatingWhatsApp } from '@/components/floating-whatsapp';

export default function TabLayout() {
  const colorScheme: ColorSchemeName = useColorScheme();

  return (
    <>
      <HamburgerMenu />
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
          headerShown: false,
          tabBarButton: HapticTab,
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color }: { color: string }) => <IconSymbol size={28} name="house.fill" color={color} />,
          }}
        />
        <Tabs.Screen
          name="services"
          options={{
            title: 'Services',
            tabBarIcon: ({ color }: { color: string }) => <IconSymbol size={28} name="briefcase.fill" color={color} />,
          }}
        />
        <Tabs.Screen
          name="portfolio"
          options={{
            title: 'Portfolio',
            tabBarIcon: ({ color }: { color: string }) => <IconSymbol size={28} name="photo.fill" color={color} />,
          }}
        />
        <Tabs.Screen
          name="blog"
          options={{
            title: 'Blog',
            tabBarIcon: ({ color }: { color: string }) => <IconSymbol size={28} name="doc.text.fill" color={color} />,
          }}
        />
        <Tabs.Screen
          name="contact"
          options={{
            title: 'Contact',
            tabBarIcon: ({ color }: { color: string }) => <IconSymbol size={28} name="phone.fill" color={color} />,
          }}
        />
      </Tabs>
      <FloatingWhatsApp />
    </>
  );
}
