import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

export default function WarningModal({ navigation }) {
  return (
    <View style={styles.screen}>
      <View style={styles.container}>
        <Text style={styles.title}>Berkas tidak bisa dibuka</Text>
        <Text style={styles.subtitle}>
          Frasa sandi salah atau isi berkas sudah berubah.
        </Text>
        <Text style={styles.warning}>
          Verifikasi integritas gagal. Tidak ada berkas yang diunduh.
        </Text>

        <Pressable
          style={[styles.button, styles.primary]}
          onPress={() => navigation.goBack()}
        >
          <Text style={[styles.buttonText, styles.primaryText]}>Coba lagi</Text>
        </Pressable>

        <Pressable
          style={styles.button}
          onPress={() => navigation.popTo('FileList')}
        >
          <Text style={styles.buttonText}>Kembali ke daftar</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F3F6F8',
    paddingTop: 56,
    paddingHorizontal: 24,
  },
  container: { width: '100%', maxWidth: 342, alignSelf: 'center', gap: 16 },
  title: { fontSize: 26, fontWeight: '700', color: '#14232E' },
  subtitle: { fontSize: 14, color: '#647783' },
  warning: { fontSize: 15, fontWeight: '700', color: '#B3362D' },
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
});