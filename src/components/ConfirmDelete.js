import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useFiles } from '../FilesContext';
import { didukung, hapusIsi } from '../vault';

export default function ConfirmDelete({ navigation, route }) {
  // Nilai cadangan dipakai kalau halaman ini dibuka langsung
  const { deleteFile } = useFiles();
  const file = route.params?.file ?? { name: '' };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.container}>
        <Text style={styles.title}>Hapus {file.name}?</Text>
        <Text style={styles.subtitle}>
          Berkas terenkripsi akan dihapus permanen dan tidak bisa dikembalikan.
        </Text>

        <Pressable
          style={[styles.button, styles.danger]}
          onPress={() => {
            deleteFile(file.id);
            // Buang juga isi terenkripsinya
            if (file.blobId && didukung()) {
              hapusIsi(file.blobId).catch(console.warn);
            }
            navigation.popTo('FileList');
          }}
        >
          <Text style={[styles.buttonText, styles.dangerText]}>Hapus berkas</Text>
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
  subtitle: { fontSize: 14, lineHeight: 20, color: '#647783' },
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
  danger: { backgroundColor: '#B3362D', borderColor: '#B3362D' },
  dangerText: { color: '#FFFFFF' },
});