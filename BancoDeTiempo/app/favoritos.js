import React, { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import FavoritosScreen from '../screens/FavoritosScreen';
import RoleGuard from '../components/RoleGuard';
import { useAuth } from '../contexts/AuthContext';
import { goBackOrReplace } from '../utils/navigation';
import { USER_ROLE } from '../utils/roles';
import {
  getFavoriteCourses,
  toggleCourseFavorite,
} from '../services/database';

export default function FavoritosRoute() {
  return (
    <RoleGuard allowedRoles={[USER_ROLE]}>
      <FavoritosContent />
    </RoleGuard>
  );
}

function FavoritosContent() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [feedback, setFeedback] = useState(null);

  const loadFavorites = useCallback(async () => {
    setCourses(user ? await getFavoriteCourses(db, user.id) : []);
  }, [db, user]);

  useFocusEffect(
    useCallback(() => {
      loadFavorites().catch((error) =>
        setFeedback({ type: 'error', text: `No se pudieron cargar los favoritos: ${error.message}` }),
      );
    }, [loadFavorites]),
  );

  async function removeFavorite(course) {
    if (!user) return;
    try {
      await toggleCourseFavorite(db, user.id, course.id);
      await loadFavorites();
      setFeedback({ type: 'success', text: 'Curso quitado de favoritos.' });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    }
  }

  return (
    <FavoritosScreen
      user={user}
      courses={courses}
      feedback={feedback}
      onBack={() => goBackOrReplace(router, '/cursos')}
      onLogin={() => router.push('/login')}
      onBrowseCourses={() => router.replace('/cursos')}
      onToggleFavorite={removeFavorite}
      onViewDetails={(course) => router.push(`/curso/${course.id}`)}
    />
  );
}
