import React, { useCallback, useState } from 'react';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import DetalleCursoScreen from '../../screens/DetalleCursoScreen';
import { useAuth } from '../../contexts/AuthContext';
import { goBackOrReplace } from '../../utils/navigation';
import { getCourseById, toggleCourseFavorite } from '../../services/database';

function parseCourseId(value) {
  const parsed = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export default function DetalleCursoRoute() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const courseId = parseCourseId(id);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const loadCourse = useCallback(async () => {
    setLoading(true);
    setError(null);
    if (!courseId) {
      setCourse(null);
      setError('El identificador del curso no es válido.');
      setLoading(false);
      return;
    }

    try {
      const availableCourse = await getCourseById(db, courseId, user?.id ?? null);
      setCourse(availableCourse);
      if (!availableCourse) setError('No encontramos este curso en el catálogo.');
    } catch (loadError) {
      setError(`No se pudieron cargar los detalles: ${loadError.message}`);
    } finally {
      setLoading(false);
    }
  }, [db, courseId, user]);

  useFocusEffect(
    useCallback(() => {
      loadCourse();
    }, [loadCourse]),
  );

  async function toggleFavorite() {
    if (!user || !course) {
      router.push('/login');
      return;
    }
    try {
      const isFavorite = await toggleCourseFavorite(db, user.id, course.id);
      await loadCourse();
      setFeedback({
        type: 'success',
        text: isFavorite ? 'Curso guardado en favoritos.' : 'Curso quitado de favoritos.',
      });
    } catch (toggleError) {
      setFeedback({ type: 'error', text: toggleError.message });
    }
  }

  return (
    <DetalleCursoScreen
      course={course}
      user={user}
      loading={loading}
      error={error}
      feedback={feedback}
      onBack={() => goBackOrReplace(router, '/cursos')}
      onLogin={() => router.push('/login')}
      onToggleFavorite={toggleFavorite}
    />
  );
}
