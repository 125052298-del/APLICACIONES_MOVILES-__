import React, { useCallback, useState } from 'react';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import DetalleUsuarioScreen from '../../screens/DetalleUsuarioScreen';
import RoleGuard from '../../components/RoleGuard';
import { useAuth } from '../../contexts/AuthContext';
import { getServiceById, getServiceReviews } from '../../services/database';
import { USER_ROLE } from '../../utils/roles';
import { goBackOrReplace } from '../../utils/navigation';

function parseId(value) {
  const parsed = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export default function ServiceDetailsRoute() {
  return (
    <RoleGuard allowedRoles={[USER_ROLE]} allowGuest>
      <ServiceDetailsContent />
    </RoleGuard>
  );
}

function ServiceDetailsContent() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const serviceId = parseId(id);
  const [service, setService] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  const loadService = useCallback(async () => {
    setLoading(true);
    setFeedback(null);
    try {
      if (!serviceId) throw new Error('El identificador del servicio no es válido.');
      const [serviceDetails, serviceReviews] = await Promise.all([
        getServiceById(db, serviceId),
        getServiceReviews(db, serviceId),
      ]);
      setService(serviceDetails);
      setReviews(serviceReviews);
      if (!serviceDetails) setFeedback({ type: 'error', text: 'Este servicio ya no está disponible.' });
    } catch (error) {
      setService(null);
      setReviews([]);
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

  function requestService() {
    if (!user) {
      router.push('/login');
      return;
    }
    if (service) router.push(`/solicitud/${service.id}`);
  }

  return (
    <DetalleUsuarioScreen
      service={service}
      user={user}
      availableCredits={user?.available ?? 0}
      reviews={reviews}
      loading={loading}
      feedback={feedback}
      onBack={() => goBackOrReplace(router, '/(tabs)/catalogo')}
      onRequest={requestService}
      onLogin={() => router.push('/login')}
    />
  );
}
