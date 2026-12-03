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

export default function Daftar() {
  const { warna } = useTema();
  const { signUp } = useAuth();
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [konfirmasi, setKonfirmasi] = useState('');
  const [error, setError] = useState('');
  const [sibuk, setSibuk] = useState(false);

  async function kirim() {
    if (sibuk) return;
    setError('');
    if (password !== konfirmasi) {
      setError('Konfirmasi password tidak sama.');
      return;
    }
    setSibuk(true);
    const hasil = await signUp(nama, email, password);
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
        <Text style={[s.judul, { color: warna.teks }]}>Buat akun</Text>
        <Text style={[s.sub, { color: warna.teksRedup }]}>
          Akun disimpan di ponsel ini saja. Tidak ada data yang dikirim ke server.
        </Text>

        <AuthField label="Nama" value={nama} onChangeText={setNama} placeholder="Nama lengkap" />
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
          placeholder="Minimal 6 karakter"
          rahasia
          autoCapitalize="none"
        />
        <AuthField
          label="Konfirmasi password"
          value={konfirmasi}
          onChangeText={setKonfirmasi}
          placeholder="Ulangi password"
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
          {sibuk ? <ActivityIndicator color="#FFFFFF" /> : <Text style={s.tombolTeks}>Daftar</Text>}
        </Pressable>

        <View style={s.baris}>
          <Text style={{ color: warna.teksRedup }}>Sudah punya akun? </Text>
          <Link href="/login" style={{ color: warna.aksen, fontWeight: '700' }}>
            Masuk
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  isi: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  judul: { fontSize: 28, fontWeight: '800' },
  sub: { fontSize: 14, marginTop: 4, marginBottom: 24 },
  error: { color: '#C0392B', marginBottom: 12, fontSize: 14 },
  tombol: { borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  tombolTeks: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  baris: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
});