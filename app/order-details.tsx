import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useCartStore } from "../store/useCartStore";

type PaymentType = "cash" | "card";

export default function OrderDetails() {
  const { items, clearCart } = useCartStore();

  const list = Array.isArray(items) ? items : [];

  // ✅ livraison (change la valeur si tu veux)
  const shipping = list.length > 0 ? 40 : 0;

  const subTotal = useMemo(() => {
    return list.reduce((sum: number, item: any) => {
      const qty = Number(item?.quantity || 1);
      const price = Number(item?.price || 0);
      return sum + qty * price;
    }, 0);
  }, [items]);

  const total = subTotal + shipping;

  const [payment, setPayment] = useState<{ type: PaymentType; label: string }>({
    type: "cash",
    label: "Paiement à la livraison",
  });

  const handleConfirm = () => {
    if (!list.length) {
      Alert.alert("Info", "Votre panier est vide.");
      return;
    }

    // ✅ Plus tard: appel API submit order
    Alert.alert(
      "Commande prête ✅",
      `Paiement: ${payment.label}\nTotal: ${total.toFixed(2)} MAD`,
      [
        {
          text: "OK",
          onPress: () => {
            clearCart();
            router.replace("/(tabs)/panier");
          },
        },
      ]
    );
  };

  // ✅ Détails complets du produit (si dispo dans tes items)
  const renderItem = ({ item }: any) => {
    const qty = Number(item?.quantity || 1);
    const price = Number(item?.price || 0);

    // champs optionnels
    const sku = item?.sku ?? item?.id ?? null;
    const variant = item?.variant ?? item?.selectedVariant ?? null; // ex "Gris / M"
    const color = item?.color ?? null;
    const size = item?.size ?? null;

    // promo (si tu as oldPrice)
    const oldPrice = item?.oldPrice ? Number(item.oldPrice) : null;
    const discount =
      oldPrice && oldPrice > price
        ? Math.round(((oldPrice - price) / oldPrice) * 100)
        : null;

    return (
      <View style={styles.item}>
        <Image source={{ uri: item?.image }} style={styles.image} />

        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.name} numberOfLines={2}>
            {item?.name || "Produit"}
          </Text>

          {/* Référence */}
          {sku ? (
            <Text style={styles.meta}>Réf: {String(sku)}</Text>
          ) : null}

          {/* Variante */}
          {variant ? (
            <Text style={styles.meta}>Choix: {String(variant)}</Text>
          ) : (
            <>
              {color ? (
                <Text style={styles.meta}>Couleur: {String(color)}</Text>
              ) : null}
              {size ? (
                <Text style={styles.meta}>Taille: {String(size)}</Text>
              ) : null}
            </>
          )}

          {/* Prix */}
          <View style={styles.priceRow}>
            {oldPrice ? (
              <Text style={styles.oldPrice}>{oldPrice.toFixed(2)} MAD</Text>
            ) : null}

            <Text style={styles.price}>
              {price.toFixed(2)} MAD × {qty}
            </Text>

            {discount ? <Text style={styles.badge}>-{discount}%</Text> : null}
          </View>
        </View>

        <Text style={styles.lineTotal}>{(price * qty).toFixed(2)} MAD</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Détails de la commande</Text>
        <View style={{ width: 30 }} />
      </View>

      {list.length === 0 ? (
        <View style={{ marginTop: 40 }}>
          <Text style={styles.empty}>Votre panier est vide.</Text>
          <TouchableOpacity
            style={[styles.btn, { marginTop: 16 }]}
            onPress={() => router.replace("/(tabs)/panier")}
          >
            <Text style={styles.btnText}>Retour au panier</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={list}
            keyExtractor={(it: any, idx: number) => String(it?.id ?? idx)}
            renderItem={renderItem}
            contentContainerStyle={{ paddingBottom: 16 }}
          />

          {/* Résumé */}
          <View style={styles.summary}>
            <Text style={styles.sectionTitle}>Résumé de la commande</Text>

            <View style={styles.row}>
              <Text style={styles.label}>Sous-total</Text>
              <Text style={styles.value}>{subTotal.toFixed(2)} MAD</Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Livraison</Text>
              <Text style={styles.value}>{shipping.toFixed(2)} MAD</Text>
            </View>

            <View style={styles.separator} />

            <View style={styles.row}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{total.toFixed(2)} MAD</Text>
            </View>
          </View>

          {/* Paiement */}
          <View style={styles.paymentBox}>
            <Text style={styles.sectionTitle}>Méthode de paiement</Text>

            <TouchableOpacity
              style={[
                styles.paymentOption,
                payment.type === "cash" && styles.paymentSelected,
              ]}
              onPress={() =>
                setPayment({ type: "cash", label: "Paiement à la livraison" })
              }
            >
              <Text style={styles.paymentText}>💵 Paiement à la livraison</Text>
              {payment.type === "cash" ? <Text>✅</Text> : <Text />}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.paymentOption,
                payment.type === "card" && styles.paymentSelected,
              ]}
              onPress={() => setPayment({ type: "card", label: "Carte bancaire" })}
            >
              <Text style={styles.paymentText}>💳 Carte bancaire</Text>
              {payment.type === "card" ? <Text>✅</Text> : <Text />}
            </TouchableOpacity>
          </View>

          {/* Finaliser */}
          <TouchableOpacity style={styles.btn} onPress={handleConfirm}>
            <Text style={styles.btnText}>Finaliser l&apos;achat</Text>
          </TouchableOpacity>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  back: { fontSize: 22, width: 30 },
  title: { fontSize: 18, fontWeight: "700" },

  empty: { textAlign: "center", color: "#666", fontSize: 16 },

  item: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fafafa",
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },
  image: { width: 56, height: 56, borderRadius: 10, backgroundColor: "#eee" },
  name: { fontSize: 14, fontWeight: "600" },

  meta: { marginTop: 2, color: "#777", fontSize: 12 },

  priceRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  oldPrice: {
    color: "#999",
    textDecorationLine: "line-through",
    marginRight: 8,
    fontSize: 12,
  },
  price: { color: "#666", fontSize: 13 },

  badge: {
    marginLeft: 8,
    fontSize: 12,
    fontWeight: "700",
    color: "#000",
    backgroundColor: "#f1f1f1",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },

  lineTotal: { fontWeight: "700", marginLeft: 10 },

  summary: {
    backgroundColor: "#fafafa",
    borderRadius: 12,
    padding: 14,
    marginTop: 8,
  },
  sectionTitle: { fontSize: 16, fontWeight: "700", marginBottom: 10 },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  label: { color: "#555" },
  value: { fontWeight: "600" },
  separator: { height: 1, backgroundColor: "#e6e6e6", marginVertical: 8 },
  totalLabel: { fontSize: 16, fontWeight: "800" },
  totalValue: { fontSize: 16, fontWeight: "800" },

  paymentBox: {
    backgroundColor: "#fafafa",
    borderRadius: 12,
    padding: 14,
    marginTop: 12,
  },
  paymentOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#fff",
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#eee",
  },
  paymentSelected: {
    borderColor: "#000",
  },
  paymentText: { fontWeight: "600" },

  btn: {
    marginTop: 14,
    backgroundColor: "#000",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  btnText: { color: "#fff", fontWeight: "800" },
});
