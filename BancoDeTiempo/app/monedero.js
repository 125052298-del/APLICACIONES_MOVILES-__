import React, { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import MonederoScreen from '../screens/MonederoScreen';
import RoleGuard from '../components/RoleGuard';
import { useAuth } from '../contexts/AuthContext';
import { getWalletData } from '../services/database';
import { USER_ROLE } from '../utils/roles';
import { goBackOrReplace } from '../utils/navigation';

export default function WalletRoute() {
  return (
    <RoleGuard allowedRoles={[USER_ROLE]}>
      <WalletContent />
    </RoleGuard>
  );
}

function WalletContent() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  const loadWallet = useCallback(async () => {
    setLoading(true);
    setFeedback('');
    try {
      setData(await getWalletData(db, user.id));
    } catch (error) {
      setData(null);
      setFeedback(`No se pudo cargar el monedero: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }, [db, user]);

  useFocusEffect(
    useCallback(() => {
      loadWallet();
    }, [loadWallet]),
  );

  return (
    <MonederoScreen
      balance={data?.balance}
      transactions={data?.transactions}
      loading={loading}
      feedback={feedback}
      onBack={() => goBackOrReplace(router, '/(tabs)/perfil')}
    />
  );
}
