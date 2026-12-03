// app/(tabs)/_layout.tsx
import { Ionicons } from '@expo/vector-icons';
import { Tabs, useRouter } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable } from 'react-native';

const WARNA_UTAMA = '#B5481A';

type NamaIkon = ComponentProps<typeof Ionicons>['name'];

function IkonTab({ nama, color, size }: { nama: NamaIkon; color: unknown; size: number }) {
  return <Ionicons name={nama} size={size} color={typeof color === 'string' ? color : WARNA_UTAMA} />;
}

function TombolPengaturan() {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push('/pengaturan')}
      hitSlop={10}
      accessibilityLabel="Buka pengaturan"
      style={{ marginRight: 16 }}
    >
      <Ionicons name="settings-outline" size={22} color="#fff" />
    </Pressable>
  );
}

const opsiHeader = {
  headerShown: true,
  headerRight: () => <TombolPengaturan />,
};

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: WARNA_UTAMA },
        headerTintColor: '#fff',
        tabBarActiveTintColor: WARNA_UTAMA,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          ...opsiHeader,
          title: 'Jurnal',
          tabBarIcon: ({ color, size }) => <IkonTab nama="book-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="peta"
        options={{
          ...opsiHeader,
          title: 'Peta',
          tabBarIcon: ({ color, size }) => <IkonTab nama="location-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="wishlist"
        options={{
          ...opsiHeader,
          title: 'Wishlist',
          tabBarIcon: ({ color, size }) => <IkonTab nama="star-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="statistik"
        options={{
          ...opsiHeader,
          title: 'Statistik',
          tabBarIcon: ({ color, size }) => <IkonTab nama="stats-chart-outline" color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}