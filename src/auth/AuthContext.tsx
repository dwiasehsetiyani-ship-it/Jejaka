import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as Auth from './auth';
import type { HasilAuth, HasilHapus, User } from './auth';

type NilaiAuth = {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<HasilAuth>;
  signUp: (nama: string, email: string, password: string) => Promise<HasilAuth>;
  signOut: () => Promise<void>;
  hapusAkun: (password: string, sebelumHapus?: () => Promise<void>) => Promise<HasilHapus>;
};

const AuthContext = createContext<NilaiAuth | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let aktif = true;
    (async () => {
      await Auth.bersihkanDatabaseLama();
      const u = await Auth.ambilSesi();
      if (aktif) {
        setUser(u);
        setLoading(false);
      }
    })();
    return () => {
      aktif = false;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const hasil = await Auth.masuk(email, password);
    if (hasil.ok) setUser(hasil.user);
    return hasil;
  }, []);

  const signUp = useCallback(async (nama: string, email: string, password: string) => {
    const hasil = await Auth.daftar(nama, email, password);
    if (hasil.ok) setUser(hasil.user);
    return hasil;
  }, []);

  const signOut = useCallback(async () => {
    await Auth.keluar();
    setUser(null);
  }, []);

  const hapusAkun = useCallback(
    async (password: string, sebelumHapus?: () => Promise<void>): Promise<HasilHapus> => {
      if (!user) return { ok: false, error: 'Kamu belum masuk.' };
      const hasil = await Auth.hapusAkun(user.id, password, sebelumHapus);
      if (hasil.ok) setUser(null);
      return hasil;
    },
    [user]
  );

  const nilai = useMemo(
    () => ({ user, loading, signIn, signUp, signOut, hapusAkun }),
    [user, loading, signIn, signUp, signOut, hapusAkun]
  );

  return <AuthContext.Provider value={nilai}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam <AuthProvider>');
  return ctx;
}