import React, { useState } from 'react';
import { Page, T, Card, Btn, Row, Heading, C, Input, Chips } from '../components/UI';

const LEVELS = ['Principiante', 'Intermedio', 'Avanzado'];

export default function AgregarHabilidadScreen({
  skills = [],
  loading = false,
  busy = false,
  feedback,
  onSubmit,
  onDeleteSkill,
  onBack,
}) {
  const [name, setName] = useState('');
  const [level, setLevel] = useState(LEVELS[0]);
  const [confirmingId, setConfirmingId] = useState(null);

  async function submit() {
    if (await onSubmit(name, level)) setName('');
  }

  return (
    <Page>
      <Btn outline color={C.blue} onPress={onBack}>Volver al perfil</Btn>
      <Heading right="Perfil">Mis habilidades</Heading>
      {feedback ? (
        <Card><T color={feedback.type === 'error' ? '#b42318' : C.green}>{feedback.text}</T></Card>
      ) : null}
      <Card>
        <T bold>Agregar habilidad o asignatura</T>
        <Input
          placeholder="Ej. Cálculo multivariable, Photoshop..."
          value={name}
          onChangeText={setName}
          maxLength={80}
        />
        <T bold>Nivel de dominio</T>
        <Chips
          items={LEVELS}
          selected={LEVELS.indexOf(level)}
          onSelect={(index) => setLevel(LEVELS[index])}
        />
        <Btn onPress={submit} disabled={busy || !name.trim()}>
          {busy ? 'Guardando...' : 'Guardar habilidad'}
        </Btn>
        <T size={12} color={C.muted} style={{ marginTop: 4 }}>
          Se guarda en tu perfil local. No se almacenan ni verifican certificados.
        </T>
      </Card>
      <Heading right={`${skills.length}`}>Habilidades guardadas</Heading>
      {loading ? (
        <Card><T color={C.muted}>Cargando habilidades...</T></Card>
      ) : skills.length ? skills.map((skill) => (
        <Card key={skill.id}>
          <Row>
            <T bold style={{ flex: 1 }}>{skill.name}</T>
            <T color={C.blue}>{skill.level}</T>
          </Row>
          {confirmingId === skill.id ? (
            <Row style={{ marginTop: 6 }}>
              <Btn
                outline
                color={C.muted}
                style={{ flex: 1 }}
                onPress={() => setConfirmingId(null)}
              >
                Cancelar
              </Btn>
              <Btn
                color="#b42318"
                style={{ flex: 1, marginLeft: 8 }}
                onPress={async () => {
                  if (await onDeleteSkill(skill)) setConfirmingId(null);
                }}
                disabled={busy}
              >
                Confirmar eliminación
              </Btn>
            </Row>
          ) : (
            <Btn
              outline
              color="#b42318"
              onPress={() => setConfirmingId(skill.id)}
              disabled={busy}
            >
              Eliminar habilidad
            </Btn>
          )}
        </Card>
      )) : !loading ? (
        <Card><T color={C.muted}>Aún no has agregado habilidades.</T></Card>
      ) : null}
    </Page>
  );
}
