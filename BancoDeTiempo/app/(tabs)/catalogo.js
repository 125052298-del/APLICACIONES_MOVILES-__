import React, { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import CatalogoScreen from '../../screens/CatalogoScreen';
import { useAuth } from '../../contexts/AuthContext';
import RoleGuard from '../../components/RoleGuard';
import { USER_ROLE } from '../../utils/roles';
import {
  getCourses,
  getServices,
  toggleCourseFavorite,
} from '../../services/database';

export default function CatalogoRoute() {
  return (
    <RoleGuard allowedRoles={[USER_ROLE]} allowGuest>
      <CatalogoContent />
    </RoleGuard>
  );
}

function CatalogoContent() {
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
        setFeedback({ type: 'error', text: `No se pudo cargar el catálogo: ${error.message}` }),
      );
    }, [loadContent]),
  );

  function viewService(service) {
    router.push(`/servicio/${service.id}`);
  }

  async function toggleFavorite(course) {
    if (!user) {
      router.push('/login');
      return;
    }
    try {
      const isFavorite = await toggleCourseFavorite(db, user.id, course.id);
      await loadContent();
      setFeedback({
        type: 'success',
        text: isFavorite ? 'Curso guardado en favoritos.' : 'Curso quitado de favoritos.',
      });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    }
  }

  function navigate(label) {
    const paths = {
      Perfil: '/(tabs)/perfil',
      Cursos: '/cursos',
      Favoritos: '/favoritos',
    };
    if (!paths[label]) return;
    if (label === 'Perfil') router.replace(paths[label]);
    else router.push(paths[label]);
  }

  return (
    <CatalogoScreen
      services={services}
      courses={courses}
      user={user}
      onNavigate={navigate}
      onRequest={viewService}
      onToggleFavorite={toggleFavorite}
      onViewCourseDetails={(course) => router.push(`/curso/${course.id}`)}
      feedback={feedback}
    />
  );
}
