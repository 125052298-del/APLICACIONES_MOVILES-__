import React, { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import InicioScreen from '../../screens/InicioScreen';
import { useAuth } from '../../contexts/AuthContext';
import RoleGuard from '../../components/RoleGuard';
import { USER_ROLE } from '../../utils/roles';
import {
  createRequest,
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
  const { user, refreshUser } = useAuth();
  const [services, setServices] = useState([]);
  const [courses, setCourses] = useState([]);
  const [requesting, setRequesting] = useState(false);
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

  async function requestService(service) {
    if (!user) {
      router.push('/login');
      return;
    }
    setRequesting(true);
    setFeedback(null);
    try {
      await createRequest(db, user.id, service.id);
      await refreshUser();
      await loadContent();
      setFeedback({ type: 'success', text: 'Solicitud enviada; tus créditos quedaron reservados.' });
      router.push('/(tabs)/intercambios');
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setRequesting(false);
    }
  }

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
      onViewCourseDetails={(course) => router.push(`/curso/${course.id}`)}
      onNavigate={navigate}
      onRequest={requestService}
      requesting={requesting}
      feedback={feedback}
    />
  );
}
