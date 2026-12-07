import React from 'react';
import { Page, T, Card, Btn, Row, Heading, C, Input } from '../components/UI';

export default function ChatScreen({
  request,
  messages = [],
  currentUserId,
  body = '',
  busy = false,
  loading = false,
  feedback,
  onBack,
  onChangeBody,
  onSend,
}) {
  return (
    <Page>
      <Btn outline color={C.blue} onPress={onBack}>Volver</Btn>
      <Heading right="Chat">
        {request?.context === 'course' ? 'Curso' : 'Intercambio'}
      </Heading>
      {request ? (
        <T color={C.muted} style={{ marginBottom: 12, textAlign: 'center' }}>
          {request.serviceTitle} · conversación con {request.counterpart}
        </T>
      ) : null}
      {feedback ? (
        <Card>
          <T color={feedback.type === 'error' ? '#b42318' : C.green}>
            {feedback.text}
          </T>
        </Card>
      ) : null}
      {loading ? (
        <Card><T color={C.muted}>Cargando conversación...</T></Card>
      ) : request && messages.length ? messages.map((message) => {
        const ownMessage = message.senderId === currentUserId;
        return (
          <Card
            key={message.id}
            style={{
              alignSelf: ownMessage ? 'flex-end' : 'flex-start',
              maxWidth: '90%',
              backgroundColor: ownMessage ? '#e3f2fd' : 'white',
            }}
          >
            <T bold color={ownMessage ? '#0d47a1' : C.blue}>
              {ownMessage ? 'Tú' : message.senderName}
            </T>
            <T style={{ marginTop: 4 }}>{message.body}</T>
            <T color={C.muted} size={10} style={{ textAlign: 'right', marginTop: 4 }}>
              {new Date(`${message.createdAt}Z`).toLocaleString()}
            </T>
          </Card>
        );
      }      ) : request && !loading ? (
        <Card>
          <T color={C.muted}>Aún no hay mensajes en este intercambio.</T>
        </Card>
      ) : null}
      <Row style={{ marginTop: 8 }}>
        <Input
          placeholder="Escribe un mensaje..."
          value={body}
          onChangeText={onChangeBody}
          style={{ flex: 1, marginRight: 8 }}
          maxLength={1000}
          editable={!loading && !busy && Boolean(request)}
        />
        <Btn
          style={{ width: 80 }}
          onPress={onSend}
          disabled={loading || busy || !request || !body.trim()}
        >
          {busy ? 'Enviando...' : 'Enviar'}
        </Btn>
      </Row>
    </Page>
  );
}
