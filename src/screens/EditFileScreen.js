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
import { didukung, simpanTerenkripsi, hapusIsi } from '../vault';
import * as DocumentPicker from 'expo-document-picker';

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

function Field({ label, ...inputProps }) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        placeholderTextColor="#647783"
        accessibilityLabel={label}
        {...inputProps}
      />
    </View>
  );
}

export default function EditFileScreen({ navigation, route }) {
  // Nilai cadangan dipakai kalau halaman ini dibuka langsung
  const { files, updateFile } = useFiles();
  const id = route.params?.file?.id ?? '1';
  const file = files.find((f) => f.id === id) ?? { name: '', note: '' };

  const [name, setName] = useState(file.name);
  const [note, setNote] = useState(file.note ?? '');
  const [newFile, setNewFile] = useState(null);
  const [phrase, setPhrase] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const pickFile = async () => {
    const result = await DocumentPicker.getDocumentAsync();
    if (result.canceled) return;

    const picked = result.assets[0];
    if (picked.size > MAX_SIZE) {
      setNewFile(null);
      setError('Ukuran berkas lebih dari 5 MB.');
      return;
    }
    setNewFile(picked);
    // Ikut memakai nama berkas baru kalau nama belum diubah
    if (name === file.name) setName(picked.name);
    setError('');
  };

  const handleSave = async () => {
    if (busy) return;
    if (!name.trim()) {
      setError('Nama berkas wajib diisi.');
      return;
    }
    if (newFile && phrase.length < 12) {
      setError('Frasa sandi minimal 12 karakter.');
      return;
    }
    setError('');
    const changes = { name: name.trim(), note };

    if (newFile) {
      if (!didukung()) {
        setError('Ganti berkas baru tersedia di versi web.');
        return;
      }
      setBusy(true);
      try {
        const isi = await (await fetch(newFile.uri)).arrayBuffer();
        const blobId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        changes.sha256 = await simpanTerenkripsi(blobId, isi, phrase);
        changes.blobId = blobId;
        changes.size =
          newFile.size >= 1024 * 1024
            ? `${(newFile.size / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`
            : `${Math.max(1, Math.round(newFile.size / 1024))} KB`;
      } catch (e) {
        console.warn(e);
        setError('Berkas gagal dienkripsi atau disimpan.');
        setBusy(false);
        return;
      }
    }

    const isiLama = file.blobId;
    updateFile(id, changes);
    // Buang isi lama setelah diganti
    if (changes.blobId && isiLama) hapusIsi(isiLama).catch(console.warn);
    navigation.goBack();
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.container}>
        <Text style={styles.title}>Edit berkas</Text>
        <Text style={styles.subtitle}>
          Ubah nama, catatan, atau ganti isi berkas.
        </Text>

        <Field label="Nama berkas" value={name} onChangeText={setName} />
        <Field
          label="Catatan"
          placeholder="Opsional"
          value={note}
          onChangeText={setNote}
        />

        <Pressable style={styles.button} onPress={pickFile}>
          <Text style={styles.buttonText} numberOfLines={1}>
            {newFile ? newFile.name : 'Ganti berkas'}
          </Text>
        </Pressable>

        <Field
          label="Frasa sandi (jika ganti berkas)"
          placeholder="••••••••••••"
          value={phrase}
          onChangeText={setPhrase}
          secureTextEntry
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable style={[styles.button, styles.primary]} onPress={handleSave}>
          <Text style={[styles.buttonText, styles.primaryText]}>
            {busy ? 'Menyimpan...' : 'Simpan perubahan'}
          </Text>
        </Pressable>

        <Pressable style={styles.button} onPress={() => navigation.goBack()}>
          <Text style={styles.buttonText}>Batal</Text>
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
  subtitle: { fontSize: 14, color: '#647783' },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#14232E',
    marginBottom: 6,
  },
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
  error: { color: '#B3362D', fontSize: 14 },
  button: {
    height: 48,
    paddingHorizontal: 12,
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
});