import { Ionicons } from '@expo/vector-icons';
import { useNetInfo } from '@react-native-community/netinfo';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { tambahWishlist } from '../src/db/wishlist';
import { cariTempat, isiTempat, type HasilCari, type Titik } from '../src/services/lokasi';
import { useTema } from '../src/theme/tema';

const WILAYAH_AWAL = { latitude: -7.0, longitude: 110.4, latitudeDelta: 3, longitudeDelta: 3 };

export default function TambahWishlist() {
  const { warna } = useTema();
  const db = useSQLiteContext();
  const router = useRouter();
  const net = useNetInfo();
  const online = net.isConnected !== false && net.isInternetReachable !== false;

  const peta = useRef<MapView>(null);
  const manual = useRef({ nama: false, kota: false });
  const [nama, setNama] = useState('');
  const [kota, setKota] = useState('');
  const [titik, setTitik] = useState<Titik | null>(null);
  const [memuat, setMemuat] = useState(false);
  const [menyimpan, setMenyimpan] = useState(false);

  const [kueri, setKueri] = useState('');
  const [hasil, setHasil] = useState<HasilCari[]>([]);
  const [mencari, setMencari] = useState(false);
  const [pesanCari, setPesanCari] = useState('');

  function geser(t: Titik) {
    peta.current?.animateToRegion({ ...t, latitudeDelta: 0.01, longitudeDelta: 0.01 }, 400);
  }

  async function cari() {
    const q = kueri.trim();
    if (!q) return;
    Keyboard.dismiss();
    if (!online) {
      setPesanCari('Cari tempat butuh internet. Kamu tetap bisa menandai lewat peta.');
      setHasil([]);
      return;
    }
    setMencari(true);
    setPesanCari('');
    const h = await cariTempat(q);
    setMencari(false);
    if (h === null) {
      setHasil([]);
      setPesanCari('Pencarian gagal. Coba lagi, atau tandai lewat peta.');
    } else if (h.length === 0) {
      setHasil([]);
      setPesanCari('Tempat tidak ditemukan. Coba tambah nama kotanya, atau tandai lewat peta.');
    } else {
      setHasil(h);
    }
  }

  function pilih(h: HasilCari) {
    const t = { latitude: h.latitude, longitude: h.longitude };
    manual.current = { nama: false, kota: false };
    setTitik(t);
    setNama(h.nama);
    setKota(h.kota);
    setHasil([]);
    setPesanCari('');
    geser(t);
  }

  // Ketuk peta: isi nama dan kota dari titik itu (kecuali sudah diketik sendiri).
  async function tandai(t: Titik) {
    setTitik(t);
    setMemuat(true);
    try {
      const tempat = await isiTempat(db, t, online);
      if (!manual.current.nama) setNama(tempat.nama_tempat);
      if (!manual.current.kota) setKota(tempat.kota);
    } catch {}
    setMemuat(false);
  }

  async function simpan() {
    if (!nama.trim()) {
      Alert.alert('Nama tempat kosong', 'Isi nama tempat dulu sebelum menyimpan.');
      return;
    }
    if (!titik) {
      Alert.alert('Lokasi belum dipilih', 'Cari tempatnya atau ketuk peta untuk menandai.');
      return;
    }
    setMenyimpan(true);
    try {
      await tambahWishlist(db, {
        nama_tempat: nama.trim(),
        kota: kota.trim(),
        latitude: titik.latitude,
        longitude: titik.longitude,
      });
      router.back();
    } catch {
      setMenyimpan(false);
      Alert.alert('Gagal menyimpan', 'Terjadi masalah saat menyimpan. Coba lagi.');
    }
  }

  const input = [s.input, { backgroundColor: warna.kartu, borderColor: warna.garis, color: warna.teks }];

  return (
    <ScrollView
      style={{ backgroundColor: warna.latar }}
      contentContainerStyle={s.isi}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[s.label, { color: warna.teks, marginTop: 0 }]}>Cari tempat</Text>
      <View style={s.barisCari}>
        <TextInput
          style={[...input, { flex: 1 }]}
          value={kueri}
          onChangeText={setKueri}
          onSubmitEditing={cari}
          returnKeyType="search"
          placeholder="Contoh: Pantai Widuri Pemalang"
          placeholderTextColor={warna.teksRedup}
        />
        <Pressable
          onPress={cari}
          disabled={mencari}
          style={[s.tombolCari, { backgroundColor: warna.aksen, opacity: mencari ? 0.6 : 1 }]}
        >
          {mencari ? <ActivityIndicator color="#FFFFFF" /> : <Text style={s.teksCari}>Cari</Text>}
        </Pressable>
      </View>

      {pesanCari !== '' && <Text style={{ color: warna.teksRedup, fontSize: 12, marginTop: 8 }}>{pesanCari}</Text>}

      {hasil.length > 0 && (
        <View style={[s.daftarHasil, { backgroundColor: warna.kartu, borderColor: warna.garis }]}>
          {hasil.map((h, i) => (
            <Pressable
              key={`${h.latitude},${h.longitude},${i}`}
              onPress={() => pilih(h)}
              style={[s.itemHasil, i > 0 && { borderTopWidth: 1, borderTopColor: warna.garis }]}
            >
              <Ionicons name="location-outline" size={18} color={warna.aksen} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: warna.teks, fontWeight: '700' }} numberOfLines={1}>
                  {h.nama}
                </Text>
                <Text style={{ color: warna.teksRedup, fontSize: 12 }} numberOfLines={2}>
                  {h.alamat}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      )}

      <Text style={[s.label, { color: warna.teks }]}>Atau tandai di peta</Text>
      <MapView
        ref={peta}
        style={s.peta}
        initialRegion={WILAYAH_AWAL}
        onPress={(e) => tandai(e.nativeEvent.coordinate)}
      >
        {titik && <Marker coordinate={titik} pinColor={warna.aksen} />}
      </MapView>
      {memuat && (
        <View style={s.baris}>
          <ActivityIndicator size="small" color={warna.aksen} />
          <Text style={{ color: warna.teksRedup, fontSize: 12 }}>Mengisi nama tempat...</Text>
        </View>
      )}

      <Text style={[s.label, { color: warna.teks }]}>Nama tempat</Text>
      <TextInput
        style={input}
        value={nama}
        onChangeText={(t) => {
          manual.current.nama = true;
          setNama(t);
        }}
        placeholder="Contoh: Pantai Sigandu"
        placeholderTextColor={warna.teksRedup}
      />

      <Text style={[s.label, { color: warna.teks }]}>Kota</Text>
      <TextInput
        style={input}
        value={kota}
        onChangeText={(t) => {
          manual.current.kota = true;
          setKota(t);
        }}
        placeholder="Contoh: Batang"
        placeholderTextColor={warna.teksRedup}
      />

      <Pressable
        disabled={menyimpan || memuat}
        onPress={simpan}
        style={[s.simpan, { backgroundColor: warna.aksen, opacity: menyimpan || memuat ? 0.6 : 1 }]}
      >
        <Text style={s.teksSimpan}>{menyimpan ? 'Menyimpan...' : 'Simpan ke Wishlist'}</Text>
      </Pressable>

      <Text style={{ color: warna.teksRedup, fontSize: 11, marginTop: 14, textAlign: 'center' }}>
        Pencarian tempat: OpenStreetMap contributors (Nominatim)
      </Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  isi: { padding: 16, paddingBottom: 40 },
  label: { fontSize: 14, fontWeight: '700', marginTop: 18, marginBottom: 8 },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15 },
  barisCari: { flexDirection: 'row', gap: 8 },
  tombolCari: { paddingHorizontal: 18, borderRadius: 10, alignItems: 'center', justifyContent: 'center', minWidth: 64 },
  teksCari: { color: '#FFFFFF', fontWeight: '700' },
  daftarHasil: { borderWidth: 1, borderRadius: 12, marginTop: 10, overflow: 'hidden' },
  itemHasil: { flexDirection: 'row', gap: 10, padding: 12, alignItems: 'center' },
  peta: { height: 220, borderRadius: 12 },
  baris: { flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 10 },
  simpan: { marginTop: 28, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  teksSimpan: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
});