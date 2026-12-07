import NetInfo from '@react-native-community/netinfo';
import { Stack, useRootNavigationState, useRouter, useSegments } from 'expo-router';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { AuthProvider, useAuth } from '../src/auth/AuthContext';
import LayarKunci from '../src/components/LayarKunci';
import Splash from '../src/components/Splash';
import { isiCuacaTertunda } from '../src/db/entri';
import { migrasi } from '../src/db/skema';
import { FilterProvider } from '../src/filter';
import { KunciProvider } from '../src/kunci';
import { TemaProvider, useTema } from '../src/theme/tema';

const DB_TAMU = 'jejaka-tamu.db';

// Isi cuaca yang masih "menunggu" setiap kali koneksi tersedia (hanya untuk akun yang sedang masuk).
function PengisiCuaca() {
  const db = useSQLiteContext();
  const { user } = useAuth();
  const jalan = useRef(false);

  useEffect(() => {
    if (!user) return;
    const berhenti = NetInfo.addEventListener((state) => {
      if (!state.isConnected || state.isInternetReachable === false) return;
      if (jalan.current) return;
      jalan.current = true;
      isiCuacaTertunda(db)
        .catch(() => {})
        .finally(() => {
          jalan.current = false;
        });
    });
    return berhenti;
  }, [db, user]);

  return null;
}

function Isi() {
  const { warna, gelap } = useTema();
  const { user } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const navState = useRootNavigationState();

  // Gerbang login: belum masuk -> /login, sudah masuk -> keluar dari halaman login/daftar/lupa password.
  useEffect(() => {
    if (!navState?.key) return;
    const pertama = segments[0] as string | undefined;
    const diHalamanAuth = pertama === 'login' || pertama === 'daftar' || pertama === 'lupa-password';

    if (!user && !diHalamanAuth) {
      router.replace('/login');
    } else if (user && diHalamanAuth) {
      router.replace('/');
    }
  }, [user, segments, navState?.key, router]);

  return (
    <>
      <StatusBar style={gelap ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: warna.aksen },
          headerTintColor: '#FFFFFF',
          contentStyle: { backgroundColor: warna.latar },
        }}
      >
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="daftar" options={{ headerShown: false }} />
        <Stack.Screen name="lupa-password" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="tambah" options={{ title: 'Tambah Entri' }} />
        <Stack.Screen name="tambah-wishlist" options={{ title: 'Tambah Tempat Tujuan' }} />
        <Stack.Screen name="entri/[id]/index" options={{ title: 'Detail Entri' }} />
        <Stack.Screen name="entri/[id]/ubah" options={{ title: 'Ubah Entri' }} />
        <Stack.Screen name="pengaturan" options={{ title: 'Pengaturan' }} />
        <Stack.Screen name="ubah-password" options={{ title: 'Ubah Password' }} />
        <Stack.Screen name="ekspor" options={{ title: 'Ekspor ke PDF' }} />
      </Stack>
    </>
  );
}

function Akar() {
  const { warna } = useTema();
  const { user, loading } = useAuth();
  const [splash, setSplash] = useState(true);

  if (splash) {
    return (
      <>
        <StatusBar style="light" />
        <Splash onSelesai={() => setSplash(false)} />
      </>
    );
  }

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: warna.latar }}>
        <ActivityIndicator color={warna.aksen} />
      </View>
    );
  }

  // Satu file database per akun. `key` memastikan koneksi lama ditutup dan filter direset saat ganti akun.
  const namaDb = user ? user.dbNama : DB_TAMU;

  return (
    <>
      <SQLiteProvider key={namaDb} databaseName={namaDb} onInit={migrasi}>
        <FilterProvider>
          <PengisiCuaca />
          <Isi />
        </FilterProvider>
      </SQLiteProvider>
      <LayarKunci />
    </>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <TemaProvider>
        <KunciProvider>
          <Akar />
        </KunciProvider>
      </TemaProvider>
    </AuthProvider>
  );
}