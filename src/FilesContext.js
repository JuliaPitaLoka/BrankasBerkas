import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'brankas-berkas';

// Tiga berkas bawaan: boleh diedit, tidak boleh dihapus
const BAWAAN = [
  { id: '1', name: 'KTP.pdf', size: '420 KB', note: '', builtIn: true },
  { id: '2', name: 'Transkrip.pdf', size: '1,2 MB', note: '', builtIn: true },
  { id: '3', name: 'Catatan.docx', size: '86 KB', note: '', builtIn: true },
];

const FilesContext = createContext(null);

export function FilesProvider({ children }) {
  const [files, setFiles] = useState(BAWAAN);
  const [ready, setReady] = useState(false);
  const [canSave, setCanSave] = useState(true);

  // Baca data tersimpan saat aplikasi dibuka
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((text) => {
        if (!text) return;
        const saved = JSON.parse(text);
        const bawaan = BAWAAN.map(
          (item) => saved.find((f) => f.id === item.id) ?? item
        );
        const tambahan = saved.filter((f) => !f.builtIn);
        setFiles([...bawaan, ...tambahan]);
      })
      .catch(() => setCanSave(false)) // jangan timpa data yang gagal dibaca
      .finally(() => setReady(true));
  }, []);

  // Simpan setiap kali daftar berubah
  useEffect(() => {
    if (!ready || !canSave) return;
    AsyncStorage.setItem(KEY, JSON.stringify(files)).catch((e) =>
      console.warn('Gagal menyimpan', e)
    );
  }, [files, ready, canSave]);

  const addFile = (file) =>
    setFiles((list) => [
      ...list,
      { ...file, id: String(Date.now()), builtIn: false },
    ]);

  const updateFile = (id, changes) =>
    setFiles((list) =>
      list.map((f) => (f.id === id ? { ...f, ...changes } : f))
    );

  const deleteFile = (id) =>
    setFiles((list) => list.filter((f) => f.id !== id || f.builtIn));

  if (!ready) return null;

  return (
    <FilesContext.Provider value={{ files, addFile, updateFile, deleteFile }}>
      {children}
    </FilesContext.Provider>
  );
}

export const useFiles = () => useContext(FilesContext);