import { View, Text, StyleSheet } from 'react-native';

export default function FavorisScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Mes Favoris</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  text: { fontSize: 18, fontWeight: 'bold' }
});