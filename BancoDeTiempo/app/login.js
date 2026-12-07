import React, { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import LoginScreen from '../screens/LoginScreen';
import { useAuth } from '../contexts/AuthContext';
import {
  ADMIN_ROLE,
  getRoleHomeRoute,
  isKnownRole,
  USER_ROLE,
} from '../utils/roles';

export default function LoginRoute() {
  const router = useRouter();
  const { user, login, register } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user && isKnownRole(user.role)) router.replace(getRoleHomeRoute(user));
  }, [router, user]);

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
    if (mode === 'register' && password !== passwordConfirmation) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setBusy(true);
    try {
      let authenticatedUser;
      if (mode === 'register') {
        authenticatedUser = await register({
          name,
          email,
          password,
          role: isAdmin ? ADMIN_ROLE : USER_ROLE,
        });
      } else {
        authenticatedUser = await login({
          email,
          password,
          expectedRole: isAdmin ? ADMIN_ROLE : USER_ROLE,
        });
      }
      router.replace(getRoleHomeRoute(authenticatedUser));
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
      onForgotPassword={() => router.push('/recuperar-password')}
      busy={busy}
      error={error}
    />
  );
}
