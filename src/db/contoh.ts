import type { SQLiteDatabase } from 'expo-sqlite';
import type { Kategori } from './tipe';

type Contoh = {
  nama: string;
  kota: string;
  kategori: Kategori;
  lat: number | null;
  lon: number | null;
  rating: number;
  suhu: number | null;
  kondisi: string | null;
  catatan: string;
};

const DASAR: Contoh[] = [
  { nama: 'Pantai Pasir Kencana', kota: 'Pekalongan', kategori: 'alam', lat: -6.8700, lon: 109.6785, rating: 4, suhu: 31, kondisi: 'Cerah berawan', catatan: 'Sore hari anginnya enak, cocok buat foto matahari terbenam.' },
  { nama: 'Museum Batik Pekalongan', kota: 'Pekalongan', kategori: 'budaya', lat: -6.8878, lon: 109.6744, rating: 5, suhu: 29, kondisi: 'Berawan', catatan: 'Koleksi batiknya lengkap, ada kelas membatik singkat.' },
  { nama: 'Soto Tauto Pekalongan', kota: 'Pekalongan', kategori: 'kuliner', lat: -6.8893, lon: 109.6736, rating: 5, suhu: 28, kondisi: 'Hujan ringan', catatan: 'Kuahnya hangat banget pas hujan, porsinya pas.' },
  { nama: 'Pantai Sigandu', kota: 'Batang', kategori: 'alam', lat: -6.8795, lon: 109.7340, rating: 4, suhu: 30, kondisi: 'Cerah', catatan: 'Pantainya bersih, parkir luas. Datang pagi biar tidak terlalu panas.' },
  { nama: 'Dataran Tinggi Dieng', kota: 'Wonosobo', kategori: 'alam', lat: -7.2009, lon: 109.9005, rating: 5, suhu: 17, kondisi: 'Berkabut', catatan: 'Dingin sekali, bawa jaket tebal. Pemandangannya juara.' },
  { nama: 'Telaga Warna', kota: 'Wonosobo', kategori: 'alam', lat: -7.2100, lon: 109.9060, rating: 4, suhu: 18, kondisi: 'Berawan', catatan: 'Airnya berubah warna kalau kena cahaya. Jalur jalannya enak.' },
  { nama: 'Mie Ongklok Wonosobo', kota: 'Wonosobo', kategori: 'kuliner', lat: -7.3597, lon: 109.9007, rating: 4, suhu: 21, kondisi: 'Berawan sebagian', catatan: 'Kuahnya kental, enak dimakan bareng sate sapi.' },
  { nama: 'Kebun Teh Kaligua', kota: 'Brebes', kategori: 'alam', lat: -7.1890, lon: 109.1470, rating: 4, suhu: 20, kondisi: 'Berkabut', catatan: 'Udaranya sejuk, jalan naiknya lumayan berkelok.' },
  { nama: 'Candi Gedong Songo', kota: 'Kabupaten Semarang', kategori: 'budaya', lat: -7.2146, lon: 110.3405, rating: 5, suhu: 22, kondisi: 'Cerah berawan', catatan: 'Candinya tersebar di lereng, lumayan capek tapi sepadan.' },
  { nama: 'Lawang Sewu', kota: 'Semarang', kategori: 'budaya', lat: -6.9840, lon: 110.4108, rating: 4, suhu: 32, kondisi: 'Cerah', catatan: 'Bangunannya megah, ikut tur pemandu biar ceritanya lengkap.' },
  { nama: 'Kota Lama Semarang', kota: 'Semarang', kategori: 'budaya', lat: -6.9675, lon: 110.4283, rating: 4, suhu: 31, kondisi: 'Berawan sebagian', catatan: 'Enak buat jalan kaki sore hari, banyak spot foto.' },
  { nama: 'Lumpia Gang Lombok', kota: 'Semarang', kategori: 'kuliner', lat: -6.9722, lon: 110.4264, rating: 5, suhu: 30, kondisi: 'Berawan', catatan: 'Isian rebungnya gurih. Antrean lumayan, datang sebelum jam makan siang.' },
  { nama: 'Masjid Agung Jawa Tengah', kota: 'Semarang', kategori: 'religi', lat: -7.0073, lon: 110.4457, rating: 5, suhu: 33, kondisi: 'Cerah', catatan: 'Halamannya luas dan teduh. Menaranya bisa dinaiki.' },
  { nama: 'Klenteng Sam Poo Kong', kota: 'Semarang', kategori: 'religi', lat: -7.0053, lon: 110.3978, rating: 4, suhu: 32, kondisi: 'Cerah berawan', catatan: 'Arsitekturnya khas dan warnanya mencolok. Tiket masuk terpisah per area.' },
  { nama: 'Candi Borobudur', kota: 'Magelang', kategori: 'budaya', lat: -7.6079, lon: 110.2038, rating: 5, suhu: 29, kondisi: 'Cerah berawan', catatan: 'Naik pagi-pagi biar tidak terlalu ramai dan panas.' },
  { nama: 'Masjid Agung Demak', kota: 'Demak', kategori: 'religi', lat: -6.8939, lon: 110.6386, rating: 5, suhu: 31, kondisi: 'Berawan', catatan: 'Tiang kayunya khas, suasananya tenang.' },
  { nama: 'Menara Kudus', kota: 'Kudus', kategori: 'religi', lat: -6.8048, lon: 110.8397, rating: 4, suhu: 33, kondisi: 'Cerah', catatan: 'Menara bergaya candi, ada makam di kompleksnya. Berpakaian sopan.' },
  { nama: 'Pantai Alam Indah', kota: 'Tegal', kategori: 'alam', lat: -6.8412, lon: 109.1295, rating: 3, suhu: 34, kondisi: 'Cerah', catatan: 'Cukup ramai di akhir pekan, parkirnya agak sempit.' },
  { nama: 'Pasar Grosir Setono', kota: 'Pekalongan', kategori: 'belanja', lat: -6.8886, lon: 109.6609, rating: 4, suhu: 30, kondisi: 'Berawan', catatan: 'Batiknya banyak pilihan dan harganya bisa ditawar.' },
  { nama: 'Warung Kopi Dekat Kampus', kota: 'Pekalongan', kategori: 'kuliner', lat: null, lon: null, rating: 3, suhu: null, kondisi: null, catatan: 'Tempat nugas, wifinya lancar. Entri ini dibuat tanpa lokasi.' },
];

