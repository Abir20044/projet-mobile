import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import { useAuthModalStore } from "../store/useAuthModalStore";

// Firebase
import { auth } from "../firebase/config";

import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";

export default function AuthModal() {
  const {
    visible,
    mode,
    afterAuthPath,
    close,
    openLogin,
    openRegister,
    clearAfterAuthPath,
  } = useAuthModalStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const isLogin = mode === "login";
  const title = useMemo(() => (isLogin ? "Connexion" : "Créer un compte"), [isLogin]);

  const resetFields = () => {
    setEmail("");
    setPassword("");
  };

  const closeAll = () => {
    resetFields();
    clearAfterAuthPath();
    close();
  };

  const goAfterAuth = () => {
  router.replace("/order-details");
};

const handleSubmit = async () => {
  if (!email.trim() || !password) {
    Alert.alert("Info", "Veuillez saisir email et mot de passe.");
    return;
  }

  try {
    if (isLogin) {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } else {
      await createUserWithEmailAndPassword(auth, email.trim(), password);
    }

    closeAll();
    goAfterAuth();
  } catch (e: any) {
    const msg =
      e?.message?.includes("auth/invalid-credential")
        ? "Email ou mot de passe incorrect."
        : e?.message?.includes("auth/email-already-in-use")
        ? "Cet email est déjà utilisé."
        : e?.message?.includes("auth/weak-password")
        ? "Mot de passe trop faible."
        : "Une erreur est survenue.";
    Alert.alert("Erreur", msg);
  }
};


  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={closeAll}>
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.keyboard}
        >
          <View style={styles.sheet}>
            <View style={styles.handle} />

            <View style={styles.headerRow}>
              <Text style={styles.title}>{title}</Text>
              <TouchableOpacity onPress={closeAll} style={styles.closeBtn} hitSlop={12}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              contentContainerStyle={styles.content}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.field}>
                <Text style={styles.label}>Adresse e-mail</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="ex: name@email.com"
                  placeholderTextColor="#9aa0a6"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  style={styles.input}
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Mot de passe</Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Votre mot de passe"
                  placeholderTextColor="#9aa0a6"
                  secureTextEntry
                  style={styles.input}
                />
              </View>

              <TouchableOpacity activeOpacity={0.9} style={styles.primaryBtn} onPress={handleSubmit}>
                <Text style={styles.primaryText}>
                  {isLogin ? "Se connecter" : "Créer mon compte"}
                </Text>
              </TouchableOpacity>

              {isLogin ? (
                <TouchableOpacity
                  onPress={() => openRegister({ afterAuthPath: afterAuthPath ?? undefined })}
                  style={styles.linkBtn}
                  activeOpacity={0.8}
                >
                  <Text style={styles.linkText}>Créer un compte</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={() => openLogin({ afterAuthPath: afterAuthPath ?? undefined })}
                  style={styles.linkBtn}
                  activeOpacity={0.8}
                >
                  <Text style={styles.linkText}>J’ai déjà un compte</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity onPress={closeAll} style={styles.cancelBtn} activeOpacity={0.8}>
                <Text style={styles.cancelText}>Annuler</Text>
              </TouchableOpacity>

              {/* ✅ padding bas pour cliquer facilement */}
              <View style={{ height: 40 }} />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  keyboard: { width: "100%" },

  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingTop: 10,
    overflow: "hidden",
    maxHeight: "85%",
  },

  handle: {
    alignSelf: "center",
    width: 44,
    height: 5,
    borderRadius: 99,
    backgroundColor: "#E5E5E5",
    marginBottom: 10,
  },

  headerRow: {
    paddingHorizontal: 18,
    paddingBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#111",
  },
  closeBtn: { padding: 6 },
  closeText: { fontSize: 18, color: "#111" },

  content: {
    paddingHorizontal: 18,
    paddingBottom: 14,
  },

  field: { marginTop: 14 },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: "#333",
    marginBottom: 8,
  },
  input: {
    height: 56,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E6E6E6",
    backgroundColor: "#F7F7F7",
    paddingHorizontal: 14,
    fontSize: 16,
    color: "#111",
  },

  primaryBtn: {
    marginTop: 18,
    height: 58,
    borderRadius: 16,
    backgroundColor: "#000",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
  },

  linkBtn: {
    marginTop: 14,
    alignItems: "center",
    paddingVertical: 12,
  },
  linkText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#111",
  },

  cancelBtn: {
    marginTop: 2,
    alignItems: "center",
    paddingVertical: 12,
  },
  cancelText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#9aa0a6",
  },
});
