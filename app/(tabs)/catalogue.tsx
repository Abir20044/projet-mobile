import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  FlatList,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, ScanBarcode, ArrowLeft } from 'lucide-react-native';

const CATEGORIES = [
  { id: 1, title: 'Parfumerie', image: 'https://images.unsplash.com/photo-1541643600914-78b084683601' },
  { id: 2, title: 'Soins Visage', image: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571' },
  { id: 3, title: 'Maquillage', image: 'https://images.unsplash.com/photo-1522338221020-578634475dd2' },
  { id: 4, title: 'Cheveux', image: 'https://images.unsplash.com/photo-1522337300263-951302838e4a' },
];

export default function CatalogueScreen() {
  const [selectedCat, setSelectedCat] = useState<any>(null); // Catégorie choisie
  const [products, setProducts] = useState([]); // Produits filtrés
  const [loading, setLoading] = useState(false);

  const HOST_IP = '192.168.11.107'; // Ton IP serveur

  // Fonction pour charger les produits d'une catégorie
  const fetchProductsByCategory = async (id: number) => {
    setLoading(true);
    try {
      const response = await fetch(`http://${HOST_IP}:8082/api/products?category_id=${id}`);
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error("Erreur fetch:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCategory = (category: any) => {
    setSelectedCat(category);
    fetchProductsByCategory(category.id);
  };

  // Rendu d'un produit
  const renderProduct = ({ item }: any) => (
    <View style={styles.productCard}>
      <Image source={{ uri: item.image }} style={styles.productImage} />
      <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
      <Text style={styles.productPrice}>{item.price} MAD</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header dynamique */}
      <View style={styles.header}>
        {selectedCat && (
          <TouchableOpacity onPress={() => setSelectedCat(null)} style={styles.backBtn}>
            <ArrowLeft size={24} color="#000" />
          </TouchableOpacity>
        )}
        <Text style={styles.headerTitle}>
          {selectedCat ? selectedCat.title.toUpperCase() : "SHOPPING BEAUTÉ"}
        </Text>
        {selectedCat && <View style={{ width: 24 }} />} 
      </View>

      {/* Barre de recherche (visible seulement en mode liste de catégories) */}
      {!selectedCat && (
        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <Search size={20} color="#888" />
            <TextInput placeholder="Rechercher" style={styles.input} />
            <ScanBarcode size={22} color="#888" />
          </View>
        </View>
      )}

      {/* CONTENU VARIABLE */}
      {selectedCat ? (
        // VUE PRODUITS FILTRÉS
        <View style={{ flex: 1 }}>
          {loading ? (
            <ActivityIndicator size="large" color="#000" style={{ marginTop: 20 }} />
          ) : (
            <FlatList
              data={products}
              keyExtractor={(item: any) => item.id.toString()}
              renderItem={renderProduct}
              numColumns={2}
              contentContainerStyle={styles.productList}
              ListEmptyComponent={<Text style={styles.emptyText}>Aucun produit dans cette catégorie.</Text>}
            />
          )}
        </View>
      ) : (
        // VUE GRILLE DES CATÉGORIES
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listPadding}>
          {CATEGORIES.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={styles.categoryCard}
              onPress={() => handleSelectCategory(item)}
            >
              <View style={styles.categoryTextSide}>
                <Text style={styles.categoryTitle}>{item.title}</Text>
              </View>
              <View style={styles.categoryImageSide}>
                 <Image source={{ uri: item.image }} style={styles.catImage} />
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  header: { 
    flexDirection: 'row', 
    paddingVertical: 15, 
    alignItems: 'center', 
    justifyContent: 'center', 
    borderBottomWidth: 0.5, 
    borderColor: '#EEE',
    paddingHorizontal: 15 
  },
  headerTitle: { fontSize: 16, fontWeight: '800', letterSpacing: 0.5 },
  backBtn: { position: 'absolute', left: 15 },
  searchSection: { paddingHorizontal: 15, paddingVertical: 10 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F2',
    borderRadius: 25,
    paddingHorizontal: 15,
    height: 45,
  },
  input: { flex: 1, marginLeft: 10, fontSize: 16 },
  listPadding: { paddingHorizontal: 15, paddingVertical: 10 },
  categoryCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    height: 90,
    borderRadius: 10,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  categoryTextSide: { flex: 1, justifyContent: 'center', paddingLeft: 20 },
  categoryTitle: { fontSize: 16, fontWeight: '600' },
  categoryImageSide: { width: 110, height: '100%' },
  catImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  
  // Styles pour la liste des produits
  productList: { padding: 10 },
  productCard: {
    flex: 0.5,
    backgroundColor: '#FFF',
    margin: 5,
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F0F0F0'
  },
  productImage: { width: 120, height: 120, borderRadius: 10, marginBottom: 10 },
  productName: { fontSize: 14, fontWeight: '600', textAlign: 'center' },
  productPrice: { fontSize: 14, color: '#888', marginTop: 5 },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#888' }
});