// Mengisi data contoh. Data contoh lama dihapus dulu supaya jumlahnya tepat.
export async function isiContoh(db: SQLiteDatabase, jumlah: number) {
  await hapusContoh(db);
  const sekarang = Date.now();
  await db.withTransactionAsync(async () => {
    for (let i = 0; i < jumlah; i++) {
      const c = DASAR[i % DASAR.length];
      const putaran = Math.floor(i / DASAR.length);
      const hari = 1 + ((i * 3 + (i % 5)) % 110);
      const waktu = new Date(sekarang - hari * 86400000);
      waktu.setHours(7 + ((i * 7) % 11), (i * 13) % 60, 0, 0);
      const iso = waktu.toISOString();
      const rating = putaran === 0 ? c.rating : Math.max(1, Math.min(5, c.rating + ((i % 3) - 1)));
      const lat = c.lat !== null ? c.lat + putaran * 0.0015 : null;
      const lon = c.lon !== null ? c.lon + putaran * 0.0015 : null;
      await db.runAsync(
        `INSERT OR REPLACE INTO entri (id, nama_tempat, kota, kategori, rating, catatan, latitude, longitude,
           tanggal_kunjungan, suhu, kondisi_cuaca, status_cuaca, wiki_judul, wiki_ringkasan, dibuat_pada, diubah_pada)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          `contoh-${String(i + 1).padStart(3, '0')}`,
          c.nama, c.kota, c.kategori, rating, c.catatan, lat, lon, iso,
          c.suhu, c.kondisi,
          c.suhu !== null ? 'terisi' : 'menunggu',
          i < DASAR.length ? null : '', // 20 pertama masih bisa mencari info Wikipedia
          i < DASAR.length ? null : '',
          iso, iso,
        ]
      );
    }
  });
}

export async function hapusContoh(db: SQLiteDatabase): Promise<number> {
  let n = 0;
  await db.withTransactionAsync(async () => {
    await db.runAsync(`DELETE FROM foto WHERE entri_id LIKE 'contoh-%'`);
    const r = await db.runAsync(`DELETE FROM entri WHERE id LIKE 'contoh-%'`);
    n = r.changes;
  });
  return n;
}

export async function jumlahContoh(db: SQLiteDatabase): Promise<number> {
  const r = await db.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM entri WHERE id LIKE 'contoh-%'`);
  return r?.n ?? 0;
}