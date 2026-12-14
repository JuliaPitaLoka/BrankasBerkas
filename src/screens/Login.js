import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { useAuth } from "../AuthContext";

const CONTOH = [
  ["KTP.pdf", "Dokumen identitas, 245 KB"],
  ["Laporan.pdf", "Dokumen kerja, 1,2 MB"],
  ["Foto.jpg", "Foto, 822 KB"],
];

export default function Login({ navigation }) {
  const { width } = useWindowDimensions();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const isMobile = width <= 430;

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setMessage("Email dan kata sandi wajib diisi.");
      return;
    }

    // Kalau berhasil, App.js otomatis membuka halaman berkas
    setMessage(await login(email, password));
  };

  const handleRegister = () => {
    navigation.navigate("Register");
  };

  // Layar lebar: mengikuti desain Web Login di Figma
  if (width >= 900) {
    return (
      <View style={web.page}>
        <View style={web.left}>
          <View style={web.leftContent}>
            <Text style={web.icon}>🔒</Text>
            <Text style={web.brand}>Secure File Vault</Text>
            <Text style={web.tagline}>
              File dienkripsi di perangkatmu sebelum disimpan.
            </Text>
            {CONTOH.map(([nama, info]) => (
              <View key={nama} style={web.card}>
                <Text style={web.cardIcon}>📄</Text>
                <View style={web.cardText}>
                  <Text style={web.cardName}>{nama}</Text>
                  <Text style={web.cardInfo}>{info}</Text>
                </View>
                <Text style={web.cardIcon}>🔒</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={web.right}>
          <View style={web.form}>
            <Text style={web.heading}>Masuk ke akunmu</Text>
            <TextInput
              style={web.input}
              placeholder="Email"
              placeholderTextColor="#7A869A"
              accessibilityLabel="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              onSubmitEditing={handleLogin}
            />
            <TextInput
              style={web.input}
              placeholder="Kata sandi"
              placeholderTextColor="#7A869A"
              accessibilityLabel="Kata sandi"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              onSubmitEditing={handleLogin}
            />
            <Pressable style={web.button} onPress={handleLogin}>
              <Text style={web.buttonText}>Masuk</Text>
            </Pressable>
            <Pressable onPress={handleRegister}>
              <Text style={web.link}>Belum punya akun? Daftar di sini</Text>
            </Pressable>
            {message !== "" && <Text style={styles.message}>{message}</Text>}
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            styles.loginPage,
            !isMobile && styles.desktopPreview,
          ]}
        >
          <Text style={styles.title}>
            Brankas Berkas
          </Text>

          <Text style={styles.subtitle}>
            Masuk untuk membuka brankasmu.
          </Text>

          <View style={styles.form}>
            <View style={styles.field}>
              <Text style={styles.label}>Email</Text>

              <TextInput
                style={styles.input}
                placeholder="nama@email.com"
                placeholderTextColor="#647783"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Kata sandi</Text>

              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor="#647783"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
              />
            </View>

            <Pressable
              onPress={handleLogin}
              style={({ pressed }) => [
                styles.loginButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.loginButtonText}>
                Masuk
              </Text>
            </Pressable>

            <Pressable
              onPress={handleRegister}
              style={({ pressed }) => [
                styles.registerButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.registerButtonText}>
                Buat akun baru
              </Text>
            </Pressable>

            {message !== "" && (
              <Text style={styles.message}>
                {message}
              </Text>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F3F6F8",
  },

  scrollContent: {
    flexGrow: 1,
    alignItems: "center",
  },

  loginPage: {
    width: "100%",
    maxWidth: 390,
    minHeight: 844,
    paddingTop: 56,
    paddingRight: 24,
    paddingBottom: 32,
    paddingLeft: 24,
    backgroundColor: "#F3F6F8",
  },

  desktopPreview: {
    marginVertical: 20,
  },

  title: {
    color: "#14232E",
    fontSize: 26,
    fontWeight: "700",
    lineHeight: 32,
    marginBottom: 8,
  },

  subtitle: {
    color: "#647783",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },

  form: {
    width: "100%",
    gap: 16,
  },

  field: {
    width: "100%",
    gap: 8,
  },

  label: {
    color: "#14232E",
    fontSize: 13,
    fontWeight: "600",
  },

  input: {
    height: 49,
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D5DFE5",
    borderRadius: 8,
    paddingHorizontal: 13,
    fontSize: 13,
    color: "#14232E",
    outlineStyle: "none",
  },

  loginButton: {
    height: 49,
    width: "100%",
    backgroundColor: "#0F5C6E",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },

  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },

  registerButton: {
    height: 49,
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#0F5C6E",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },

  registerButtonText: {
    color: "#0F5C6E",
    fontSize: 13,
    fontWeight: "700",
  },

  pressed: {
    opacity: 0.8,
  },

  message: {
    color: "#A33B32",
    fontSize: 12,
    lineHeight: 18,
  },
});

const web = StyleSheet.create({
  page: { flex: 1, flexDirection: "row", backgroundColor: "#FFFFFF" },
  left: {
    width: "56.5%",
    backgroundColor: "#0F2A5C",
    justifyContent: "center",
    alignItems: "center",
    padding: 48,
  },
  leftContent: { width: "100%", maxWidth: 620, gap: 18 },
  icon: { fontSize: 44 },
  brand: { color: "#FFFFFF", fontSize: 42, fontWeight: "700" },
  tagline: { color: "#C9D3E8", fontSize: 16, marginBottom: 6 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 14,
  },
  cardIcon: { fontSize: 18 },
  cardText: { flex: 1 },
  cardName: { color: "#14213D", fontSize: 15, fontWeight: "700" },
  cardInfo: { color: "#7A869A", fontSize: 12, marginTop: 4 },
  right: { flex: 1, justifyContent: "center", alignItems: "center", padding: 32 },
  form: { width: "100%", maxWidth: 380, gap: 16 },
  heading: { color: "#14213D", fontSize: 28, fontWeight: "700" },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: "#D6DCE8",
    borderRadius: 8,
    paddingHorizontal: 14,
    fontSize: 14,
    color: "#14213D",
  },
  button: {
    height: 48,
    borderRadius: 8,
    backgroundColor: "#1F4E9D",
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
  link: { color: "#1F4E9D", fontSize: 13 },
});
