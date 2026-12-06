import React, { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import MetricasScreen from '../screens/MetricasScreen';
import RoleGuard from '../components/RoleGuard';
import { useAuth } from '../contexts/AuthContext';
import { getAdminMetrics } from '../services/database';
import { ADMIN_ROLE } from '../utils/roles';

export default function MetricsRoute() {
  return (
    <RoleGuard allowedRoles={[ADMIN_ROLE]}>
      <MetricsContent />
    </RoleGuard>
  );
}

function MetricsContent() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { user } = useAuth();
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  const loadMetrics = useCallback(async () => {
    setLoading(true);
    setFeedback('');
    try {
      setMetrics(await getAdminMetrics(db, user.id));
    } catch (error) {
      setMetrics(null);
      setFeedback(`No se pudieron cargar las métricas: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }, [db, user]);

  useFocusEffect(
    useCallback(() => {
      loadMetrics();
    }, [loadMetrics]),
  );

  return (
    <MetricasScreen
      metrics={metrics}
      loading={loading}
      feedback={feedback}
      onBack={() => router.replace('/admin')}
    />
  );
}
