import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useAuth } from '../src/auth/AuthContext';
import { ubahPassword } from '../src/auth/UbahPassword';
import AuthField from '../src/components/AuthField';
import { useTema } from '../src/theme/tema';

const MERAH = '#C0392B';

export default function UbahPassword() {
  const { warna } = useTema();
  const { user } = useAuth();
  const router = useRouter();
  const [lama, setLama] = useState('');
  const [baru, setBaru] = useState('');
  const [konfirmasi, setKonfirmasi] = useState('');
  const [pesan, setPesan] = useState('');
  const [sibuk, setSibuk] = useState(false);

  async function simpan() {
    if (sibuk) return;
    setPesan('');
    if (!user) return setPesan('Sesi tidak ditemukan. Silakan masuk lagi.');
    if (!lama) return setPesan('Masukkan password lama.');
    if (baru.length < 6) return setPesan('Password baru minimal 6 karakter.');
    if (baru !== konfirmasi) return setPesan('Konfirmasi tidak sama dengan password baru.');

    setSibuk(true);
    try {
      const hasil = await ubahPassword(user.id, lama, baru);
      if (!hasil.ok) {
        setPesan(hasil.error);
        return;
      }
      Alert.alert('Password diubah', 'Pakai password baru saat masuk berikutnya.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch {
      setPesan('Terjadi masalah saat mengubah password. Coba lagi.');
    } finally {
      setSibuk(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={{ backgroundColor: warna.latar }}
        contentContainerStyle={s.isi}
        keyboardShouldPersistTaps="handled"
      >
        <AuthField
          label="Password lama"
          rahasia
          value={lama}
          onChangeText={setLama}
          placeholder="Password yang dipakai sekarang"
          autoCapitalize="none"
        />
        <AuthField
          label="Password baru"
          rahasia
          value={baru}
          onChangeText={setBaru}
          placeholder="Minimal 6 karakter"
          autoCapitalize="none"
        />
        <AuthField
          label="Ulangi password baru"
          rahasia
          value={konfirmasi}
          onChangeText={setKonfirmasi}
          placeholder="Ketik ulang password baru"
          autoCapitalize="none"
          onSubmitEditing={simpan}
        />

        {!!pesan && <Text style={{ color: MERAH, fontSize: 13 }}>{pesan}</Text>}

        <Pressable
          disabled={sibuk}
          onPress={simpan}
          style={[s.tombol, { backgroundColor: warna.aksen, opacity: sibuk ? 0.6 : 1 }]}
        >
          {sibuk ? <ActivityIndicator color="#FFFFFF" /> : <Text style={s.teksTombol}>Simpan Password Baru</Text>}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  isi: { padding: 16, paddingBottom: 40, gap: 12 },
  tombol: { marginTop: 8, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  teksTombol: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
});