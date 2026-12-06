import React, { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import InicioScreen from '../../screens/InicioScreen';
import { useAuth } from '../../contexts/AuthContext';
import RoleGuard from '../../components/RoleGuard';
import { USER_ROLE } from '../../utils/roles';
import {
  getCourses,
  getServices,
} from '../../services/database';

export default function HomeRoute() {
  return (
    <RoleGuard allowedRoles={[USER_ROLE]} allowGuest>
      <HomeContent />
    </RoleGuard>
  );
}

function HomeContent() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [courses, setCourses] = useState([]);
  const [feedback, setFeedback] = useState(null);

  const loadContent = useCallback(async () => {
    const [availableServices, availableCourses] = await Promise.all([
      getServices(db),
      getCourses(db, user?.id ?? null),
    ]);
    setServices(availableServices);
    setCourses(availableCourses);
  }, [db, user]);

  useFocusEffect(
    useCallback(() => {
      loadContent().catch((error) =>
        setFeedback({ type: 'error', text: `No se pudieron cargar los servicios: ${error.message}` }),
      );
    }, [loadContent]),
  );

  function navigate(label) {
    const paths = {
      Publicar: '/(tabs)/publicar',
      Perfil: '/(tabs)/perfil',
      'Catálogo': '/(tabs)/catalogo',
      Cursos: '/cursos',
      Categorías: '/categorias',
      Favoritos: '/favoritos',
    };
    if (!paths[label]) return;
    if (['Publicar', 'Perfil', 'Catálogo'].includes(label)) {
      router.replace(paths[label]);
    } else {
      router.push(paths[label]);
    }
  }

  return (
    <InicioScreen
      user={user}
      services={services}
      courses={courses}
      onNavigate={navigate}
      onRequest={(service) => router.push(`/servicio/${service.id}`)}
      feedback={feedback}
    />
  );
}
