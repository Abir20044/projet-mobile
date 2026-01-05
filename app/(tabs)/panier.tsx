import { router } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { useCartStore } from "../../store/useCartStore";

// Firebase
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  updateProfile,
  type User,
} from "firebase/auth";
import { auth } from "../../firebase/config";

type Mode = "login" | "register";
type Civility = "Femme" | "Homme";

const API_URL = "http://192.168.11.107:8082/api";

export default function PanierScreen() {
  const insets = useSafeAreaInsets();
  const { items, clearCart, addToCart, removeItem, deleteFromCart } = useCartStore();

  const [showLoginModal, setShowLoginModal] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'card'>('cod');

  // Auth states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [civility, setCivility] = useState<Civility>("Femme");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [isOver16, setIsOver16] = useState(false);
  const [mode, setMode] = useState<Mode>("login");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setFirebaseUser(u));
    return unsub;
  }, []);

  const isLoggedIn = !!firebaseUser;
  const list = Array.isArray(items) ? items : [];

  // =====================
  // 💰 LOGIQUE DE PRIX CORRIGÉE
  // =====================
  const subtotal = useMemo(() => {
    return list.reduce((sum, item: any) => sum + (Number(item?.price ?? 0) * Number(item?.quantity ?? 1)), 0);
  }, [list]);
  
  const deliveryFee = 40.00;
  const finalTotal = subtotal + deliveryFee;

  // =====================
  // 🔄 ACTIONS
  // =====================
  const syncUserWithMySQL = async (user: User) => {
    try {
      const response = await fetch(`${API_URL}/users/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firebase_uid: user.uid, email: user.email }),
      });
      const data = await response.json();
      return data.id;
    } catch (error) {
      return null;
    }
  };

  const handleCheckout = async () => {
    if (!isLoggedIn) {
      setShowLoginModal(true);
      return;
    }
    if (!showSummary) {
      setShowSummary(true);
      return;
    }
    try {
      setAuthLoading(true);
      const mysqlUserId = await syncUserWithMySQL(firebaseUser!);
      if (!mysqlUserId) throw new Error("Erreur client");

      const response = await fetch(`${API_URL}/orders/confirm`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    firebase_uid: firebaseUser!.uid, // 🔥 C’EST ÇA QUI MANQUAIT
    total_price: finalTotal,
    items: list.map((item: any) => ({
      product_id: Number(item.id),
      quantity: Number(item.quantity ?? 1),
      price: Number(item.price),
    })),
  }),
});

      if (response.ok) {
        Alert.alert("Succès", "Commande validée !");
        clearCart();
        setShowSummary(false);
        router.push("/order-details");
      }
    } catch (error: any) {
      Alert.alert("Erreur", error.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async () => {
    try {
      setAuthLoading(true);
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      await syncUserWithMySQL(cred.user);
      setShowLoginModal(false);
      setShowSummary(true);
    } catch (err) {
      Alert.alert("Erreur", "Identifiants incorrects");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async () => {
    try {
      setAuthLoading(true);
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: `${firstName} ${lastName}` });
      await syncUserWithMySQL(cred.user);
      setShowLoginModal(false);
      setShowSummary(true);
    } catch (err) {
      Alert.alert("Erreur", "Impossible de créer le compte");
    } finally {
      setAuthLoading(false);
    }
  };

  const closeAuthModal = () => { setShowLoginModal(false); setMode("login"); };
  const modalBottomPadding = Math.max(insets.bottom, 12) + 18;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        {showSummary && (
          <TouchableOpacity onPress={() => setShowSummary(false)} style={styles.backBtn}>
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>
        )}
        <Text style={styles.title}>{showSummary ? "Détails de la commande" : "Panier"}</Text>
      </View>

      {list.length === 0 ? (
        <View style={styles.center}><Text style={styles.empty}>Votre panier est vide</Text></View>
      ) : (
        <>
          {!showSummary ? (
            <FlatList
              data={list}
              keyExtractor={(item, index) => String(item.id || index)}
              renderItem={({ item }) => (
  <View style={styles.item}>
    <Image source={{ uri: item.image }} style={styles.image} />

    <View style={styles.info}>
      <Text style={styles.name}>{item.name}</Text>
      <Text style={styles.price}>{item.price} MAD</Text>

      {/* ➖ ➕ QUANTITÉ */}
      <View style={styles.qtyRow}>
        <TouchableOpacity
          style={styles.qtyBtn}
          onPress={() => removeItem(item.id, item.variant)}
        >
          <Text style={styles.qtyBtnText}>−</Text>
        </TouchableOpacity>

        <Text style={styles.qtyText}>{item.quantity}</Text>

        <TouchableOpacity
          style={styles.qtyBtn}
          onPress={() => addToCart(item)}
        >
          <Text style={styles.qtyBtnText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>

    {/* 🗑️ SUPPRIMER */}
    <TouchableOpacity
      style={styles.trashBtn}
      onPress={() => deleteFromCart(item.id, item.variant)}
    >
      <Text style={styles.trashText}>🗑️</Text>
    </TouchableOpacity>
  </View>
)}

            />
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.summaryProducts}>
                {list.map((item, idx) => (
                  <View key={idx} style={styles.item}>
                    <Image source={{ uri: item.image }} style={styles.imageSmall} />
                    <View style={styles.info}>
                      <Text style={styles.nameSmall}>{item.name}</Text>
                      <Text style={styles.priceSmall}>{item.price} MAD x {item.quantity ?? 1}</Text>
                    </View>
                  </View>
                ))}
              </View>

              <View style={styles.summaryCard}>
                <Text style={styles.summaryTitle}>Résumé de la commande</Text>
                <View style={styles.row}><Text style={styles.rowLabel}>Sous-total</Text><Text style={styles.rowValue}>{subtotal.toFixed(2)} MAD</Text></View>
                <View style={styles.row}><Text style={styles.rowLabel}>Livraison</Text><Text style={styles.rowValue}>{deliveryFee.toFixed(2)} MAD</Text></View>
                <View style={styles.totalRow}><Text style={styles.totalLabel}>Total</Text><Text style={styles.totalValue}>{finalTotal.toFixed(2)} MAD</Text></View>
              </View>

              <View style={styles.summaryCard}>
                <Text style={styles.summaryTitle}>Méthode de paiement</Text>
                <TouchableOpacity style={styles.payOption} onPress={() => setPaymentMethod('cod')}>
                  <Text style={styles.payOptionText}>💵 Paiement à la livraison</Text>
                  <View style={[styles.radio, paymentMethod === 'cod' && styles.radioActive]} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.payOption} onPress={() => setPaymentMethod('card')}>
                  <Text style={styles.payOptionText}>💳 Carte bancaire</Text>
                  <View style={[styles.radio, paymentMethod === 'card' && styles.radioActive]} />
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}

          <View style={styles.footer}>
            <Text style={styles.footerTotal}>Total : {showSummary ? finalTotal.toFixed(2) : subtotal.toFixed(2)} MAD</Text>
            <TouchableOpacity style={styles.checkoutButton} onPress={handleCheckout} disabled={authLoading}>
              {authLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.checkoutText}>{showSummary ? "Finaliser l'achat" : "Commander"}</Text>}
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* MODAL AUTHENTIFICATION */}
      <Modal visible={showLoginModal} animationType="slide" transparent>
        <Pressable style={styles.overlay} onPress={closeAuthModal}>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.sheetWrap}>
            <Pressable style={[styles.sheet, { paddingBottom: modalBottomPadding }]} onPress={() => {}}>
              <View style={styles.sheetHeader}>
                <Text style={styles.sheetTitle}>{mode === "login" ? "Connexion" : "Créer un compte"}</Text>
                <TouchableOpacity onPress={closeAuthModal}><Text style={styles.close}>✕</Text></TouchableOpacity>
              </View>
              <ScrollView keyboardShouldPersistTaps="handled">
                {mode === "register" && (
                  <>
                    <Text style={styles.sectionLabel}>Civilité*</Text>
                    <View style={styles.civilityRow}>
                      {["Femme", "Homme"].map((c) => (
                        <TouchableOpacity key={c} style={[styles.civilityChip, civility === c && styles.civilityChipActive]} onPress={() => setCivility(c as Civility)}>
                          <Text style={[styles.civilityChipText, civility === c && styles.civilityChipTextActive]}>{c}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                    <View style={styles.field}><Text style={styles.fieldLabel}>Prénom*</Text><TextInput style={styles.fieldInput} value={firstName} onChangeText={setFirstName} /></View>
                    <View style={styles.field}><Text style={styles.fieldLabel}>Nom*</Text><TextInput style={styles.fieldInput} value={lastName} onChangeText={setLastName} /></View>
                  </>
                )}
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Adresse e-mail*</Text>
                  <TextInput style={styles.fieldInput} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
                </View>
                <View style={styles.field}>
                  <Text style={styles.fieldLabel}>Mot de passe*</Text>
                  <View style={styles.passwordRow}>
                    <TextInput style={[styles.fieldInput, { flex: 1 }]} value={password} onChangeText={setPassword} secureTextEntry={!showPassword} />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}><Text style={styles.eyeText}>{showPassword ? "Masquer" : "Afficher"}</Text></TouchableOpacity>
                  </View>
                </View>
                {mode === "register" && (
                  <View style={styles.switchRow}><Text style={styles.switchText}>J'ai plus de 16 ans*</Text><Switch value={isOver16} onValueChange={setIsOver16} /></View>
                )}
                <TouchableOpacity style={styles.primaryBtn} onPress={mode === "login" ? handleLogin : handleRegister} disabled={authLoading}>
                  {authLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>{mode === "login" ? "Se connecter" : "Créer mon compte"}</Text>}
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setMode(mode === "login" ? "register" : "login")}>
                  <Text style={styles.linkText}>{mode === "login" ? "Pas de compte ? S'inscrire" : "Déjà un compte ? Se connecter"}</Text>
                </TouchableOpacity>
              </ScrollView>
            </Pressable>
          </KeyboardAvoidingView>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingHorizontal: 16 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  backBtn: { marginRight: 15 },
  backText: { fontSize: 24, fontWeight: 'bold' },
  title: { fontSize: 28, fontWeight: "900", marginVertical: 15 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty: { color: "#999", fontSize: 16 },
  item: { flexDirection: "row", alignItems: "center", marginBottom: 15, backgroundColor: "#f9f9f9", borderRadius: 15, padding: 12 },
  image: { width: 80, height: 80, borderRadius: 10 },
  imageSmall: { width: 55, height: 55, borderRadius: 8 },
  info: { flex: 1, marginLeft: 15 },
  name: { fontWeight: "700", fontSize: 16 },
  nameSmall: { fontWeight: "600", fontSize: 14 },
  price: { color: "#666", marginTop: 4 },
  priceSmall: { color: "#666", fontSize: 12 },
  summaryProducts: { marginBottom: 15 },
  summaryCard: { backgroundColor: '#f9f9f9', padding: 20, borderRadius: 20, marginBottom: 15 },
  summaryTitle: { fontWeight: '800', marginBottom: 15, fontSize: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  rowLabel: { color: '#666' },
  rowValue: { fontWeight: '600' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, borderTopWidth: 1, borderTopColor: '#ddd', paddingTop: 10 },
  totalLabel: { fontWeight: '900', fontSize: 18 },
  totalValue: { fontWeight: '900', fontSize: 18 },
  payOption: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, alignItems: 'center' },
  payOptionText: { fontWeight: '600' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#ddd' },
  radioActive: { backgroundColor: '#000', borderColor: '#000' },
  footer: { borderTopWidth: 1, borderColor: "#eee", paddingTop: 15, paddingBottom: 20 },
  footerTotal: { fontSize: 20, fontWeight: "900", marginBottom: 15 },
  checkoutButton: { backgroundColor: "#000", padding: 18, borderRadius: 15, alignItems: "center" },
  checkoutText: { color: "#fff", fontWeight: "800", fontSize: 16 },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },
  sheetWrap: { width: "100%" },
  sheet: { backgroundColor: "#fff", borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingHorizontal: 18, paddingTop: 10, maxHeight: "88%" },
  sheetHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  sheetTitle: { fontSize: 22, fontWeight: "900" },
  close: { fontSize: 18, fontWeight: "900", color: "#666" },
  field: { borderWidth: 1, borderColor: "#ECECEC", backgroundColor: "#FAFAFA", borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 12 },
  fieldLabel: { fontSize: 12, fontWeight: "800", color: "#666", marginBottom: 6 },
  fieldInput: { fontSize: 14, fontWeight: "700", color: "#111" },
  passwordRow: { flexDirection: "row", alignItems: "center" },
  eyeText: { color: "#000", fontWeight: "800", fontSize: 12, marginLeft: 10 },
  primaryBtn: { backgroundColor: "#000", paddingVertical: 16, borderRadius: 14, alignItems: "center", marginTop: 10 },
  primaryBtnText: { color: "#fff", fontWeight: "900" },
  linkText: { textAlign: "center", marginTop: 14, fontWeight: "900", color: "#111" },
  sectionLabel: { color: "#666", fontWeight: "800", marginBottom: 10, marginTop: 10 },
  civilityRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  civilityChip: { flex: 1, borderWidth: 1, borderColor: "#ECECEC", backgroundColor: "#FAFAFA", borderRadius: 14, paddingVertical: 12, alignItems: "center" },
  civilityChipActive: { backgroundColor: "#111", borderColor: "#111" },
  civilityChipText: { fontWeight: "900", color: "#111" },
  civilityChipTextActive: { color: "#fff" },
  switchRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginVertical: 14 },
  switchText: { fontWeight: "900" },

qtyRow: {
  flexDirection: "row",
  alignItems: "center",
  marginTop: 8,
},

qtyBtn: {
  width: 32,
  height: 32,
  borderRadius: 16,
  backgroundColor: "#000",
  justifyContent: "center",
  alignItems: "center",
},

qtyBtnText: {
  color: "#fff",
  fontSize: 18,
  fontWeight: "900",
},

qtyText: {
  marginHorizontal: 12,
  fontSize: 16,
  fontWeight: "800",
},
trashBtn: {
  padding: 6,
},

trashText: {
  fontSize: 18,
},

});