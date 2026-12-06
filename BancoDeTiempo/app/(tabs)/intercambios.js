import React, { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import IntercambiosScreen from '../../screens/IntercambiosScreen';
import { useAuth } from '../../contexts/AuthContext';
import RoleGuard from '../../components/RoleGuard';
import { USER_ROLE } from '../../utils/roles';
import { getRequests, updateRequest } from '../../services/database';

export default function IntercambiosRoute() {
  return (
    <RoleGuard allowedRoles={[USER_ROLE]}>
      <IntercambiosContent />
    </RoleGuard>
  );
}

function IntercambiosContent() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [requests, setRequests] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const loadRequests = useCallback(async () => {
    setRequests(user ? await getRequests(db, user.id) : []);
  }, [db, user]);

  useFocusEffect(
    useCallback(() => {
      loadRequests().catch((error) => setMessage({ type: 'error', text: error.message }));
    }, [loadRequests]),
  );

  async function changeStatus(requestId, status) {
    if (!user) return;
    setBusy(true);
    setMessage(null);
    try {
      await updateRequest(db, user.id, requestId, status);
      await refreshUser();
      await loadRequests();
      setMessage({ type: 'success', text: 'El intercambio se actualizó correctamente.' });
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  function navigate(label) {
    if (label === 'Catálogo') router.push('/(tabs)/catalogo');
  }

  return (
    <IntercambiosScreen
      requests={requests}
      onNavigate={navigate}
      onChangeStatus={changeStatus}
      onOpenChat={(request) => router.push(`/chat/${request.id}`)}
      onRateService={(request) => router.push(`/calificar-servicio/${request.id}`)}
      busy={busy}
      message={message}
    />
  );
}
