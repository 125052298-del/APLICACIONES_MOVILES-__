import React from 'react';
import { Page, T, Card, Btn, Row, Heading, C } from '../components/UI';

export default function NotificacionesScreen({
  notifications = [],
  loading = false,
  feedback,
  onOpen,
  onBack,
}) {
  return (
    <Page>
      <Btn outline color={C.blue} onPress={onBack}>Volver al perfil</Btn>
      <Heading right="Actividad">Notificaciones</Heading>
      {feedback ? <Card><T color="#b42318">{feedback}</T></Card> : null}
      {loading ? (
        <Card><T color={C.muted}>Cargando actividad...</T></Card>
      ) : notifications.length ? notifications.map((notification) => (
        <Card
          key={notification.id}
          style={{
            borderLeftWidth: 4,
            borderLeftColor: notification.status === 'Completada'
              ? C.green
              : notification.status === 'Pendiente'
                ? '#f3ad19'
                : C.blue,
          }}
        >
          <Row>
            <T bold style={{ flex: 1 }}>{notification.title}</T>
            <T color={C.muted} size={11}>{notification.status}</T>
          </Row>
          <T style={{ marginTop: 5 }}>
            {notification.counterpart} · {notification.serviceTitle} · {notification.hours} h
          </T>
          {notification.balanceMessage ? (
            <T
              bold
              color={notification.amount < 0 ? '#b42318' : C.green}
              style={{ marginTop: 5 }}
            >
              {notification.balanceMessage}
            </T>
          ) : null}
          <T color={C.muted} size={11} style={{ marginTop: 4 }}>
            {notification.type === 'course' ? 'Inscripción registrada' : 'Solicitud creada'}{' '}
            {new Date(notification.createdAt).toLocaleString()}
          </T>
          <Btn outline color={C.blue} onPress={() => onOpen(notification)}>
            {notification.type === 'course' ? 'Ver curso' : 'Ver intercambios'}
          </Btn>
        </Card>
      )) : !loading ? (
        <Card><T color={C.muted}>No tienes actividad de intercambios.</T></Card>
      ) : null}
    </Page>
  );
}
