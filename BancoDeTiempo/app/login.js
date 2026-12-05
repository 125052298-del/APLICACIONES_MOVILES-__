import React, { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import LoginScreen from '../screens/LoginScreen';
import { useAuth } from '../contexts/AuthContext';
import { getAdminCount } from '../services/database';

export default function LoginRoute() {
  const router = useRouter();
  const db = useSQLiteContext();
  const { user, login, register, createAdmin } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [canRegisterAdmin, setCanRegisterAdmin] = useState(null);

  useEffect(() => {
    if (user) router.replace('/(tabs)');
  }, [router, user]);

  useEffect(() => {
    let active = true;
    getAdminCount(db)
      .then((count) => {
        if (active) setCanRegisterAdmin(count === 0);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      });
    return () => {
      active = false;
    };
  }, [db]);

  async function submit({
    mode,
    name,
    email,
    password,
    passwordConfirmation,
    isAdmin,
  }) {
    setError('');
    if (mode === 'register' && !name.trim()) {
      setError('Escribe tu nombre completo.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Escribe un correo electrónico válido.');
      return;
    }
    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (mode === 'register' && isAdmin && password !== passwordConfirmation) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setBusy(true);
    try {
      if (mode === 'register' && isAdmin) await createAdmin({ name, email, password });
      else if (mode === 'register') await register({ name, email, password });
      else await login({
        email,
        password,
        expectedRole: isAdmin ? 'ADMIN' : undefined,
      });
      router.replace('/(tabs)');
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <LoginScreen
      onSubmit={submit}
      onGuest={() => router.replace('/(tabs)')}
      busy={busy}
      error={error}
      canRegisterAdmin={canRegisterAdmin}
    />
  );
}
