import React, { useCallback, useState } from 'react';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import CursosScreen from '../screens/CursosScreen';
import { useAuth } from '../contexts/AuthContext';
import { goBackOrReplace } from '../utils/navigation';
import {
  getCourseCategories,
  getCourses,
  toggleCourseFavorite,
} from '../services/database';
import { ADMIN_ROLE } from '../utils/roles';

function parseCategoryId(value) {
  const parsed = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export default function CursosRoute() {
  const db = useSQLiteContext();
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [courses, setCourses] = useState([]);
  const [categoryId, setCategoryId] = useState(() => parseCategoryId(params.categoryId));
  const [feedback, setFeedback] = useState(null);

  const loadContent = useCallback(async () => {
    const [availableCategories, availableCourses] = await Promise.all([
      getCourseCategories(db),
      getCourses(db, user?.id ?? null, categoryId),
    ]);
    setCategories(availableCategories);
    setCourses(availableCourses);
  }, [db, user, categoryId]);

  useFocusEffect(
    useCallback(() => {
      loadContent().catch((error) =>
        setFeedback({ type: 'error', text: `No se pudieron cargar los cursos: ${error.message}` }),
      );
    }, [loadContent]),
  );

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
    if (label === 'Categorías') router.push('/categorias');
    if (label === 'Favoritos') router.push('/favoritos');
  }

  return (
    <CursosScreen
      courses={courses}
      categories={categories}
      categoryId={categoryId}
      user={user}
      feedback={feedback}
      onSelectCategory={setCategoryId}
      onToggleFavorite={user?.role === ADMIN_ROLE ? undefined : toggleFavorite}
      onViewDetails={(course) => router.push(`/curso/${course.id}`)}
      onNavigate={navigate}
      onBack={() => goBackOrReplace(router, '/(tabs)')}
    />
  );
}
