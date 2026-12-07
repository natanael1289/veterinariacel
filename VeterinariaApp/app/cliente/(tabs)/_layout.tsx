import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { ClientStyles, Colors } from '../../../styles';

export default function ClienteLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primaryDark,
        tabBarInactiveTintColor: Colors.placeholder,
        tabBarStyle: ClientStyles.tabBar,
        tabBarLabelStyle: ClientStyles.tabBarLabel,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color }) => (
            <Text style={[ClientStyles.tabBarIcon, { color }]}>⌂</Text>
          ),
        }}
      />

      <Tabs.Screen
        name="mascotas"
        options={{
          title: 'Mascotas',
          tabBarIcon: ({ color }) => (
            <Text style={[ClientStyles.tabBarIcon, { color }]}>♡</Text>
          ),
        }}
      />

      <Tabs.Screen
        name="turnos"
        options={{
          title: 'Turnos',
          tabBarIcon: ({ color }) => (
            <Text style={[ClientStyles.tabBarIcon, { color }]}>▦</Text>
          ),
        }}
      />

      <Tabs.Screen
        name="productos"
        options={{
          title: 'Tienda',
          tabBarIcon: ({ color }) => (
            <Text style={[ClientStyles.tabBarIcon, { color }]}>▤</Text>
          ),
        }}
      />

      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color }) => (
            <Text style={[ClientStyles.tabBarIcon, { color }]}>♙</Text>
          ),
        }}
      />
    </Tabs>
  );
}