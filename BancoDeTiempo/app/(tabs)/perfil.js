import React, { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import PerfilScreen from '../../screens/PerfilScreen';
import { useAuth } from '../../contexts/AuthContext';
import RoleGuard from '../../components/RoleGuard';
import { ADMIN_ROLE, USER_ROLE } from '../../utils/roles';
import {
  getFavoriteCourses,
  getOwnedCourses,
  deleteCourse,
  toggleCourseFavorite,
} from '../../services/database';

export default function PerfilRoute() {
  return (
    <RoleGuard allowedRoles={[ADMIN_ROLE, USER_ROLE]} allowGuest>
      <PerfilContent />
    </RoleGuard>
  );
}

function PerfilContent() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [profileCourses, setProfileCourses] = useState({
    userId: null,
    favorites: [],
    owned: [],
  });
  const [courseFeedbackState, setCourseFeedbackState] = useState(null);
  const [deletingCourse, setDeletingCourse] = useState(false);
  const setCourseFeedback = useCallback((value) => {
    setCourseFeedbackState({ userId: user?.id ?? null, value });
  }, [user?.id]);

  const loadProfileCourses = useCallback(async () => {
    if (!user) {
      setProfileCourses({ userId: null, favorites: [], owned: [] });
      return;
    }
    const [favorites, owned] = await Promise.all([
      getFavoriteCourses(db, user.id),
      getOwnedCourses(db, user.id),
    ]);
    setProfileCourses({ userId: user.id, favorites, owned });
    setCourseFeedback(null);
  }, [db, setCourseFeedback, user]);

  useFocusEffect(
    useCallback(() => {
      loadProfileCourses().catch((error) =>
        setCourseFeedback({
          type: 'error',
          text: `No se pudieron cargar tus cursos: ${error.message}`,
        }),
      );
    }, [loadProfileCourses, setCourseFeedback]),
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

  const courseFeedbackForUser = courseFeedbackState?.userId === user?.id
    ? courseFeedbackState.value
    : null;
  const visibleCourses = profileCourses.userId === user?.id
    ? profileCourses
    : { favorites: [], owned: [] };

  return (
    <PerfilScreen
      user={user}
      favoriteCourses={visibleCourses.favorites}
      ownedCourses={visibleCourses.owned}
      courseFeedback={courseFeedbackForUser}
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
