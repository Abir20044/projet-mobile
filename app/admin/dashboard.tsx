import React from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Package, ShoppingBag, Users, LogOut, ChevronRight, TrendingUp } from 'lucide-react-native';
import { router } from 'expo-router';
import { auth } from '../../firebase/config';
import { signOut } from 'firebase/auth';

export default function AdminDashboard() {
  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.replace('/(tabs)/compte'); // Retour à la page de connexion
    } catch (error) {
      console.error("Erreur déconnexion", error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerSubtitle}>Panel de gestion</Text>
          <Text style={styles.headerTitle}>Tableau de bord</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <LogOut size={22} color="#FF3B30" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Résumé Stats Rapides */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: '#000' }]}>
            <TrendingUp size={20} color="#FFF" />
            <Text style={styles.statValue}>Ventes</Text>
            <Text style={styles.statNumber}>12k DH</Text>
          </View>
          <View style={styles.statCard}>
            <ShoppingBag size={20} color="#000" />
            <Text style={[styles.statValue, { color: '#666' }]}>Commandes</Text>
            <Text style={[styles.statNumber, { color: '#000' }]}>24</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Actions principales</Text>

        {/* Menu de navigation Admin */}
        <View style={styles.menuContainer}>
          <TouchableOpacity 
            style={styles.menuItem} 
            onPress={() => router.push('/admin/products')}
          >
            <View style={styles.menuLeft}>
              <View style={[styles.iconBox, { backgroundColor: '#F2F2F7' }]}>
                <Package size={22} color="#000" />
              </View>
              <View>
                <Text style={styles.menuText}>Inventaire Produits</Text>
                <Text style={styles.menuSubtext}>Gérer le catalogue et prix</Text>
              </View>
            </View>
            <ChevronRight size={20} color="#CCC" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.menuItem} 
            onPress={() => router.push('/admin/orders')}
          >
            <View style={styles.menuLeft}>
              <View style={[styles.iconBox, { backgroundColor: '#F2F2F7' }]}>
                <ShoppingBag size={22} color="#000" />
              </View>
              <View>
                <Text style={styles.menuText}>Commandes Clients</Text>
                <Text style={styles.menuSubtext}>Suivre les livraisons</Text>
              </View>
            </View>
            <ChevronRight size={20} color="#CCC" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    padding: 20, 
    backgroundColor: '#FFF', 
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#EEE'
  },
  headerSubtitle: { fontSize: 13, color: '#888', fontWeight: '500' },
  headerTitle: { fontSize: 22, fontWeight: '800' },
  logoutBtn: { padding: 10, backgroundColor: '#FFF1F0', borderRadius: 12 },
  scrollContent: { padding: 20 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
  statCard: { 
    backgroundColor: '#FFF', 
    padding: 20, 
    borderRadius: 20, 
    width: '48%',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2
  },
  statValue: { fontSize: 12, color: '#BBB', fontWeight: '600', marginTop: 8 },
  statNumber: { fontSize: 20, fontWeight: '800', color: '#FFF' },
  sectionTitle: { fontSize: 18, fontWeight: '800', marginBottom: 15, color: '#000' },
  menuContainer: { backgroundColor: '#FFF', borderRadius: 20, overflow: 'hidden' },
  menuItem: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 15, 
    borderBottomWidth: 1, 
    borderBottomColor: '#F8F9FA' 
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center' },
  iconBox: { width: 45, height: 45, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  menuText: { fontSize: 16, fontWeight: '700', color: '#000' },
  menuSubtext: { fontSize: 12, color: '#AAA' }
});