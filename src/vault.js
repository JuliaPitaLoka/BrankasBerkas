// Enkripsi berkas untuk versi web (AES-GCM + PBKDF2).
// Isi berkas terenkripsi disimpan di IndexedDB milik browser.

const DB = 'brankas-isi';
const STORE = 'berkas';

export const didukung = () =>
  typeof indexedDB !== 'undefined' && !!globalThis.crypto?.subtle;

function jalankan(mode, aksi) {
  return new Promise((resolve, reject) => {
    const buka = indexedDB.open(DB, 1);
    buka.onupgradeneeded = () => buka.result.createObjectStore(STORE);
    buka.onerror = () => reject(buka.error);
    buka.onsuccess = () => {
      const db = buka.result;
      const tx = db.transaction(STORE, mode);
      const req = aksi(tx.objectStore(STORE));
      tx.oncomplete = () => {
        db.close();
        resolve(req.result);
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}

async function buatKunci(frasa, salt) {
  const dasar = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(frasa),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
    dasar,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

// Mengunci isi berkas, mengembalikan SHA-256 berkas asli
export async function simpanTerenkripsi(blobId, isi, frasa) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const kunci = await buatKunci(frasa, salt);
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, kunci, isi);
  await jalankan('readwrite', (s) => s.put({ salt, iv, data }, blobId));
  const hash = await crypto.subtle.digest('SHA-256', isi);
  return Array.from(new Uint8Array(hash), (b) =>
    b.toString(16).padStart(2, '0')
  ).join('');
}

// Membuka kunci. Gagal (error) kalau frasa salah atau isi berubah
export async function bukaTerenkripsi(blobId, frasa) {
  const simpanan = await jalankan('readonly', (s) => s.get(blobId));
  if (!simpanan) throw new Error('Isi berkas tidak ditemukan');
  const kunci = await buatKunci(frasa, simpanan.salt);
  return crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: simpanan.iv },
    kunci,
    simpanan.data
  );
}

export const hapusIsi = (blobId) =>
  jalankan('readwrite', (s) => s.delete(blobId));