import { View, Text, Image, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();

  return (
    <ScrollView style={styles.container}>
      <Image
        source={{ uri: 'https://via.placeholder.com/400' }}
        style={styles.image}
      />

      <Text style={styles.brand}>PRODUIT #{id}</Text>
      <Text style={styles.title}>Nom du produit</Text>
      <Text style={styles.price}>99,00 €</Text>

      <Text style={styles.description}>
        Description du produit ici.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  image: { width: '100%', height: 400 },
  brand: { marginTop: 20, textAlign: 'center', fontWeight: '700' },
  title: { fontSize: 22, fontWeight: '700', textAlign: 'center', marginVertical: 10 },
  price: { fontSize: 24, fontWeight: '900', color: '#c00', textAlign: 'center' },
  description: { padding: 20, fontSize: 16, color: '#555' },
});

