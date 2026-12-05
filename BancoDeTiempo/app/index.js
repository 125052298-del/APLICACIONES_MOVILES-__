import React from 'react';
import { Redirect } from 'expo-router';
import { Page, T, Card, C } from '../components/UI';
import { useAuth } from '../contexts/AuthContext';
import { getRoleHomeRoute } from '../utils/roles';

export default function IndexRoute() {
  const { user, ready, error } = useAuth();

  if (!ready) {
    return (
      <Page>
        <Card>
          <T>Preparando el Banco de Tiempo...</T>
        </Card>
      </Page>
    );
  }

  if (error) {
    return (
      <Page>
        <Card>
          <T bold color="#b42318">No se pudo abrir la base de datos.</T>
          <T color={C.muted} style={{ marginTop: 8 }}>{error}</T>
        </Card>
      </Page>
    );
  }

  return <Redirect href={getRoleHomeRoute(user)} />;
}
