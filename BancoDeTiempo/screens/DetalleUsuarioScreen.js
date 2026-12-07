import React from 'react';
import { Page, T, Card, Btn, Row, Heading, C } from '../components/UI';

export default function DetalleUsuarioScreen({
  service,
  user,
  availableCredits = 0,
  reviews = [],
  loading = false,
  busy = false,
  feedback,
  onBack,
  onRequest,
  onLogin,
}) {
  const isOwner = user && service && user.id === service.ownerId;
  const canRequest = user && !isOwner && availableCredits >= (service?.hours || 0);
  const isAvailable = service && service.spots > 0;

  return (
    <Page>
      <Btn outline color={C.blue} onPress={onBack}>Volver</Btn>
      <Heading right={service?.rating ? `★ ${service.rating}` : 'Servicio'}>
        Detalle del servicio
      </Heading>
      {feedback ? (
        <Card>
          <T color={feedback.type === 'error' ? '#b42318' : C.green}>{feedback.text}</T>
        </Card>
      ) : null}
      {loading ? (
        <Card><T color={C.muted}>Cargando servicio...</T></Card>
      ) : service ? (
        <>
          <T size={12} color={C.green} bold>{service.category}</T>
          <T size={23} bold style={{ marginTop: 4 }}>{service.title}</T>
          <T color={C.muted}>Ofrecido por {service.tutor}</T>
          <Row style={{ marginTop: 15 }}>
            {[
              [`${service.hours} h`, 'Duración'],
              [service.modality, 'Modalidad'],
              [`${service.spots}`, 'Lugares'],
            ].map(([value, label]) => (
              <Card
                key={label}
                style={{ flex: 1, padding: 8, alignItems: 'center', marginHorizontal: 2 }}
              >
                <T size={11} color={C.muted}>{label}</T>
                <T size={12} bold>{value}</T>
              </Card>
            ))}
          </Row>
          {service.location ? (
            <Card>
              <T bold>Ubicación o enlace</T>
              <T color={C.muted} style={{ marginTop: 4 }}>{service.location}</T>
            </Card>
          ) : null}
          {service.availabilityDays && service.availabilityHours ? (
            <Card>
              <T bold>Disponibilidad publicada</T>
              <T color={C.muted} style={{ marginTop: 4 }}>
                {service.availabilityDays.split(',').join(', ')} · {service.availabilityHours}
              </T>
            </Card>
          ) : null}
          <Card>
            <T bold>Descripción</T>
            <T color={C.muted} style={{ marginTop: 6 }}>{service.description}</T>
          </Card>
          <Card>
            <T bold>Temario o actividades</T>
            {service.syllabus ? (
              service.syllabus.split('\n').filter(Boolean).map((item, index) => (
                <T key={`${index}-${item}`} color={C.muted} style={{ marginTop: 8 }}>
                  {item}
                </T>
              ))
            ) : (
              <T color={C.muted} style={{ marginTop: 6 }}>
                El instructor todavía no ha agregado un temario.
              </T>
            )}
          </Card>
          <Heading right={`${service.reviewCount} ${service.reviewCount === 1 ? 'reseña' : 'reseñas'}`}>
            Opiniones
          </Heading>
          {reviews.length ? reviews.map((review, index) => (
            <Card key={`${review.createdAt}-${index}`}>
              <T bold>{review.reviewerName} · {review.rating}/5</T>
              <T color={C.muted} size={13} style={{ marginTop: 4 }}>{review.body}</T>
            </Card>
          )) : (
            <Card><T color={C.muted}>Este servicio aún no tiene reseñas.</T></Card>
          )}
          {user ? (
            <Card style={{ borderColor: C.green }}>
              <T bold>
                Saldo disponible: {availableCredits} {availableCredits === 1 ? 'crédito' : 'créditos'}
              </T>
              <T color={C.muted} style={{ marginTop: 4 }}>
                Solicitar el servicio reservará {service.hours} {service.hours === 1 ? 'crédito' : 'créditos'}.
              </T>
              <Btn
                onPress={onRequest}
                disabled={busy || isOwner || !canRequest || !isAvailable}
                style={{ marginTop: 10 }}
              >
                {isOwner
                  ? 'No puedes solicitar tu propio servicio'
                  : !isAvailable
                    ? 'Sin lugares disponibles'
                  : canRequest
                    ? 'Continuar con la solicitud'
                    : 'Créditos insuficientes'}
              </Btn>
            </Card>
          ) : (
            <Btn onPress={onLogin}>Inicia sesión para solicitar</Btn>
          )}
        </>
      ) : !feedback ? (
        <Card><T color={C.muted}>Este servicio no está disponible.</T></Card>
      ) : null}
    </Page>
  );
}
