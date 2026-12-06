import React, { useState } from 'react';
import { Page, T, Card, Btn, Row, Search, Heading, C } from '../components/UI';

export default function GestionScreen({
  users = [],
  loading = false,
  busy = false,
  message,
  onBack,
  onSetActive,
}) {
  const [query, setQuery] = useState('');
  const visibleUsers = users.filter((user) =>
    `${user.name} ${user.email} ${user.role}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  return (
    <Page>
      <Btn outline color={C.blue} onPress={onBack}>Volver al panel</Btn>
      <Heading>Gestión de usuarios</Heading>
      <T color={C.muted} style={{ marginBottom: 8 }}>
        Consulta las cuentas y suspende o reactiva usuarios normales. Las cuentas administradoras no se modifican aquí.
      </T>
      {message ? (
        <Card>
          <T color={message.type === 'error' ? '#b42318' : C.green}>{message.text}</T>
        </Card>
      ) : null}
      <Search
        placeholder="Buscar por nombre, correo o rol"
        value={query}
        onChangeText={setQuery}
      />
      {loading ? (
        <Card><T color={C.muted}>Cargando cuentas...</T></Card>
      ) : visibleUsers.length ? (
        visibleUsers.map((user) => (
          <Card key={user.id}>
            <Row>
              <T bold style={{ flex: 1 }}>{user.name}</T>
              <T size={12} color={user.active ? C.green : '#b42318'}>
                {user.active ? 'Activa' : 'Suspendida'}
              </T>
            </Row>
            <T size={13} color={C.muted}>{user.email}</T>
            <T size={12} color={C.muted} style={{ marginTop: 4 }}>
              {user.role} · {user.available} créditos disponibles
            </T>
            {user.role === 'USUARIO' ? (
              <Btn
                outline
                color={user.active ? '#b42318' : C.green}
                onPress={() => onSetActive(user)}
                disabled={busy}
              >
                {user.active ? 'Suspender cuenta' : 'Reactivar cuenta'}
              </Btn>
            ) : null}
          </Card>
        ))
      ) : (
        <Card>
          <T color={C.muted}>No hay cuentas que coincidan con la búsqueda.</T>
        </Card>
      )}
    </Page>
  );
}
