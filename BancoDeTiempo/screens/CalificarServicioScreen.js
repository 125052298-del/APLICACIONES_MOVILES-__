import React from 'react';
import { Page, T, Card, Btn, Row, Heading, C, Input } from '../components/UI';

export default function CalificarServicioScreen({
  request,
  rating = 0,
  body = '',
  busy = false,
  loading = false,
  feedback,
  onBack,
  onChangeRating,
  onChangeBody,
  onSubmit,
}) {
  return (
    <Page>
      <Btn outline color={C.blue} onPress={onBack}>Volver</Btn>
      <Heading right="★">Calificar Servicio</Heading>
      {request ? (
        <Card>
          <T bold style={{ fontSize: 18 }}>{request.serviceTitle}</T>
          <T color={C.muted}>Tutor: {request.tutorName}</T>
        </Card>
      ) : null}
      {feedback ? (
        <Card>
          <T color={feedback.type === 'error' ? '#b42318' : C.green}>
            {feedback.text}
          </T>
        </Card>
      ) : null}
      {loading ? (
        <Card><T color={C.muted}>Cargando intercambio...</T></Card>
      ) : null}
      <Card>
        <T bold style={{ marginTop: 8, textAlign: 'center' }}>¿Qué tal fue tu experiencia?</T>
        <Row style={{ justifyContent: 'center', marginVertical: 12 }}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Btn
              key={star}
              outline={rating !== star}
              color={rating === star ? C.green : C.muted}
              onPress={() => onChangeRating(star)}
              disabled={loading || busy || !request}
              style={{ paddingHorizontal: 12, marginHorizontal: 2 }}
            >
              ★
            </Btn>
          ))}
        </Row>
        <T bold style={{ marginTop: 8 }}>Escribe una reseña para el tutor</T>
        <Input
          placeholder="Ej. Excelente explicación, muy paciente y puntual..."
          value={body}
          onChangeText={onChangeBody}
          multiline
          maxLength={1000}
          editable={!loading && !busy && Boolean(request)}
        />
        <Btn
          style={{ marginTop: 16, backgroundColor: C.green }}
          onPress={onSubmit}
          disabled={loading || busy || !request || rating < 1 || !body.trim()}
        >
          {busy ? 'Guardando...' : 'Enviar Calificación'}
        </Btn>
      </Card>
    </Page>
  );
}
