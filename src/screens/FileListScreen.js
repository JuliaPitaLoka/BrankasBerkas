import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { useAuth } from '../AuthContext';
import { useFiles } from '../FilesContext';

// Kategori ditebak dari nama atau jenis berkas
function kategori(nama) {
  if (/ktp|ijazah|paspor/i.test(nama)) return 'Dokumen identitas';
  if (/\.(jpe?g|png|gif|webp)$/i.test(nama)) return 'Foto';
  return 'Dokumen';
}

// Berkas tambahan menyimpan waktu unggah di id-nya
function tanggal(file) {
  const waktu = file.builtIn ? NaN : Number(file.id);
  if (!waktu) return '10 Des 2026';
  return new Date(waktu).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function FileListScreen({ navigation }) {
  const { files } = useFiles();
  const [query, setQuery] = useState('');
  const [info, setInfo] = useState('');
  const { logout } = useAuth();
  const { width } = useWindowDimensions();

  const visibleFiles = files.filter((file) =>
    file.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  // Layar lebar: mengikuti desain Web Daftar File di Figma
  if (width >= 900) {
    const hapus = (file) => {
      if (file.builtIn) {
        setInfo('Berkas bawaan tidak bisa dihapus.');
        return;
      }
      setInfo('');
      navigation.navigate('ConfirmDelete', { file });
    };

    const aksi = (label, ikon, onPress) => (
      <Pressable
        style={web.action}
        onPress={onPress}
        accessibilityLabel={label}
        title={label}
      >
        <Text style={web.actionText}>{ikon}</Text>
      </Pressable>
    );

    return (
      <View style={web.page}>
        <View style={web.sidebar}>
          <Text style={web.brand}>🔒  Secure File Vault</Text>
          <View style={[web.menu, web.menuActive]}>
            <Text style={web.menuText}>📄  Berkasku</Text>
          </View>
          <Pressable
            style={web.menu}
            onPress={() => navigation.navigate('AddFile')}
          >
            <Text style={web.menuText}>⬆  Tambah berkas</Text>
          </Pressable>
          <Pressable
            style={[web.menu, web.logout]}
            onPress={logout}
          >
            <Text style={web.menuText}>↩  Keluar</Text>
          </Pressable>
        </View>

        <ScrollView style={web.main} contentContainerStyle={web.mainContent}>
          <View style={web.header}>
            <View>
              <Text style={web.title}>Berkasku</Text>
              <Text style={web.muted}>Kelola semua file terenkripsimu</Text>
            </View>
            <View style={web.tools}>
              <TextInput
                style={web.search}
                placeholder="Cari file"
                placeholderTextColor="#7A869A"
                accessibilityLabel="Cari"
                value={query}
                onChangeText={setQuery}
              />
              <Pressable
                style={web.button}
                onPress={() => navigation.navigate('AddFile')}
              >
                <Text style={web.buttonText}>⬆  Tambah berkas</Text>
              </Pressable>
            </View>
          </View>

          {info ? <Text style={web.info}>{info}</Text> : null}

          <View style={web.table}>
            <View style={[web.row, web.headRow]}>
              <Text style={[web.wide, web.head]}>Nama file</Text>
              <Text style={[web.wide, web.head]}>Kategori</Text>
              <Text style={[web.col, web.head]}>Ukuran</Text>
              <Text style={[web.col, web.head]}>Diunggah</Text>
              <Text style={[web.col, web.head]}>Aksi</Text>
            </View>
            {visibleFiles.map((file) => (
              <View key={file.id} style={web.row}>
                <Pressable
                  style={web.wide}
                  onPress={() => navigation.navigate('Detail', { file })}
                >
                  <Text style={web.name}>{file.name}</Text>
                </Pressable>
                <Text style={[web.wide, web.cell]}>{kategori(file.name)}</Text>
                <Text style={[web.col, web.cell]}>{file.size}</Text>
                <Text style={[web.col, web.cell]}>{tanggal(file)}</Text>
                <View style={[web.col, web.actions]}>
                  {aksi(`Unduh ${file.name}`, '⬇', () =>
                    navigation.navigate('Detail', { file })
                  )}
                  {aksi(`Edit ${file.name}`, '✎', () =>
                    navigation.navigate('Edit', { file })
                  )}
                  {aksi(`Hapus ${file.name}`, '🗑', () => hapus(file))}
                </View>
              </View>
            ))}
            {visibleFiles.length === 0 ? (
              <Text style={[web.muted, web.empty]}>Berkas tidak ditemukan.</Text>
            ) : null}
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.container}>
        <Text style={styles.title}>Berkasku</Text>
        <Text style={styles.subtitle}>
          {files.length} berkas tersimpan terenkripsi.
        </Text>

        <View>
          <Text style={styles.label}>Cari</Text>
          <TextInput
            style={styles.input}
            placeholder="Nama berkas"
            placeholderTextColor="#647783"
            accessibilityLabel="Cari"
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
          />
        </View>

        {visibleFiles.map((file) => (
          <Pressable
            key={file.id}
            style={styles.card}
            onPress={() => navigation.navigate('Detail', { file })}
          >
            <View style={styles.accent} />
            <View>
              <Text style={styles.fileName}>{file.name}</Text>
              <Text style={styles.fileInfo}>{file.size}, terkunci</Text>
            </View>
          </Pressable>
        ))}

        {visibleFiles.length === 0 ? (
          <Text style={styles.subtitle}>Berkas tidak ditemukan.</Text>
        ) : null}

        <Pressable
          style={styles.primaryButton}
          onPress={() => navigation.navigate('AddFile')}
        >
          <Text style={styles.primaryText}>Tambah berkas</Text>
        </Pressable>

        <Pressable
          style={styles.logoutButton}
          onPress={logout}
        >
          <Text style={styles.logoutText}>Keluar</Text>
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
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
  },
  accent: { width: 6, height: 42, borderRadius: 3, backgroundColor: '#0F5C6E' },
  fileName: { fontSize: 15, fontWeight: '700', color: '#14232E' },
  fileInfo: { fontSize: 13, color: '#647783', marginTop: 4 },
  primaryButton: {
    height: 48,
    borderRadius: 8,
    backgroundColor: '#0F5C6E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  logoutButton: {
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#B3362D',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: { color: '#B3362D', fontSize: 14, fontWeight: '700' },
});
const web = StyleSheet.create({
  page: { flex: 1, flexDirection: 'row', backgroundColor: '#F5F7FB' },
  sidebar: { width: 240, backgroundColor: '#0F2A5C', padding: 20, gap: 10 },
  brand: { color: '#FFFFFF', fontSize: 16, fontWeight: '700', marginBottom: 20 },
  menu: { padding: 12, borderRadius: 8 },
  menuActive: { backgroundColor: '#1F4E9D' },
  menuText: { color: '#FFFFFF', fontSize: 14 },
  logout: { marginTop: 'auto' },
  main: { flex: 1 },
  mainContent: { padding: 40, gap: 24 },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 16,
  },
  title: { fontSize: 28, fontWeight: '700', color: '#14213D' },
  muted: { fontSize: 14, color: '#7A869A' },
  tools: { flexDirection: 'row', gap: 12 },
  search: {
    width: 260,
    height: 44,
    borderWidth: 1,
    borderColor: '#D6DCE8',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    color: '#14213D',
  },
  button: {
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 8,
    backgroundColor: '#1F4E9D',
    justifyContent: 'center',
  },
  buttonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  info: { color: '#B3362D', fontSize: 14 },
  table: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E3E8F2',
    padding: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF1F7',
  },
  headRow: { backgroundColor: '#E8EEFA', borderRadius: 8 },
  wide: { flex: 2 },
  col: { flex: 1 },
  head: { fontSize: 13, fontWeight: '700', color: '#14213D' },
  name: { fontSize: 14, fontWeight: '700', color: '#14213D' },
  cell: { fontSize: 13, color: '#55627A' },
  actions: { flexDirection: 'row', gap: 6 },
  action: { paddingHorizontal: 6 },
  actionText: { fontSize: 16, color: '#1F4E9D' },
  empty: { padding: 14 },
});
