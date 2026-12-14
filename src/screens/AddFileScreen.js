import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useFiles } from '../FilesContext';
import { didukung, simpanTerenkripsi } from '../vault';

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

export default function AddFileScreen({ navigation }) {
  const { addFile } = useFiles();
  const [file, setFile] = useState(null);
  const [note, setNote] = useState('');
  const [phrase, setPhrase] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const pickFile = async () => {
    const result = await DocumentPicker.getDocumentAsync();
    if (result.canceled) return;

    const picked = result.assets[0];
    if (picked.size > MAX_SIZE) {
      setFile(null);
      setError('Ukuran berkas lebih dari 5 MB.');
      return;
    }
    setFile(picked);
    setError('');
  };

  const handleSubmit = async () => {
    if (busy) return;
    if (!file) {
      setError('Pilih berkas terlebih dahulu.');
      return;
    }
    if (phrase.length < 12) {
      setError('Frasa sandi minimal 12 karakter.');
      return;
    }
    if (phrase !== confirm) {
      setError('Ulangi frasa sandi tidak sama.');
      return;
    }
    setError('');
    const size =
      file.size >= 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`;

    if (!didukung()) {
      setError('Enkripsi baru tersedia di versi web.');
      return;
    }

    setBusy(true);
    try {
      const isi = await (await fetch(file.uri)).arrayBuffer();
      const blobId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const sha256 = await simpanTerenkripsi(blobId, isi, phrase);
      addFile({ name: file.name, size, note, blobId, sha256 });
      navigation.popTo('FileList');
    } catch (e) {
      console.warn(e);
      setError('Berkas gagal dienkripsi atau disimpan.');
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
        <Text style={styles.title}>Tambah berkas</Text>
        <Text style={styles.subtitle}>
          Berkas dienkripsi di perangkatmu sebelum diunggah.
        </Text>

        <Pressable style={styles.outlineButton} onPress={pickFile}>
          <Text style={styles.outlineText} numberOfLines={1}>
            {file ? file.name : 'Pilih berkas (maks. 5 MB)'}
          </Text>
        </Pressable>

        <Field
          label="Catatan"
          placeholder="Opsional"
          value={note}
          onChangeText={setNote}
        />
        <Field
          label="Frasa sandi"
          placeholder="Minimal 12 karakter"
          value={phrase}
          onChangeText={setPhrase}
          secureTextEntry
        />
        <Field
          label="Ulangi frasa sandi"
          placeholder="••••••••••••"
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
        />

        <Text style={styles.warning}>
          Frasa sandi tidak disimpan. Kalau lupa, berkas tidak bisa dibuka lagi.
        </Text>
        {error ? <Text style={styles.warning}>{error}</Text> : null}

        <Pressable style={styles.primaryButton} onPress={handleSubmit}>
          <Text style={styles.primaryText}>
            {busy ? 'Mengenkripsi...' : 'Enkripsi dan unggah'}
          </Text>
        </Pressable>

        <Pressable
          style={styles.outlineButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.outlineText}>Batal</Text>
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
  label: { fontSize: 14, fontWeight: '700', color: '#14232E', marginBottom: 6 },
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
  warning: { color: '#B3362D', fontSize: 14 },
  primaryButton: {
    height: 48,
    borderRadius: 8,
    backgroundColor: '#0F5C6E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  outlineButton: {
    height: 48,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#0F5C6E',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineText: { color: '#0F5C6E', fontSize: 14, fontWeight: '700' },
});