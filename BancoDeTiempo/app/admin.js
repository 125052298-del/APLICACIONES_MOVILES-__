import React, { useCallback, useState } from 'react';
import { Redirect, useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import AdminScreen from '../screens/AdminScreen';
import { useAuth } from '../contexts/AuthContext';
import { Page, T, Card } from '../components/UI';
import { ADMIN_ROLE, getRoleHomeRoute } from '../utils/roles';
import {
  adminDeleteCourse,
  addCategory,
  addCourse,
  getCategories,
  getCourses,
} from '../services/database';

export default function AdminRoute() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { user, ready } = useAuth();
  const [categories, setCategories] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loadingContent, setLoadingContent] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const loadContent = useCallback(async () => {
    if (!user || user.role !== ADMIN_ROLE) return;
    setLoadingContent(true);
    try {
      const [availableCategories, availableCourses] = await Promise.all([
        getCategories(db),
        getCourses(db, user.id),
      ]);
      setCategories(availableCategories);
      setCourses(availableCourses);
    } finally {
      setLoadingContent(false);
    }
  }, [db, user]);

  useFocusEffect(
    useCallback(() => {
      loadContent().catch((error) =>
        setMessage({ type: 'error', text: `No se pudo cargar el panel: ${error.message}` }),
      );
    }, [loadContent]),
  );

  async function createCategory(name) {
    setBusy(true);
    setMessage(null);
    try {
      await addCategory(db, user.id, name);
      await loadContent();
      setMessage({ type: 'success', text: 'Categoría agregada.' });
      return true;
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function createCourse(course) {
    setBusy(true);
    setMessage(null);
    try {
      await addCourse(db, user.id, course);
      await loadContent();
      setMessage({ type: 'success', text: 'Curso publicado correctamente.' });
      return true;
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function removeCourse(course) {
    setBusy(true);
    setMessage(null);
    try {
      await adminDeleteCourse(db, user.id, course.id);
      await loadContent();
      setMessage({ type: 'success', text: 'El curso se eliminó del catálogo.' });
      return true;
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
      return false;
    } finally {
      setBusy(false);
    }
  }

  if (!ready) {
    return (
      <Page>
        <Card><T>Validando sesión...</T></Card>
      </Page>
    );
  }
  if (!user) return <Redirect href="/login" />;
  if (user.role !== ADMIN_ROLE) return <Redirect href={getRoleHomeRoute(user)} />;

  return (
    <AdminScreen
      categories={categories}
      courses={courses}
      loadingContent={loadingContent}
      currentUserId={user.id}
      busy={busy}
      message={message}
      onBack={() => router.replace('/(tabs)/perfil')}
      onNavigate={(label) => {
        if (label === 'Cursos') router.push('/cursos');
        if (label === 'Usuarios') router.push('/gestion');
        if (label === 'Métricas') router.push('/metricas');
        if (label === 'Reportes') router.push('/reportes');
      }}
      onAddCategory={createCategory}
      onAddCourse={createCourse}
      onDeleteCourse={removeCourse}
      onViewCourseDetails={(course) => router.push(`/curso/${course.id}`)}
    />
  );
}
