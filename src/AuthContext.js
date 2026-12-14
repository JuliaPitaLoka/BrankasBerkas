import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

const AKUN = 'brankas-akun';
const SESI = 'brankas-sesi';
const AuthContext = createContext(null);

// Kata sandi tidak disimpan asli, hanya hasil hash-nya
const hash = (sandi, salt) =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, salt + sandi);

const bacaAkun = async () =>
  JSON.parse((await AsyncStorage.getItem(AKUN)) || '[]');

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  // Pulihkan sesi login saat aplikasi dibuka
  useEffect(() => {
    AsyncStorage.getItem(SESI)
      .then((teks) => teks && setUser(JSON.parse(teks)))
      .catch(console.warn)
      .finally(() => setReady(true));
  }, []);

  // register dan login mengembalikan pesan error, atau '' kalau berhasil
  const register = async (name, email, password) => {
    const alamat = email.trim().toLowerCase();
    const daftar = await bacaAkun();
    if (daftar.some((a) => a.email === alamat)) return 'Email sudah terdaftar.';
    const salt = Crypto.randomUUID();
    daftar.push({
      name: name.trim(),
      email: alamat,
      salt,
      hash: await hash(password, salt),
    });
    await AsyncStorage.setItem(AKUN, JSON.stringify(daftar));
    return '';
  };

  const login = async (email, password) => {
    const alamat = email.trim().toLowerCase();
    const akun = (await bacaAkun()).find((a) => a.email === alamat);
    if (!akun || akun.hash !== (await hash(password, akun.salt))) {
      return 'Email atau kata sandi salah.';
    }
    const sesi = { name: akun.name, email: akun.email };
    await AsyncStorage.setItem(SESI, JSON.stringify(sesi));
    setUser(sesi);
    return '';
  };

  const logout = async () => {
    await AsyncStorage.removeItem(SESI);
    setUser(null);
  };

  if (!ready) return null;

  return (
    <AuthContext.Provider value={{ user, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
