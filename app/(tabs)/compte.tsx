import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  TextInput,
  Switch,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

// Firebase
import { auth } from "../../firebase/config";
import {
  onAuthStateChanged,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  User,
} from "firebase/auth";

type Mode = "login" | "register";

// Définition de l'URL API pour la synchronisation
const API_URL = "http://192.168.11.107:8082/api";

export default function MonCompteScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);

  // Form states (identiques au panier)
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  // --- ACTIONS ---

  const handleLogin = async () => {
    if (!email || !password) return Alert.alert("Erreur", "Champs requis");
    try {
      setAuthLoading(true);
      
      // 1. Connexion à Firebase (ton code actuel)
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      
      // 2. MODIFICATION : On demande au serveur MySQL quel est le rôle de cet utilisateur
      const response = await fetch(`${API_URL}/users/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          firebase_uid: cred.user.uid, 
          email: cred.user.email 
        }),
      });

      const userData = await response.json();

      // 3. MODIFICATION : Si le serveur dit que c'est un "admin", on change de page
      if (userData.role === 'admin') {
        router.replace("/admin/dashboard");
      } 
      // Sinon (si c'est un client), l'application reste sur la vue profil normale

    } catch (err) {
      console.error(err);
      Alert.alert("Erreur", "Identifiants invalides");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!email || !password || !firstName) return Alert.alert("Erreur", "Champs requis");
    try {
      setAuthLoading(true);
      
      // 1. Création du compte dans Firebase
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      
      // 2. Mise à jour du profil (Nom/Prénom)
      await updateProfile(cred.user, { displayName: `${firstName} ${lastName}` });

      // 3. MODIFICATION AJOUTÉE : Synchronisation avec MySQL (Backend)
      await fetch(`${API_URL}/users/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          firebase_uid: cred.user.uid, 
          email: cred.user.email ,
        }),
      });

      Alert.alert("Succès", "Votre compte a été créé avec succès");
      
    } catch (err: any) {
      Alert.alert("Erreur", "Impossible de créer le compte");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert("Déconnexion", "Voulez-vous vous déconnecter ?", [
      { text: "Annuler", style: "cancel" },
      { text: "Oui", onPress: () => signOut(auth) },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.center}><ActivityIndicator size="large" color="#000" /></View>
    );
  }

  // --- VUE SI CONNECTÉ ---
  if (user) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.title}>Mon Compte</Text>

          <View style={styles.profileHeader}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user.displayName?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View>
              <Text style={styles.userName}>{user.displayName || "Client"}</Text>
              <Text style={styles.userEmail}>{user.email}</Text>
            </View>
          </View>

          <View style={styles.menuSection}>
            <Text style={styles.sectionTitle}>Paramètres</Text>
            
            <TouchableOpacity  style={styles.menuItem} onPress={() => router.push("/order-details")}>
              <View style={styles.menuRow}>
                <Text style={styles.menuEmoji}>📦</Text>
                <Text style={styles.menuText}>Mes Commandes</Text>
              </View>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuRow}>
                <Text style={styles.menuEmoji}>📍</Text>
                <Text style={styles.menuText}>Mes Adresses</Text>
              </View>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuRow}>
                <Text style={styles.menuEmoji}>🛡️</Text>
                <Text style={styles.menuText}>Confidentialité</Text>
              </View>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutBtnText}>Se déconnecter</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // --- VUE SI NON CONNECTÉ (Formulaire identique au panier) ---
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.title}>{mode === "login" ? "Connexion" : "Créer un compte"}</Text>
          <Text style={styles.subtitle}>
            {mode === "login" ? "Bon retour parmi nous !" : "Rejoignez-nous pour commander plus vite."}
          </Text>

          <View style={styles.authBox}>
            {mode === "register" && (
              <>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Prénom*</Text>
                  <TextInput style={styles.fieldInput} value={firstName} onChangeText={setFirstName} placeholder="John" />
                </View>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Nom*</Text>
                  <TextInput style={styles.fieldInput} value={lastName} onChangeText={setLastName} placeholder="Doe" />
                </View>
              </>
            )}

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Adresse e-mail*</Text>
              <TextInput 
                style={styles.fieldInput} 
                value={email} 
                onChangeText={setEmail} 
                autoCapitalize="none" 
                keyboardType="email-address"
                placeholder="email@exemple.com"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Mot de passe*</Text>
              <TextInput 
                style={styles.fieldInput} 
                value={password} 
                onChangeText={setPassword} 
                secureTextEntry 
                placeholder="••••••••"
              />
            </View>

            <TouchableOpacity style={styles.primaryBtn} onPress={mode === "login" ? handleLogin : handleRegister} disabled={authLoading}>
              {authLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>{mode === "login" ? "Se connecter" : "S'inscrire"}</Text>}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setMode(mode === "login" ? "register" : "login")} style={styles.switchModeBtn}>
              <Text style={styles.linkText}>
                {mode === "login" ? "Pas de compte ? Inscrivez-vous" : "Déjà un compte ? Connectez-vous"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  scrollContent: { padding: 20 },
  title: { fontSize: 32, fontWeight: "900", marginBottom: 8, color: "#000" },
  subtitle: { fontSize: 16, color: "#666", marginBottom: 30 },
  
  // Connecté
  profileHeader: { flexDirection: "row", alignItems: "center", marginBottom: 40, backgroundColor: "#F9F9F9", padding: 20, borderRadius: 20 },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: "#000", justifyContent: "center", alignItems: "center", marginRight: 15 },
  avatarText: { color: "#fff", fontSize: 24, fontWeight: "bold" },
  userName: { fontSize: 20, fontWeight: "800" },
  userEmail: { fontSize: 14, color: "#666" },
  
  menuSection: { marginBottom: 30 },
  sectionTitle: { fontSize: 18, fontWeight: "800", marginBottom: 15, color: "#000" },
  menuItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: "#F0F0F0" },
  menuRow: { flexDirection: "row", alignItems: "center" },
  menuEmoji: { fontSize: 20, marginRight: 12 },
  menuText: { fontSize: 16, fontWeight: "600" },
  arrow: { fontSize: 18, color: "#CCC" },
  
  logoutBtn: { padding: 18, borderRadius: 15, backgroundColor: "#FFF", borderWidth: 1, borderColor: "#FF3B30", alignItems: "center", marginTop: 10 },
  logoutBtnText: { color: "#FF3B30", fontWeight: "800", fontSize: 16 },

  // Non connecté
  authBox: { marginTop: 10 },
  field: { borderWidth: 1, borderColor: "#EEE", backgroundColor: "#FAFAFA", borderRadius: 15, padding: 12, marginBottom: 15 },
  fieldLabel: { fontSize: 12, fontWeight: "800", color: "#888", marginBottom: 5 },
  fieldInput: { fontSize: 15, fontWeight: "600" },
  primaryBtn: { backgroundColor: "#000", padding: 18, borderRadius: 15, alignItems: "center", marginTop: 10 },
  primaryBtnText: { color: "#fff", fontWeight: "800", fontSize: 16 },
  switchModeBtn: { marginTop: 20, alignItems: "center" },
  linkText: { fontWeight: "700", color: "#000" },
});