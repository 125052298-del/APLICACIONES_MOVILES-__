import React from 'react';
import { Redirect } from 'expo-router';
import { Page, Card, T } from './UI';
import { useAuth } from '../contexts/AuthContext';
import { getRoleHomeRoute } from '../utils/roles';

export default function RoleGuard({
  children,
  allowedRoles,
  allowGuest = false,
}) {
  const { user, ready } = useAuth();

  if (!ready) {
    return (
      <Page>
        <Card><T>Validando sesión...</T></Card>
      </Page>
    );
  }
  if (!user) return allowGuest ? children : <Redirect href="/login" />;
  if (!allowedRoles.includes(user.role)) {
    return <Redirect href={getRoleHomeRoute(user)} />;
  }
  return children;
}
