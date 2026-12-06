import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { C, Page, T, Card } from '../../components/UI';
import { useAuth } from '../../contexts/AuthContext';
import { ADMIN_ROLE } from '../../utils/roles';

const icons = {
  index: 'home-outline',
  catalogo: 'grid-outline',
  publicar: 'add-circle-outline',
  intercambios: 'swap-horizontal-outline',
  perfil: 'person-outline',
};

export default function TabsLayout() {
  const { user, ready } = useAuth();
  if (!ready) {
    return (
      <Page>
        <Card><T>Validando sesión...</T></Card>
      </Page>
    );
  }

  const isAdmin = user?.role === ADMIN_ROLE;
  const isGuest = !user;
  const hiddenTab = () => null;
  const memberTabOptions = isAdmin ? { tabBarButton: hiddenTab } : {};
  const signedInOnlyTabOptions = isAdmin || isGuest
    ? { tabBarButton: hiddenTab }
    : {};

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { display: 'none' },
        tabBarActiveTintColor: C.green,
        tabBarInactiveTintColor: '#9aa7b5',
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={icons[route.name]} size={size} color={color} />
        ),
      })}
    >
      <Tabs.Screen name="index" options={{ title: 'Inicio', ...memberTabOptions }} />
      <Tabs.Screen name="catalogo" options={{ title: 'Catálogo', ...memberTabOptions }} />
      <Tabs.Screen name="publicar" options={{ title: 'Publicar', ...signedInOnlyTabOptions }} />
      <Tabs.Screen name="intercambios" options={{ title: 'Intercambios', ...signedInOnlyTabOptions }} />
      <Tabs.Screen
        name="perfil"
        options={{ title: isAdmin ? 'Mi perfil' : 'Perfil' }}
      />
    </Tabs>
  );
}
