import axios from 'axios';
import { Search } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

// --- MODIFICATION 1 : IMPORT DU STORE CORRIGÉ ---
import { useCartStore } from '../../store/useCartStore';

const { width } = Dimensions.get('window');

interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  description: string; 
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();

  // --- MODIFICATION 2 : RÉCUPÉRATION DU STORE ET ID UTILISATEUR ---
  const addToCart = useCartStore((state) => state.addToCart);
  const USER_ID = 1; // ID temporaire pour votre base de données

  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchVisible, setSearchVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [detailsVisible, setDetailsVisible] = useState(false);

  const API_URL = 'http://192.168.11.107:8082/api/products';

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get(API_URL);
        const data = Array.isArray(response.data)
          ? response.data
          : response.data?.products ?? [];

        setProducts(data);
        setFilteredProducts(data);
      } catch {
        setErrorMsg('Erreur réseau / API');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredProducts(products);
    } else {
      setFilteredProducts(
        products.filter((p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }
  }, [searchQuery, products]);

  const openProductDetails = (product: Product) => {
    setSelectedProduct(product);
    setDetailsVisible(true);
  };

  const decouvrirProduits = products.slice(0, 6);
  const enCeMomentProduits = products.slice(-6);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.welcome}>
          <Text style={styles.hello}>Bonjour,</Text>
          <Text style={styles.welcomeText}>Bienvenue chez by Her</Text>
        </View>

        <TouchableOpacity onPress={() => setSearchVisible(true)}>
          <View style={styles.searchWrapper}>
            <Search size={20} color="#666" />
            <Text style={styles.searchPlaceholder}>
              Rechercher produits, marques
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.hero}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9' }}
            style={styles.heroImage}
          />
          <View style={styles.heroOverlay}>
            <Text style={styles.heroTitle}>Découvrez votre beauté</Text>
            <TouchableOpacity style={styles.heroButton}>
              <Text style={styles.heroButtonText}>Découvrir</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.block}>
          <Text style={styles.blockTitle}>Nos catégories</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {['Maquillage', 'Parfum', 'Soin', 'Cheveux'].map((cat) => (
              <View key={cat} style={styles.categoryItem}>
                <Text style={styles.categoryText}>{cat}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        <View style={styles.block}>
          <Text style={styles.blockTitle}>Découvrez nos produits</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {decouvrirProduits.map((item) => (
              <TouchableOpacity key={item.id} style={styles.bestSellerCard} onPress={() => openProductDetails(item)}>
                <Image source={{ uri: item.image }} style={styles.bestSellerImage} />
                <View style={{ padding: 10 }}>
                  <Text numberOfLines={1} style={styles.productName}>{item.name}</Text>
                  <Text style={styles.price}>{item.price} MAD</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.block}>
          <Text style={styles.blockTitle}>En ce moment</Text>
          {loading ? (
            <ActivityIndicator />
          ) : (
            <FlatList
              data={enCeMomentProduits}
              numColumns={2}
              keyExtractor={(item) => String(item.id)}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.productCard} onPress={() => openProductDetails(item)}>
                  <Image source={{ uri: item.image }} style={styles.productImage} />
                  <View style={styles.productInfo}>
                    <Text numberOfLines={1} style={styles.productName}>{item.name}</Text>
                    <Text style={styles.productPrice}>{item.price} MAD</Text>
                  </View>
                </TouchableOpacity>
              )}
              scrollEnabled={false}
            />
          )}
        </View>

        {errorMsg && <Text style={styles.error}>{errorMsg}</Text>}
      </ScrollView>

      <Modal
        visible={detailsVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setDetailsVisible(false)}
      >
        <View style={styles.sheetOverlay}>
          <TouchableOpacity style={styles.sheetCloseArea} onPress={() => setDetailsVisible(false)} />
          <View style={styles.productSheet}>
            <View style={styles.sheetHandle} />
            {selectedProduct && (
              <ScrollView contentContainerStyle={styles.sheetContent}>
                <Image source={{ uri: selectedProduct.image }} style={styles.sheetFullImage} />
                
                <View style={styles.sheetInfoSection}>
                  <Text style={styles.sheetBrand}>{selectedProduct.name.toUpperCase()}</Text>
                  <Text style={styles.sheetTitle}>{selectedProduct.description}</Text>
                  <Text style={styles.sheetSubtitle}>Soin beauté haute qualité</Text>
                  
                  <View style={styles.sheetPriceRow}>
                    <Text style={styles.sheetCurrentPrice}>{selectedProduct.price},00 €</Text>
                    <Text style={styles.sheetOldPrice}>{(selectedProduct.price / 0.75).toFixed(0)},00 €</Text>
                    <View style={styles.discountBadge}><Text style={styles.discountText}>-25%</Text></View>
                  </View>

                  {/* --- MODIFICATION 3 : PASSAGE DES DEUX ARGUMENTS (Produit + UserId) --- */}
                  <TouchableOpacity 
                    style={styles.addToCartButton}
                    onPress={async () => {
                      if (selectedProduct) {
                        // On utilise 'as any' car votre type CartItem attend quantity, mais addToCart le gère
                        addToCart({ ...selectedProduct, quantity: 1 });
                        setDetailsVisible(false);
                        alert(`${selectedProduct.name} ajouté au panier !`);
                      }
                    }}
                  >
                    <Text style={styles.addToCartText}>Ajouter au panier</Text>
                  </TouchableOpacity>
                </View>

              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      <Modal visible={searchVisible} animationType="slide">
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <SafeAreaView style={styles.modalContainer}>
            <View style={[styles.searchHeader, { paddingTop: insets.top + 10 }]}>
              <View style={styles.searchBar}>
                <Search size={18} color="#666" />
                <TextInput
                  placeholder="Rechercher produits"
                  style={styles.searchInput}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  autoFocus
                />
              </View>
              <TouchableOpacity onPress={() => setSearchVisible(false)}>
                <Text style={styles.cancel}>Annuler</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={filteredProducts}
              keyExtractor={(item) => String(item.id)}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.searchItem} onPress={() => {setSearchVisible(false); openProductDetails(item);}}>
                  <Image source={{ uri: item.image }} style={styles.searchImage} />
                  <View>
                    <Text style={styles.productName}>{item.name}</Text>
                    <Text style={styles.price}>{item.price} MAD</Text>
                  </View>
                </TouchableOpacity>
              )}
            />
          </SafeAreaView>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  welcome: { paddingHorizontal: 20, paddingTop: 10 },
  hello: { fontSize: 14, color: '#555' },
  welcomeText: { fontSize: 24, fontWeight: '700' },
  searchWrapper: {
    flexDirection: 'row',
    backgroundColor: '#f2f2f2',
    margin: 20,
    borderRadius: 30,
    paddingHorizontal: 15,
    paddingVertical: 12,
    alignItems: 'center',
  },
  searchPlaceholder: { marginLeft: 10, color: '#999' },
  hero: {
    height: 260,
    marginHorizontal: 20,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
  },
  heroImage: { width: '100%', height: '100%' },
  heroOverlay: { position: 'absolute', bottom: 20, left: 20 },
  heroTitle: { fontSize: 22, fontWeight: '900', color: '#fff' },
  heroButton: {
    marginTop: 10,
    backgroundColor: '#000',
    paddingHorizontal: 25,
    paddingVertical: 10,
    borderRadius: 25,
  },
  heroButtonText: { color: '#fff' },
  block: { paddingHorizontal: 20, marginBottom: 20 },
  blockTitle: { fontSize: 20, fontWeight: '700', marginBottom: 10 },
  categoryItem: {
    backgroundColor: '#f2f2f2',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 14,
    marginRight: 12,
  },
  categoryText: { fontWeight: '600' },
  bestSellerCard: {
    width: 160,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginRight: 15,
    elevation: 2,
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, shadowOffset: {width:0, height:2}
  },
  bestSellerImage: {
    width: '100%',
    height: 140,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  productCard: {
    width: width / 2 - 30,
    margin: 10,
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, shadowOffset: {width:0, height:2}
  },
  productImage: {
    width: '100%',
    height: 150,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  productInfo: { padding: 10 },
  productName: { fontWeight: 'bold' },
  productPrice: { color: '#888', marginTop: 4 },
  error: { textAlign: 'center', color: 'red' },

  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheetCloseArea: {
    flex: 1,
  },
  productSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    height: '85%',
    width: '100%',
  },
  sheetHandle: {
    width: 40,
    height: 5,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    alignSelf: 'center',
    marginTop: 12,
  },
  sheetContent: {
    paddingBottom: 40,
  },
  sheetFullImage: {
    width: '100%',
    height: 350,
    resizeMode: 'contain',
    marginTop: 20,
  },
  sheetInfoSection: {
    padding: 20,
    alignItems: 'center',
  },
  sheetBrand: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 5,
  },
  sheetTitle: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
  },
  sheetSubtitle: {
    fontSize: 14,
    color: '#888',
    marginBottom: 15,
  },
  sheetPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  sheetCurrentPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#D32F2F',
  },
  sheetOldPrice: {
    fontSize: 16,
    color: '#999',
    textDecorationLine: 'line-through',
    marginHorizontal: 10,
  },
  discountBadge: {
    backgroundColor: '#FFEBEE',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  discountText: {
    color: '#D32F2F',
    fontWeight: 'bold',
    fontSize: 12,
  },
  addToCartButton: {
    backgroundColor: '#000',
    width: '100%',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 30,
  },
  addToCartText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  modalContainer: { flex: 1, backgroundColor: '#fff' },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#f2f2f2',
    borderRadius: 30,
    paddingHorizontal: 15,
    paddingVertical: 10,
    alignItems: 'center',
  },
  searchInput: { marginLeft: 10, flex: 1 },
  cancel: { marginLeft: 15, fontWeight: '600', fontSize: 16 },
  searchItem: {
    flexDirection: 'row',
    padding: 15,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  searchImage: { width: 50, height: 50, marginRight: 15 },
  price: { marginTop: 4, fontWeight: '600' },
});