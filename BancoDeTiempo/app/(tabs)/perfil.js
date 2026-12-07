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
  getOwnedServices,
  deleteCourse,
  deleteService,
  getUserSkills,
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
    services: [],
    skills: [],
  });
  const [courseFeedbackState, setCourseFeedbackState] = useState(null);
  const [deletingCourse, setDeletingCourse] = useState(false);
  const [deletingService, setDeletingService] = useState(false);
  const setCourseFeedback = useCallback((value) => {
    setCourseFeedbackState({ userId: user?.id ?? null, value });
  }, [user?.id]);

  const loadProfileCourses = useCallback(async () => {
    if (!user) {
      setProfileCourses({ userId: null, favorites: [], owned: [], services: [], skills: [] });
      return;
    }
    if (user.role !== USER_ROLE) {
      setProfileCourses({ userId: user.id, favorites: [], owned: [], services: [], skills: [] });
      setCourseFeedback(null);
      return;
    }

    const [favorites, owned, services, skills] = await Promise.all([
      getFavoriteCourses(db, user.id),
      getOwnedCourses(db, user.id),
      getOwnedServices(db, user.id),
      getUserSkills(db, user.id),
    ]);
    setProfileCourses({ userId: user.id, favorites, owned, services, skills });
    setCourseFeedback(null);
  }, [db, setCourseFeedback, user]);

  useFocusEffect(
    useCallback(() => {
      loadProfileCourses().catch((error) =>
        setCourseFeedback({
          type: 'error',
          text: `No se pudo cargar tu perfil: ${error.message}`,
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
      Cursos: '/cursos',
      Favoritos: '/favoritos',
      Admin: '/admin',
      Habilidades: '/agregar-habilidad',
      Horario: '/publicar-paso2',
    };
    if (!paths[label]) return;
    router.push(paths[label]);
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

  async function removeOwnService(service) {
    if (!user) return false;
    setDeletingService(true);
    try {
      await deleteService(db, user.id, service.id);
      await loadProfileCourses();
      setCourseFeedback({ type: 'success', text: 'Tu publicación se eliminó del catálogo.' });
      return true;
    } catch (error) {
      setCourseFeedback({ type: 'error', text: error.message });
      return false;
    } finally {
      setDeletingService(false);
    }
  }

  const courseFeedbackForUser = courseFeedbackState?.userId === (user?.id ?? null)
    ? courseFeedbackState?.value ?? null
    : null;
  const visibleCourses = profileCourses.userId === user?.id
    ? profileCourses
    : { favorites: [], owned: [], services: [], skills: [] };

  return (
    <PerfilScreen
      user={user}
      userSkills={visibleCourses.skills}
      favoriteCourses={visibleCourses.favorites}
      ownedCourses={visibleCourses.owned}
      ownedServices={visibleCourses.services}
      courseFeedback={courseFeedbackForUser}
      deletingCourse={deletingCourse}
      deletingService={deletingService}
      onNavigate={navigate}
      onOpenWallet={() => router.push('/monedero')}
      onOpenNotifications={() => router.push('/notificaciones')}
      onOpenSettings={() => router.push('/ajustes-perfil')}
      onToggleFavorite={toggleFavorite}
      onDeleteOwnCourse={removeOwnCourse}
      onDeleteService={removeOwnService}
      onViewCourseDetails={(course) => router.push(`/curso/${course.id}`)}
      onLogin={() => router.push('/login')}
      onLogout={signOut}
    />
  );
}
