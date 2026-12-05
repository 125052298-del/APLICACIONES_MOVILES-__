import React, { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import PerfilScreen from '../../screens/PerfilScreen';
import { useAuth } from '../../contexts/AuthContext';
import {
  getFavoriteCourses,
  getOwnedCourses,
  deleteCourse,
  toggleCourseFavorite,
} from '../../services/database';

export default function PerfilRoute() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [favoriteCourses, setFavoriteCourses] = useState([]);
  const [ownedCourses, setOwnedCourses] = useState([]);
  const [courseFeedback, setCourseFeedback] = useState(null);
  const [deletingCourse, setDeletingCourse] = useState(false);

  const loadProfileCourses = useCallback(async () => {
    if (!user) {
      setFavoriteCourses([]);
      setOwnedCourses([]);
      return;
    }
    const [favorites, owned] = await Promise.all([
      getFavoriteCourses(db, user.id),
      getOwnedCourses(db, user.id),
    ]);
    setFavoriteCourses(favorites);
    setOwnedCourses(owned);
    setCourseFeedback(null);
  }, [db, user]);

  useFocusEffect(
    useCallback(() => {
      loadProfileCourses().catch((error) =>
        setCourseFeedback({
          type: 'error',
          text: `No se pudieron cargar tus cursos: ${error.message}`,
        }),
      );
    }, [loadProfileCourses]),
  );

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
    if (!paths[label]) return;
    if (label === 'Publicar') router.replace(paths[label]);
    else router.push(paths[label]);
  }

  async function toggleFavorite(course) {
    if (!user) return;
    try {
      const isFavorite = await toggleCourseFavorite(db, user.id, course.id);
      await loadProfileCourses();
      setCourseFeedback({
        type: 'success',
        text: isFavorite ? 'Curso guardado en favoritos.' : 'Curso quitado de favoritos.',
      });
    } catch (error) {
      setCourseFeedback({ type: 'error', text: error.message });
    }
  }

  async function removeOwnCourse(course) {
    if (!user) return false;
    setDeletingCourse(true);
    try {
      await deleteCourse(db, user.id, course.id);
      await loadProfileCourses();
      setCourseFeedback({ type: 'success', text: 'Tu curso se eliminó del catálogo.' });
      return true;
    } catch (error) {
      setCourseFeedback({ type: 'error', text: error.message });
      return false;
    } finally {
      setDeletingCourse(false);
    }
  }

  return (
    <PerfilScreen
      user={user}
      favoriteCourses={favoriteCourses}
      ownedCourses={ownedCourses}
      courseFeedback={courseFeedback}
      deletingCourse={deletingCourse}
      onNavigate={navigate}
      onToggleFavorite={toggleFavorite}
      onDeleteOwnCourse={removeOwnCourse}
      onViewCourseDetails={(course) => router.push(`/curso/${course.id}`)}
      onLogin={() => router.push('/login')}
      onLogout={signOut}
    />
  );
}
