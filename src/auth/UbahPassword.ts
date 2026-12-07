import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

// Harus sama dengan USERS_KEY di file auth.
const USERS_KEY = 'jejaka.users';

export type HasilUbahPassword = { ok: true } | { ok: false; error: string };

type Rekam = { id: string; salt: string; hash: string; [kunci: string]: unknown };

function keHex(bytes: Uint8Array) {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function hashPassword(password: string, salt: string) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
}

export async function ubahPassword(
  id: string,
  passwordLama: string,
  passwordBaru: string
): Promise<HasilUbahPassword> {
  if (!passwordLama) return { ok: false, error: 'Masukkan password lama.' };
  if (passwordBaru.length < 6) return { ok: false, error: 'Password baru minimal 6 karakter.' };
  if (passwordBaru === passwordLama) {
    return { ok: false, error: 'Password baru harus berbeda dari password lama.' };
  }

  let users: Rekam[];
  try {
    const raw = await AsyncStorage.getItem(USERS_KEY);
    users = raw ? (JSON.parse(raw) as Rekam[]) : [];
  } catch {
    return { ok: false, error: 'Data akun tidak bisa dibaca. Coba lagi.' };
  }

  const user = users.find((u) => u.id === id);
  if (!user) return { ok: false, error: 'Akun tidak ditemukan.' };

  const hashLama = await hashPassword(passwordLama, user.salt);
  if (hashLama !== user.hash) return { ok: false, error: 'Password lama salah.' };

  // Salt baru setiap kali password diganti.
  const salt = keHex(Crypto.getRandomBytes(16));
  const hash = await hashPassword(passwordBaru, salt);
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users.map((u) => (u.id === id ? { ...u, salt, hash } : u))));
  return { ok: true };
}