import React, { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import PublicarCursoScreen from '../screens/PublicarCursoScreen';
import RoleGuard from '../components/RoleGuard';
import { useAuth } from '../contexts/AuthContext';
import { USER_ROLE } from '../utils/roles';
import { createUserCourse, getCategories } from '../services/database';

export default function PublicarCursoRoute() {
  return (
    <RoleGuard allowedRoles={[USER_ROLE]}>
      <PublicarCursoContent />
    </RoleGuard>
  );
}

function PublicarCursoContent() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const loadCategories = useCallback(async () => {
    setCategories(await getCategories(db));
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      loadCategories().catch((error) =>
        setMessage({ type: 'error', text: `No se pudieron cargar las categorías: ${error.message}` }),
      );
    }, [loadCategories]),
  );

  async function submitCourse(course) {
    setBusy(true);
    setMessage(null);
    try {
      await createUserCourse(db, user.id, course);
      setMessage({ type: 'success', text: 'Tu curso ya está publicado en el catálogo.' });
      return true;
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
      return false;
    } finally {
      setBusy(false);
    }
  }

  return (
    <PublicarCursoScreen
      user={user}
      categories={categories}
      busy={busy}
      message={message}
      onSubmit={submitCourse}
      onBack={() => router.replace('/(tabs)/perfil')}
      onViewCatalog={() => router.replace('/cursos')}
    />
  );
}
