import React from 'react';
import { Page, T, Card, Btn, Row, C } from '../components/UI';

export default function PerfilScreen({
  user,
  onNavigate,
  onLogin,
  onLogout,
}) {
  return (
    <Page>
      <T bold size={23}>
        Mi perfil
      </T>
      {user ? (
        <>
          <Card style={{ backgroundColor: C.blue, marginTop: 12 }}>
            <T size={21} bold color="white">
              {user.name}
            </T>
            <T color="white" style={{ marginTop: 4 }}>
              {user.email}
            </T>
            <T color="white" size={12} style={{ marginTop: 6 }}>
              {user.role}
            </T>
          </Card>
          <Card style={{ backgroundColor: C.green }}>
            <Row>
              <ProfileStat value={user.available} label="Disponibles" />
              <ProfileStat value={user.reserved} label="En reserva" />
              <ProfileStat value={user.totalEarned} label="Ganados" />
            </Row>
          </Card>
          <Card>
            <T bold>Regla del banco</T>
            <T color={C.muted} style={{ marginTop: 4 }}>
              Cada hora de servicio equivale a un crédito. Al solicitar una sesión, los créditos se reservan hasta que se complete.
            </T>
          </Card>
          <Btn outline color={C.blue} onPress={() => onNavigate('Publicar')}>
            Publicar un servicio
          </Btn>
          <Btn outline color={C.blue} onPress={() => onNavigate('Cursos')}>
            Explorar cursos
          </Btn>
          <Btn outline color="#d94b67" onPress={() => onNavigate('Favoritos')}>
            Mis cursos favoritos
          </Btn>
          {user.role === 'ADMIN' ? (
            <Btn color={C.blue} onPress={() => onNavigate('Admin')}>
              Panel administrativo
            </Btn>
          ) : null}
          <Btn outline color="#b42318" onPress={onLogout}>
            Cerrar sesión
          </Btn>
        </>
      ) : (
        <Card style={{ marginTop: 12 }}>
          <T bold size={17}>
            Inicia sesión para participar
          </T>
          <T color={C.muted} style={{ marginTop: 6, marginBottom: 8 }}>
            Crea ofertas, solicita intercambios y consulta tu monedero.
          </T>
          <Btn color={C.blue} onPress={onLogin}>
            Iniciar sesión o registrarme
          </Btn>
        </Card>
      )}
    </Page>
  );
}

function ProfileStat({ value, label }) {
  return (
    <T size={12} color="white" style={{ flex: 1, textAlign: 'center' }}>
      <T size={21} bold color="white">
        {value}
      </T>
      {'\n'}
      {label}
    </T>
  );
}
