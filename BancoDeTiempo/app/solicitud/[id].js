import React, { useCallback, useState } from 'react';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import SolicitudScreen from '../../screens/SolicitudScreen';
import RoleGuard from '../../components/RoleGuard';
import { useAuth } from '../../contexts/AuthContext';
import { createRequest, getServiceById } from '../../services/database';
import { USER_ROLE } from '../../utils/roles';
import { goBackOrReplace } from '../../utils/navigation';

function parseId(value) {
  const parsed = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export default function RequestServiceRoute() {
  return (
    <RoleGuard allowedRoles={[USER_ROLE]}>
      <RequestServiceContent />
    </RoleGuard>
  );
}

function RequestServiceContent() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user, refreshUser } = useAuth();
  const serviceId = parseId(id);
  const [service, setService] = useState(null);
  const [proposedDate, setProposedDate] = useState('');
  const [proposedTime, setProposedTime] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadService = useCallback(async () => {
    setLoading(true);
    setFeedback(null);
    try {
      if (!serviceId) throw new Error('El identificador del servicio no es válido.');
      const serviceDetails = await getServiceById(db, serviceId);
      setService(serviceDetails);
      if (!serviceDetails) {
        setFeedback({ type: 'error', text: 'Este servicio ya no está disponible.' });
      }
    } catch (error) {
      setService(null);
      setFeedback({ type: 'error', text: `No se pudo cargar el servicio: ${error.message}` });
    } finally {
      setLoading(false);
    }
  }, [db, serviceId]);

  useFocusEffect(
    useCallback(() => {
      loadService();
    }, [loadService]),
  );

  async function submitRequest() {
    if (!user || !serviceId) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(proposedDate)) {
      setFeedback({ type: 'error', text: 'Escribe la fecha como AAAA-MM-DD.' });
      return;
    }
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(proposedTime)) {
      setFeedback({ type: 'error', text: 'Escribe la hora en formato de 24 horas, por ejemplo 16:30.' });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      await createRequest(
        db,
        user.id,
        serviceId,
        `${proposedDate}T${proposedTime}`,
        message,
      );
      await refreshUser();
      router.replace('/(tabs)/intercambios');
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <SolicitudScreen
      service={service}
      availableCredits={user?.available ?? 0}
      proposedDate={proposedDate}
      proposedTime={proposedTime}
      message={message}
      loading={loading}
      busy={busy}
      feedback={feedback}
      onBack={() => goBackOrReplace(
        router,
        serviceId ? `/servicio/${serviceId}` : '/(tabs)/catalogo',
      )}
      onChangeDate={setProposedDate}
      onChangeTime={setProposedTime}
      onChangeMessage={setMessage}
      onSubmit={submitRequest}
    />
  );
}
