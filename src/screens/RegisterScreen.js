import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useAuth } from '../AuthContext';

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

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  const goToLogin = () => navigation.navigate('Login');

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password || !confirm) {
      setError('Semua kolom wajib diisi.');
      return;
    }
    if (!email.includes('@')) {
      setError('Format email belum benar.');
      return;
    }
    if (password.length < 8) {
      setError('Kata sandi minimal 8 karakter.');
      return;
    }
    if (password !== confirm) {
      setError('Ulangi kata sandi tidak sama.');
      return;
    }
    const pesan = await register(name, email, password);
    setError(pesan);
    if (!pesan) goToLogin();
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.container}>
        <Text style={styles.title}>Buat akun</Text>
        <Text style={styles.subtitle}>Satu akun untuk semua berkasmu.</Text>

        <Field
          label="Nama lengkap"
          placeholder="Nama kamu"
          value={name}
          onChangeText={setName}
        />
        <Field
          label="Email"
          placeholder="nama@email.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Field
          label="Kata sandi"
          placeholder="Minimal 8 karakter"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <Field
          label="Ulangi kata sandi"
          placeholder="••••••••"
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable style={styles.primaryButton} onPress={handleRegister}>
          <Text style={styles.primaryText}>Daftar</Text>
        </Pressable>

        <Pressable style={styles.secondaryButton} onPress={goToLogin}>
          <Text style={styles.secondaryText}>Sudah punya akun? Masuk</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F3F6F8',
  },
  content: {
    flexGrow: 1,
    paddingTop: 56,
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  container: {
    width: '100%',
    maxWidth: 342,
    alignSelf: 'center',
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#14232E',
  },
  subtitle: {
    fontSize: 14,
    color: '#647783',
  },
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
  error: {
    color: '#B3362D',
    fontSize: 14,
  },
  primaryButton: {
    height: 48,
    borderRadius: 8,
    backgroundColor: '#0F5C6E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryButton: {
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#0F5C6E',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: {
    color: '#0F5C6E',
    fontSize: 14,
    fontWeight: '700',
  },
});