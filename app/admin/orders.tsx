import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { ArrowLeft, Mail, Calendar, CheckCircle, Hash } from 'lucide-react-native';
import { router } from 'expo-router';

// 1. Définir l'interface pour TypeScript (pour corriger l'erreur de l'image)
interface Order {
  id: number;
  total_price: number;
  status: string;
  created_at: string;
  email: string;
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]); // Utilisation de l'interface ici
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const response = await fetch('http://192.168.11.107:8082/api/admin/orders');
      const data = await response.json();
      setOrders(data);
    } catch (error) {
      console.error("Erreur:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleUpdateStatus = async (id: number) => {
    try {
      const response = await fetch(`http://192.168.11.107:8082/api/admin/orders/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'livré' }),
      });
      if (response.ok) {
        Alert.alert("Succès", "Commande livrée !");
        fetchOrders();
      }
    } catch (error) {
      Alert.alert("Erreur", "Mise à jour impossible");
    }
  };

  // 2. Le moteur de rendu pour la FlatList (Image 3)
  const renderOrder = ({ item }: { item: Order }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.idBadge}>
          <Hash size={14} color="#000" />
          <Text style={styles.orderId}>{item.id}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: item.status === 'en attente' ? '#FFF3E0' : '#E8F5E9' }]}>
          <Text style={[styles.statusText, { color: item.status === 'en attente' ? '#EF6C00' : '#2E7D32' }]}>
            {item.status.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.infoRow}><Mail size={16} color="#888" /><Text style={styles.infoText}>{item.email}</Text></View>
      <View style={styles.infoRow}><Calendar size={16} color="#888" /><Text style={styles.infoText}>{new Date(item.created_at).toLocaleDateString()}</Text></View>

      <View style={styles.cardFooter}>
        <Text style={styles.totalPrice}>{item.total_price} DH</Text>
        {item.status === 'en attente' && (
          <TouchableOpacity style={styles.doneBtn} onPress={() => handleUpdateStatus(item.id)}>
            <CheckCircle size={18} color="#FFF" /><Text style={styles.doneBtnText}> Livrer</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><ArrowLeft size={24} color="#000" /></TouchableOpacity>
        <Text style={styles.headerTitle}>Commandes Clients</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#000" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id.toString()} // Plus d'erreur ici grâce à l'interface
          renderItem={renderOrder}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 60, paddingHorizontal: 20, paddingBottom: 20, backgroundColor: '#FFF' },
  backBtn: { padding: 8, backgroundColor: '#F2F2F7', borderRadius: 12 },
  headerTitle: { fontSize: 20, fontWeight: '800', marginLeft: 15 },
  listContainer: { padding: 20 },
  card: { backgroundColor: '#FFF', borderRadius: 20, padding: 15, marginBottom: 15, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  idBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F2F2F7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  orderId: { fontWeight: '700' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: '800' },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  infoText: { color: '#666', marginLeft: 10 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, paddingTop: 15, borderTopWidth: 1, borderTopColor: '#F8F9FA' },
  totalPrice: { fontSize: 18, fontWeight: '900' },
  doneBtn: { backgroundColor: '#000', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 12 },
  doneBtnText: { color: '#FFF', fontWeight: 'bold' }
});