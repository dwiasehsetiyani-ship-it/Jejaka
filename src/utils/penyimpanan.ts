import { File } from 'expo-file-system';
import type { SQLiteDatabase } from 'expo-sqlite';

// Hanya menghitung foto yang tercatat di database akun yang sedang aktif.
export async function ukuranFoto(db: SQLiteDatabase): Promise<{ jumlah: number; byte: number }> {
  try {
    const baris = await db.getAllAsync<{ path_berkas: string }>('SELECT path_berkas FROM foto');
    let byte = 0;
    let jumlah = 0;
    for (const b of baris) {
      try {
        const f = new File(b.path_berkas);
        if (f.exists) {
          byte += f.size ?? 0;
          jumlah++;
        }
      } catch {}
    }
    return { jumlah, byte };
  } catch {
    return { jumlah: 0, byte: 0 };
  }
}

// Menghapus hanya berkas yang disebut, bukan seluruh folder foto.
export function hapusBerkasFoto(daftarPath: string[]) {
  for (const p of daftarPath) {
    try {
      const f = new File(p);
      if (f.exists) f.delete();
    } catch {}
  }
}