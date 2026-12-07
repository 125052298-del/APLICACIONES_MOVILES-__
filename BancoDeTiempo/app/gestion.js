import React, { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import GestionScreen from '../screens/GestionScreen';
import { useAuth } from '../contexts/AuthContext';
import RoleGuard from '../components/RoleGuard';
import { ADMIN_ROLE } from '../utils/roles';
import { getUsersForAdmin, setUserActive, setUserRole } from '../services/database';

export default function GestionRoute() {
  return (
    <RoleGuard allowedRoles={[ADMIN_ROLE]}>
      <GestionContent />
    </RoleGuard>
  );
}

function GestionContent() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const loadUsers = useCallback(async () => {
    if (!user || user.role !== ADMIN_ROLE) return;
    setLoading(true);
    try {
      setUsers(await getUsersForAdmin(db, user.id));
    } finally {
      setLoading(false);
    }
  }, [db, user]);

  useFocusEffect(
    useCallback(() => {
      loadUsers().catch((error) =>
        setMessage({ type: 'error', text: `No se pudieron cargar las cuentas: ${error.message}` }),
      );
    }, [loadUsers]),
  );

  async function changeStatus(targetUser) {
    setBusy(true);
    setMessage(null);
    try {
      await setUserActive(db, user.id, targetUser.id, !targetUser.active);
      await loadUsers();
      setMessage({
        type: 'success',
        text: targetUser.active
          ? `La cuenta de ${targetUser.name} fue suspendida.`
          : `La cuenta de ${targetUser.name} fue reactivada.`,
      });
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  async function changeRole(targetUser, role) {
    setBusy(true);
    setMessage(null);
    try {
      await setUserRole(db, user.id, targetUser.id, role);
      await loadUsers();
      setMessage({
        type: 'success',
        text: role === ADMIN_ROLE
          ? `${targetUser.name} ahora tiene permisos de administrador.`
          : `Se retiraron los permisos de administrador de ${targetUser.name}.`,
      });
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <GestionScreen
      users={users}
      currentUserId={user.id}
      loading={loading}
      busy={busy}
      message={message}
      onBack={() => router.replace('/admin')}
      onSetActive={changeStatus}
      onSetRole={changeRole}
    />
  );
}
