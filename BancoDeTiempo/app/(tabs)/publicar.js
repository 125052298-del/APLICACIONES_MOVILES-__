import React, { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import PublicarScreen from '../../screens/PublicarScreen';
import { useAuth } from '../../contexts/AuthContext';
import RoleGuard from '../../components/RoleGuard';
import { USER_ROLE } from '../../utils/roles';
import { addService, getCategories } from '../../services/database';

export default function PublicarRoute() {
  return (
    <RoleGuard allowedRoles={[USER_ROLE]}>
      <PublicarContent />
    </RoleGuard>
  );
}

function PublicarContent() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [createdServiceId, setCreatedServiceId] = useState(null);

  useFocusEffect(
    useCallback(() => {
      getCategories(db)
        .then(setCategories)
        .catch((error) => setMessage({ type: 'error', text: error.message }));
    }, [db]),
  );

  async function publish(service) {
    setMessage(null);
    setCreatedServiceId(null);
    if (!user) {
      setMessage({ type: 'error', text: 'Inicia sesión desde Perfil para publicar.' });
      return;
    }
    setBusy(true);
    try {
      setCreatedServiceId(await addService(db, user.id, service));
      setMessage({ type: 'success', text: 'Servicio publicado correctamente.' });
    } catch (error) {
      setCreatedServiceId(null);
      setMessage({ type: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <PublicarScreen
      categories={categories}
      onSubmit={publish}
      createdServiceId={createdServiceId}
      onConfigureAvailability={(serviceId) =>
        router.push(`/publicar-paso2?serviceId=${serviceId}`)
      }
      busy={busy}
      message={message}
    />
  );
}
