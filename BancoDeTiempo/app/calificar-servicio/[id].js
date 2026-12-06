import React, { useCallback, useState } from 'react';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import CalificarServicioScreen from '../../screens/CalificarServicioScreen';
import RoleGuard from '../../components/RoleGuard';
import { useAuth } from '../../contexts/AuthContext';
import { getRequestReview, saveRequestReview } from '../../services/database';
import { USER_ROLE } from '../../utils/roles';
import { goBackOrReplace } from '../../utils/navigation';

function parseId(value) {
  const parsed = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export default function CalificarServicioRoute() {
  return (
    <RoleGuard allowedRoles={[USER_ROLE]}>
      <ReviewContent />
    </RoleGuard>
  );
}

function ReviewContent() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const requestId = parseId(id);
  const [request, setRequest] = useState(null);
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadReview = useCallback(async () => {
    setLoading(true);
    setFeedback(null);
    try {
      if (!requestId) throw new Error('El identificador del intercambio no es válido.');
      const savedReview = await getRequestReview(db, user.id, requestId);
      setRequest(savedReview);
      setRating(savedReview.rating ?? 0);
      setBody(savedReview.body ?? '');
    } catch (error) {
      setRequest(null);
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  }, [db, requestId, user]);

  useFocusEffect(
    useCallback(() => {
      loadReview();
    }, [loadReview]),
  );

  async function submitReview() {
    if (!user || !requestId) return;
    setBusy(true);
    setFeedback(null);
    try {
      await saveRequestReview(db, user.id, requestId, rating, body);
      await loadReview();
      setFeedback({ type: 'success', text: 'Tu reseña se guardó correctamente.' });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <CalificarServicioScreen
      request={request}
      rating={rating}
      body={body}
      busy={busy}
      loading={loading}
      feedback={feedback}
      onBack={() => goBackOrReplace(router, '/(tabs)/intercambios')}
      onChangeRating={setRating}
      onChangeBody={setBody}
      onSubmit={submitReview}
    />
  );
}
