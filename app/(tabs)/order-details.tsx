import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { auth } from "../../firebase/config";
import { router } from "expo-router";

// Adresse API backend
const API_URL = "http://192.168.11.107:8082/api";

// Typage d’une commande
type Order = {
  id: number;
  status: string;
  total_price: number;
  created_at: string;
};

export default function OrderDetailsScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const firebaseUid = auth.currentUser?.uid;

      if (!firebaseUid) {
        setLoading(false);
        return;
      }

      // Appel de la route sécurisée par firebase_uid
      const response = await fetch(
  `${API_URL}/orders/user/firebase/${firebaseUid}`
);

      const data = await response.json();

      if (Array.isArray(data)) {
        setOrders(data);
      }
    } catch (error) {
      console.error("❌ Erreur récupération commandes :", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* En-tête */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backCircle}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Mes Commandes</Text>
      </View>

      {orders.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyEmoji}>📦</Text>
          <Text style={styles.emptyText}>Aucune commande trouvée.</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ paddingVertical: 10 }}
          renderItem={({ item }) => (
            <View style={styles.orderCard}>
              <View style={styles.orderTop}>
                <Text style={styles.orderId}>Commande #{item.id}</Text>
                <Text style={styles.orderDate}>
                  {new Date(item.created_at).toLocaleDateString("fr-FR")}
                </Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.orderBottom}>
                <View>
                  <Text style={styles.label}>Statut</Text>
                  <Text style={[styles.statusText, { color: "#F39C12" }]}>
                    {item.status.toUpperCase()}
                  </Text>
                </View>

                <View style={styles.priceContainer}>
                  <Text style={styles.label}>Total réglé</Text>
                  <Text style={styles.totalAmount}>
                    {item.total_price} MAD
                  </Text>
                </View>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

// =====================
// STYLES
// =====================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },

  backCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },

  backArrow: { fontSize: 20, fontWeight: "bold" },
  title: { fontSize: 22, fontWeight: "900" },

  emptyEmoji: { fontSize: 50, marginBottom: 10 },
  emptyText: { color: "#999", fontSize: 16 },

  orderCard: {
    backgroundColor: "#FFF",
    borderRadius: 15,
    padding: 18,
    marginHorizontal: 20,
    marginBottom: 15,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },

  orderTop: { flexDirection: "row", justifyContent: "space-between" },
  orderId: { fontWeight: "800", fontSize: 16 },
  orderDate: { color: "#888", fontSize: 12 },

  divider: { height: 1, backgroundColor: "#F0F0F0", marginVertical: 12 },

  orderBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  label: {
    fontSize: 11,
    color: "#AAA",
    fontWeight: "bold",
    textTransform: "uppercase",
  },

  statusText: { fontWeight: "800", fontSize: 14 },
  priceContainer: { alignItems: "flex-end" },
  totalAmount: { fontSize: 18, fontWeight: "900" },
});