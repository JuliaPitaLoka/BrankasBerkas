import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useFiles } from '../FilesContext';
import { didukung, bukaTerenkripsi } from '../vault';

// Menyimpan hasil dekripsi sebagai unduhan di browser
function unduh(isi, nama) {
  const url = URL.createObjectURL(new Blob([isi]));
  const link = document.createElement('a');
  link.href = url;
  link.download = nama;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function DetailFileScreen({ navigation, route }) {
  // Nilai cadangan dipakai kalau halaman ini dibuka langsung
  const { files } = useFiles();
  const id = route.params?.file?.id ?? '1';
  // Ambil data terbaru, supaya hasil edit langsung terlihat
  const file =
    files.find((f) => f.id === id) ?? route.params?.file ?? { name: '' };

  const [phrase, setPhrase] = useState('');
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleDecrypt = async () => {
    if (busy) return;
    setSuccess(false);
    if (!file.blobId) {
      setMessage(
        'Berkas ini hanya contoh dan tidak punya isi. Coba berkas yang kamu tambahkan.'
      );
      return;
    }
    if (!didukung()) {
      setMessage('Dekripsi baru tersedia di versi web.');
      return;
    }
    if (!phrase) {
      setMessage('Masukkan frasa sandi dulu.');
      return;
    }
    setMessage('');
    setBusy(true);
    try {
      const isi = await bukaTerenkripsi(file.blobId, phrase);
      unduh(isi, file.name);
      setSuccess(true);
    } catch (e) {
      // OperationError: frasa salah atau isi berubah
      if (e.name === 'OperationError') {
        navigation.navigate('Warning');
      } else {
        setMessage('Isi berkas tidak bisa dibaca di browser ini.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.container}>
        <Text style={styles.title}>{file.name}</Text>
        <Text style={styles.info}>{file.size}, diunggah 10 Des 2026</Text>
        {file.note ? <Text style={styles.info}>Catatan: {file.note}</Text> : null}
        <Text style={styles.label}>SHA-256 berkas asli</Text>
        <Text style={styles.info}>
          {file.sha256
            ? `${file.sha256.slice(0, 8)}...${file.sha256.slice(-6)}`
            : '9f2c4a7b...e81d03'}
        </Text>

        <View>
          <Text style={[styles.label, styles.inputLabel]}>Frasa sandi</Text>
          <TextInput
            style={styles.input}
            placeholder="Masukkan frasa sandi"
            placeholderTextColor="#647783"
            accessibilityLabel="Frasa sandi"
            value={phrase}
            onChangeText={(text) => {
              setPhrase(text);
              setSuccess(false);
            }}
            secureTextEntry
          />
        </View>

        {message ? <Text style={styles.message}>{message}</Text> : null}
        {success ? (
          <Text style={styles.success}>
            Frasa sandi benar. {file.name} berhasil diunduh.
          </Text>
        ) : null}

        <Pressable style={[styles.button, styles.primary]} onPress={handleDecrypt}>
          <Text style={[styles.buttonText, styles.primaryText]}>
            {busy ? 'Membuka...' : 'Dekripsi dan unduh'}
          </Text>
        </Pressable>

        <Pressable
          style={styles.button}
          onPress={() => navigation.navigate('Edit', { file })}
        >
          <Text style={styles.buttonText}>Edit</Text>
        </Pressable>

        <Pressable
          style={[styles.button, styles.danger]}
          onPress={() => {
            // Berkas bawaan tidak bisa dihapus
            if (file.builtIn) {
              setMessage('Berkas bawaan tidak bisa dihapus.');
              return;
            }
            navigation.navigate('ConfirmDelete', { file });
          }}
        >
          <Text style={[styles.buttonText, styles.dangerText]}>Hapus berkas</Text>
        </Pressable>

        <Pressable style={styles.button} onPress={() => navigation.goBack()}>
          <Text style={styles.buttonText}>Kembali</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F3F6F8' },
  content: {
    flexGrow: 1,
    paddingTop: 56,
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  container: { width: '100%', maxWidth: 342, alignSelf: 'center', gap: 16 },
  title: { fontSize: 28, fontWeight: '700', color: '#14232E' },
  info: { fontSize: 14, color: '#647783' },
  label: { fontSize: 14, fontWeight: '700', color: '#14232E' },
  inputLabel: { marginBottom: 6 },
  input: {
    height: 48,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D5DEE3',
    borderRadius: 8,
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#14232E',
  },
  message: { color: '#B3362D', fontSize: 14 },
  success: { color: '#1E7A46', fontSize: 14, fontWeight: '700' },
  button: {
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#0F5C6E',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { color: '#0F5C6E', fontSize: 14, fontWeight: '700' },
  primary: { backgroundColor: '#0F5C6E' },
  primaryText: { color: '#FFFFFF' },
  danger: { borderColor: '#B3362D' },
  dangerText: { color: '#B3362D' },
});