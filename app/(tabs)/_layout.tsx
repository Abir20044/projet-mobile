import { Tabs } from 'expo-router';
import { Home, Search, ShoppingBag, Heart, User } from 'lucide-react-native';
import { View } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#000',
        tabBarInactiveTintColor: '#888',
        tabBarStyle: {
          height: 60,
          paddingBottom: 10,
          backgroundColor: '#FFF',
          borderTopWidth: 1,
          borderTopColor: '#EEE',
        },
        headerShown: false,
      }}
    >
      {/* 1. L'ACCUEIL */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ color }) => <Home size={24} color={color} />,
        }}
      />

      {/* 2. LE CATALOGUE */}
      <Tabs.Screen
        name="catalogue"
        options={{
          title: 'Shopping',
          tabBarIcon: ({ color }) => <Search size={24} color={color} />,
        }}
      />

      {/* 3. LE PANIER */}
      <Tabs.Screen
        name="panier"
        options={{
          title: 'Panier',
          tabBarIcon: ({ color }) => <ShoppingBag size={24} color={color} />,
        }}
      />

      {/* 4. LES FAVORIS */}
      <Tabs.Screen
        name="favoris"
        options={{
          title: 'Mes favoris',
          tabBarIcon: ({ color }) => <Heart size={24} color={color} />,
        }}
      />

      {/* 5. LE COMPTE */}
      <Tabs.Screen
        name="compte"
        options={{
          title: 'Mon compte',
          tabBarIcon: ({ color }) => <User size={24} color={color} />,
        }}
      />

      {/* ======================================================= */}
      {/* ON CACHE LES ONGLETS INDÉSIRABLES ICI                     */}
      {/* ======================================================= */}

      <Tabs.Screen
        name="order-details"
        options={{
          href: null, // Cache l'icône de l'historique en bas
        }}
      />

      <Tabs.Screen
        name="explore"
        options={{
          href: null, // Cache l'icône explore en bas
        }}
      />

    </Tabs>
  );
}