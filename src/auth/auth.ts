import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import * as SQLite from 'expo-sqlite';

const USERS_KEY = 'jejaka.users';
const SESSION_KEY = 'jejaka.session';
const HAPUS_DB_KEY = 'jejaka.hapusDb';
const DB_LAMA = 'jejaka.db';

export type User = { id: string; nama: string; email: string; dbNama: string };
type UserTersimpan = User & { salt: string; hash: string; dibuatPada: string };
type UserLama = Omit<UserTersimpan, 'dbNama'> & { dbNama?: string };
export type HasilAuth = { ok: true; user: User } | { ok: false; error: string };
export type HasilHapus = { ok: true } | { ok: false; error: string };

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Akun yang dibuat sebelum ada database per akun belum punya dbNama.
// Akun pertama mengambil jejaka.db (data lama), akun lain dapat file sendiri.
async function bacaUsers(): Promise<UserTersimpan[]> {
  try {
    const raw = await AsyncStorage.getItem(USERS_KEY);
    const daftar: UserLama[] = raw ? JSON.parse(raw) : [];
    let berubah = false;
    const hasil = daftar.map((u, i) => {
      if (u.dbNama) return u as UserTersimpan;
      berubah = true;
      return { ...u, dbNama: i === 0 ? DB_LAMA : `jejaka-${u.id}.db` } as UserTersimpan;
    });
    if (berubah) await AsyncStorage.setItem(USERS_KEY, JSON.stringify(hasil));
    return hasil;
  } catch {
    return [];
  }
}

async function tulisUsers(users: UserTersimpan[]) {
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
}

async function bacaAntreanHapus(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(HAPUS_DB_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function keHex(bytes: Uint8Array) {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function hashPassword(password: string, salt: string) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
}

function userPublik(u: UserTersimpan): User {
  return { id: u.id, nama: u.nama, email: u.email, dbNama: u.dbNama };
}

export async function daftar(nama: string, email: string, password: string): Promise<HasilAuth> {
  const namaBersih = nama.trim();
  const emailBersih = email.trim().toLowerCase();

  if (!namaBersih) return { ok: false, error: 'Nama wajib diisi.' };
  if (!POLA_EMAIL.test(emailBersih)) return { ok: false, error: 'Format email tidak valid.' };
  if (password.length < 6) return { ok: false, error: 'Password minimal 6 karakter.' };

  const users = await bacaUsers();
  if (users.some((u) => u.email === emailBersih)) {
    return { ok: false, error: 'Email ini sudah terdaftar. Silakan masuk.' };
  }

  const antre = await bacaAntreanHapus();
  const pakaiDbLama = users.length === 0 && !antre.includes(DB_LAMA);

  const id = Crypto.randomUUID();
  const salt = keHex(Crypto.getRandomBytes(16));
  const hash = await hashPassword(password, salt);
  const baru: UserTersimpan = {
    id,
    nama: namaBersih,
    email: emailBersih,
    dbNama: pakaiDbLama ? DB_LAMA : `jejaka-${id}.db`,
    salt,
    hash,
    dibuatPada: new Date().toISOString(),
  };

  await tulisUsers([...users, baru]);
  await SecureStore.setItemAsync(SESSION_KEY, baru.id);
  return { ok: true, user: userPublik(baru) };
}

export async function masuk(email: string, password: string): Promise<HasilAuth> {
  const emailBersih = email.trim().toLowerCase();
  if (!emailBersih || !password) {
    return { ok: false, error: 'Email dan password wajib diisi.' };
  }

  const users = await bacaUsers();
  const user = users.find((u) => u.email === emailBersih);
  if (!user) return { ok: false, error: 'Email atau password salah.' };

  const hash = await hashPassword(password, user.salt);
  if (hash !== user.hash) return { ok: false, error: 'Email atau password salah.' };

  await SecureStore.setItemAsync(SESSION_KEY, user.id);
  return { ok: true, user: userPublik(user) };
}

export async function keluar() {
  await SecureStore.deleteItemAsync(SESSION_KEY);
}

export async function ambilSesi(): Promise<User | null> {
  try {
    const id = await SecureStore.getItemAsync(SESSION_KEY);
    if (!id) return null;
    const users = await bacaUsers();
    const user = users.find((u) => u.id === id);
    return user ? userPublik(user) : null;
  } catch {
    return null;
  }
}

// Hapus akun: password diverifikasi dulu. `sebelumHapus` dijalankan setelah password benar
// dan sebelum akun dihapus (dipakai untuk mengosongkan data akun). File database akun
// dimasukkan ke antrean dan dihapus saat aplikasi dibuka lagi, setelah koneksinya tertutup.
export async function hapusAkun(
  id: string,
  password: string,
  sebelumHapus?: () => Promise<void>
): Promise<HasilHapus> {
  if (!password) return { ok: false, error: 'Masukkan password untuk melanjutkan.' };

  const users = await bacaUsers();
  const user = users.find((u) => u.id === id);
  if (!user) return { ok: false, error: 'Akun tidak ditemukan.' };

  const hash = await hashPassword(password, user.salt);
  if (hash !== user.hash) return { ok: false, error: 'Password salah.' };

  if (sebelumHapus) await sebelumHapus();

  const antre = await bacaAntreanHapus();
  await AsyncStorage.setItem(HAPUS_DB_KEY, JSON.stringify([...antre, user.dbNama]));
  await tulisUsers(users.filter((u) => u.id !== id));
  await SecureStore.deleteItemAsync(SESSION_KEY);
  return { ok: true };
}

// Dipanggil sekali saat aplikasi dibuka, sebelum database mana pun dibuka.
export async function bersihkanDatabaseLama() {
  try {
    const antre = await bacaAntreanHapus();
    if (antre.length === 0) return;
    const users = await bacaUsers();
    const dipakai = new Set(users.map((u) => u.dbNama));
    for (const nama of antre) {
      if (dipakai.has(nama)) continue;
      try {
        await SQLite.deleteDatabaseAsync(nama);
      } catch {}
    }
    await AsyncStorage.removeItem(HAPUS_DB_KEY);
  } catch {}
}