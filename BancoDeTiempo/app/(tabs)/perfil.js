import React from 'react';
import { useRouter } from 'expo-router';
import PerfilScreen from '../../screens/PerfilScreen';
import { useAuth } from '../../contexts/AuthContext';

export default function PerfilRoute() {
  const router = useRouter();
  const { user, logout } = useAuth();

  async function signOut() {
    await logout();
    router.replace('/login');
  }

  function navigate(label) {
    const paths = {
      Publicar: '/(tabs)/publicar',
      Cursos: '/cursos',
      Favoritos: '/favoritos',
      Admin: '/admin',
    };
    if (paths[label]) router.push(paths[label]);
  }

  return (
    <PerfilScreen
      user={user}
      onNavigate={navigate}
      onLogin={() => router.push('/login')}
      onLogout={signOut}
    />
  );
}
