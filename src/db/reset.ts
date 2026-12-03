import type { SQLiteDatabase } from 'expo-sqlite';
import { hapusBerkasFoto } from '../utils/penyimpanan';

// Menghapus semua data pada database yang sedang dibuka (akun yang sedang masuk).
export async function hapusSemuaData(db: SQLiteDatabase) {
  const baris = await db.getAllAsync<{ path_berkas: string }>('SELECT path_berkas FROM foto');

  await db.withTransactionAsync(async () => {
    for (const tabel of ['foto', 'entri', 'wishlist', 'cache_geocode']) {
      await db.runAsync(`DELETE FROM ${tabel}`);
    }
  });

  hapusBerkasFoto(baris.map((b) => b.path_berkas));
}