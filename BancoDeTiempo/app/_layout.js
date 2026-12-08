import React from 'react';
import { View } from 'react-native';
import { Stack, usePathname, useRouter } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { initializeDatabase } from '../services/database';
import { Nav } from '../components/UI';
import { ADMIN_ROLE } from '../utils/roles';


const USER_TABS = [
  ['Inicio', 'home-outline'],
  ['Catálogo', 'grid-outline'],
  ['Publicar', 'add-circle-outline'],
  ['Intercambios', 'swap-horizontal-outline'],
  ['Perfil', 'person-outline'],
];

function AppShell() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, ready } = useAuth();
  const isAuthScreen = pathname === '/login' || pathname === '/recuperar-password';
  const isAdmin = user?.role === ADMIN_ROLE;
  const tabs = isAdmin ? undefined : USER_TABS;
  const routes = isAdmin
    ? {
        Panel: '/admin',
        Catálogo: '/cursos',
        Usuarios: '/gestion',
        Perfil: '/(tabs)/perfil',
      }
    : {
        Inicio: '/(tabs)',
        Catálogo: '/(tabs)/catalogo',
        Publicar: '/(tabs)/publicar',
        Intercambios: '/(tabs)/intercambios',
        Perfil: '/(tabs)/perfil',
      };

  function navigate(label) {
    if (routes[label]) router.replace(routes[label]);
  }

  function selectedTab() {
    const path = pathname || '/';
    if (isAdmin) {
      if (path === '/admin') return 'Panel';
      if (path === '/metricas' || path === '/reportes') return 'Panel';
      if (path === '/gestion') return 'Usuarios';
      if (
        path.includes('/perfil') ||
        path === '/ajustes-perfil'
      ) return 'Perfil';
      if (
        path === '/cursos' ||
        path === '/categorias' ||
        path === '/favoritos' ||
        path.startsWith('/curso/') ||
        path.startsWith('/servicio/') ||
        path.startsWith('/solicitud/')
      ) return 'Catálogo';
      return null;
    }

    if (path === '/' || path === '/(tabs)') return 'Inicio';
    if (path === '/publicar-curso') return 'Perfil';
    if (path.includes('/catalogo')) return 'Catálogo';
    if (path.startsWith('/chat/curso/')) return 'Catálogo';
    if (path.includes('/publicar')) return 'Publicar';
    if (
      path.includes('/intercambios') ||
      path.startsWith('/chat/') ||
      path.startsWith('/calificar-servicio/')
    ) return 'Intercambios';
    if (
      path.includes('/perfil') ||
      path === '/monedero' ||
      path === '/notificaciones' ||
      path === '/ajustes-perfil' ||
      path === '/agregar-habilidad'
    ) return 'Perfil';
    if (
      path === '/cursos' ||
      path === '/categorias' ||
      path === '/favoritos' ||
      path.startsWith('/curso/')
    ) return 'Catálogo';
    return null;
  }

  return (
    <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }} />
      {ready && !isAuthScreen ? (
        <Nav
          selected={selectedTab()}
          admin={isAdmin}
          tabs={tabs}
          onNavigate={navigate}
        />
      ) : null}
    </View>
  );
}

export default function RootLayout() {
  const pathname = usePathname();
  if (pathname?.startsWith('/ui-preview')) {
    return <Stack screenOptions={{ headerShown: false }} />;
  }

  return (
    <SQLiteProvider databaseName="banco-de-tiempo.db" onInit={initializeDatabase}>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </SQLiteProvider>
  );
}
