import React, { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import CatalogoScreen from '../../screens/CatalogoScreen';
import { useAuth } from '../../contexts/AuthContext';
import RoleGuard from '../../components/RoleGuard';
import { USER_ROLE } from '../../utils/roles';
import { createRequest, getServices } from '../../services/database';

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
  const { user, refreshUser } = useAuth();
  const [services, setServices] = useState([]);
  const [requesting, setRequesting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadServices = useCallback(async () => {
    setServices(await getServices(db));
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      loadServices().catch((error) =>
        setFeedback({ type: 'error', text: `No se pudieron cargar los servicios: ${error.message}` }),
      );
    }, [loadServices]),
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
      await loadServices();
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
      user={user}
      onNavigate={navigate}
      onRequest={requestService}
      requesting={requesting}
      feedback={feedback}
    />
  );
}
