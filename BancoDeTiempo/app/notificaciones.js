import React, { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import NotificacionesScreen from '../screens/NotificacionesScreen';
import RoleGuard from '../components/RoleGuard';
import { useAuth } from '../contexts/AuthContext';
import { getNotifications } from '../services/database';
import { USER_ROLE } from '../utils/roles';

export default function NotificationsRoute() {
  return (
    <RoleGuard allowedRoles={[USER_ROLE]}>
      <NotificationsContent />
    </RoleGuard>
  );
}

function NotificationsContent() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setFeedback('');
    try {
      setNotifications(await getNotifications(db, user.id));
    } catch (error) {
      setNotifications([]);
      setFeedback(`No se pudo cargar la actividad: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }, [db, user]);

  useFocusEffect(
    useCallback(() => {
      loadNotifications();
    }, [loadNotifications]),
  );

  return (
    <NotificacionesScreen
      notifications={notifications}
      loading={loading}
      feedback={feedback}
      onOpen={(notification) => {
        if (notification.type === 'course') {
          router.push(`/curso/${notification.contentId}`);
        } else {
          router.push('/(tabs)/intercambios');
        }
      }}
      onBack={() => router.replace('/(tabs)/perfil')}
    />
  );
}
