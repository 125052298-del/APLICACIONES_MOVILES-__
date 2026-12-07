import React from 'react';
import { Page, T, Card, Btn, Row, Heading, C, Input } from '../components/UI';

export default function SolicitudScreen({
  service,
  availableCredits = 0,
  proposedDate = '',
  proposedTime = '',
  message = '',
  loading = false,
  busy = false,
  feedback,
  onBack,
  onChangeDate,
  onChangeTime,
  onChangeMessage,
  onSubmit,
}) {
  const hasCredits = service && availableCredits >= service.hours;
  const canSubmit = service && hasCredits && !loading && !busy;

  return (
    <Page>
      <Btn outline color={C.blue} onPress={onBack}>Volver</Btn>
      <Heading right="Solicitud">Solicitar intercambio</Heading>
      {feedback ? (
        <Card>
          <T color={feedback.type === 'error' ? '#b42318' : C.green}>{feedback.text}</T>
        </Card>
      ) : null}
      {loading ? (
        <Card><T color={C.muted}>Cargando servicio...</T></Card>
      ) : service ? (
        <>
          <Card>
            <Row>
              <T bold style={{ flex: 1 }}>{service.title}</T>
              <T color={C.green}>{service.hours} créditos</T>
            </Row>
            <T color={C.muted} style={{ marginTop: 4 }}>
              {service.tutor} · {service.modality}
            </T>
          </Card>
          <T bold>Fecha propuesta</T>
          <Input
            value={proposedDate}
            onChangeText={onChangeDate}
            placeholder="AAAA-MM-DD"
            accessibilityLabel="Fecha propuesta, formato año-mes-día"
            maxLength={10}
          />
          <T bold>Hora propuesta</T>
          <Input
            value={proposedTime}
            onChangeText={onChangeTime}
            placeholder="HH:MM"
            accessibilityLabel="Hora propuesta, formato 24 horas"
            maxLength={5}
          />
          <T bold>Mensaje inicial</T>
          <Input
            value={message}
            onChangeText={onChangeMessage}
            placeholder="Preséntate y coordina la sesión."
            multiline
            maxLength={1000}
          />
          <Card style={{ borderColor: C.green }}>
            <T bold>Resumen de reserva</T>
            <Row style={{ marginTop: 8 }}>
              <T>Saldo disponible</T>
              <T bold>{availableCredits} créditos</T>
            </Row>
            <Row>
              <T>A reservar temporalmente</T>
              <T color="#e8a100">-{service.hours} créditos</T>
            </Row>
            <Row>
              <T bold>Saldo después de reservar</T>
              <T color={C.green} bold>{Math.max(0, availableCredits - service.hours)} créditos</T>
            </Row>
            {!hasCredits ? (
              <T color="#b42318" style={{ marginTop: 8 }}>
                No tienes créditos suficientes para solicitar este servicio.
              </T>
            ) : null}
          </Card>
          <Btn gradient onPress={onSubmit} disabled={!canSubmit}>
            {busy ? 'Enviando...' : 'Confirmar y enviar solicitud'}
          </Btn>
        </>
      ) : !feedback ? (
        <Card><T color={C.muted}>Este servicio no está disponible.</T></Card>
      ) : null}
    </Page>
  );
}
