import { Link } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useAuth } from '../src/auth/AuthContext';
import AuthField from '../src/components/AuthField';
import { useTema } from '../src/theme/tema';

export default function Login() {
  const { warna } = useTema();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [sibuk, setSibuk] = useState(false);

  async function kirim() {
    if (sibuk) return;
    setError('');
    setSibuk(true);
    const hasil = await signIn(email, password);
    setSibuk(false);
    if (!hasil.ok) setError(hasil.error);
    // Kalau berhasil, _layout otomatis memindahkan ke halaman utama.
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: warna.latar }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={s.isi} keyboardShouldPersistTaps="handled">
        <Text style={[s.judul, { color: warna.teks }]}>Jejaka</Text>
        <Text style={[s.sub, { color: warna.teksRedup }]}>Masuk untuk membuka jurnal perjalananmu.</Text>

        <AuthField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="nama@email.com"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
        />
        <AuthField
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          rahasia
          autoCapitalize="none"
          onSubmitEditing={kirim}
        />

        {!!error && <Text style={s.error}>{error}</Text>}

        <Pressable
          onPress={kirim}
          disabled={sibuk}
          style={[s.tombol, { backgroundColor: warna.aksen, opacity: sibuk ? 0.7 : 1 }]}
        >
          {sibuk ? <ActivityIndicator color="#FFFFFF" /> : <Text style={s.tombolTeks}>Masuk</Text>}
        </Pressable>

        <View style={s.baris}>
          <Text style={{ color: warna.teksRedup }}>Belum punya akun? </Text>
          <Link href="/daftar" style={{ color: warna.aksen, fontWeight: '700' }}>
            Daftar
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  isi: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  judul: { fontSize: 32, fontWeight: '800' },
  sub: { fontSize: 15, marginTop: 4, marginBottom: 28 },
  error: { color: '#C0392B', marginBottom: 12, fontSize: 14 },
  tombol: { borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  tombolTeks: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  baris: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
});