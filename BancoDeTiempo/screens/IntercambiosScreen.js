import React from 'react';
import { Page, T, Card, Btn, Row, C } from '../components/UI';

export default function IntercambiosScreen({
  requests = [],
  onNavigate,
  onChangeStatus,
  onOpenChat,
  onRateService,
  busy,
  message,
}) {
  return (
    <Page>
      <T bold size={23}>
        Mis intercambios
      </T>
      <T color={C.muted} style={{ marginTop: 4, marginBottom: 12 }}>
        Revisa tus solicitudes y el estado de cada sesión.
      </T>
      {message ? (
        <Card>
          <T color={message.type === 'error' ? '#b42318' : C.green}>{message.text}</T>
        </Card>
      ) : null}
      {!requests.length ? (
        <Card>
          <T color={C.muted}>
            Todavía no tienes intercambios. Explora el catálogo para encontrar algo que aprender.
          </T>
          <Btn outline color={C.blue} onPress={() => onNavigate('Catálogo')}>
            Explorar catálogo
          </Btn>
        </Card>
      ) : (
        requests.map((request) => (
          <Card
            key={request.id}
            style={{
              borderLeftWidth: 4,
              borderLeftColor:
                request.status === 'Completada'
                  ? C.green
                  : request.status === 'Rechazada'
                    ? '#b42318'
                    : '#e6a000',
            }}
          >
            <Row>
              <T bold size={16} style={{ flex: 1 }}>
                {request.serviceTitle}
              </T>
              <T bold color={C.blue}>
                {request.hours} h
              </T>
            </Row>
            <T color={C.muted} size={13} style={{ marginTop: 4 }}>
              {request.isReceiver ? 'Solicitante' : 'Tutor/a'}: {request.counterpart}
            </T>
            <T color={C.muted} size={13} style={{ marginTop: 4 }}>
              Estado: {request.status}
            </T>
            {request.proposedAt || request.sessionDate ? (
              <T color={C.muted} size={12}>
                Propuesta: {new Date(request.proposedAt || request.sessionDate).toLocaleString()}
              </T>
            ) : null}
            {request.status === 'Pendiente' && request.isReceiver ? (
              <Row style={{ marginTop: 8 }}>
                <Btn
                  style={{ flex: 1 }}
                  onPress={() => onChangeStatus(request.id, 'En Proceso')}
                  disabled={busy}
                >
                  Aceptar
                </Btn>
                <Btn
                  outline
                  color="#b42318"
                  style={{ flex: 1, marginLeft: 8 }}
                  onPress={() => onChangeStatus(request.id, 'Rechazada')}
                  disabled={busy}
                >
                  Rechazar
                </Btn>
              </Row>
            ) : null}
            {request.status === 'En Proceso' && request.isReceiver ? (
              <Btn
                onPress={() => onChangeStatus(request.id, 'Completada')}
                disabled={busy}
              >
                Confirmar sesión impartida
              </Btn>
            ) : null}
            {request.status !== 'Rechazada' ? (
              <Btn
                outline
                color={C.blue}
                onPress={() => onOpenChat(request)}
                disabled={busy}
              >
                Abrir chat
              </Btn>
            ) : null}
            {request.status === 'Completada' && !request.isReceiver ? (
              <Btn
                outline
                color={request.hasReview ? C.green : C.blue}
                onPress={() => onRateService(request)}
              >
                {request.hasReview ? 'Editar reseña' : 'Calificar servicio'}
              </Btn>
            ) : null}
          </Card>
        ))
      )}
    </Page>
  );
}
