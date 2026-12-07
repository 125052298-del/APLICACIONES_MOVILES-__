import React, { useState } from 'react';
import { Page, T, Card, Btn, Chips, Input, C } from '../components/UI';

const LEVELS = ['Principiante', 'Básico', 'Intermedio', 'Avanzado', 'Todos los niveles'];
const MODALITIES = ['En Línea', 'Presencial'];

export default function PublicarCursoScreen({
  user,
  categories = [],
  busy = false,
  message,
  onSubmit,
  onBack,
  onViewCatalog,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [syllabus, setSyllabus] = useState('');
  const [categoryId, setCategoryId] = useState(null);
  const [durationHours, setDurationHours] = useState('2');
  const [level, setLevel] = useState(LEVELS[0]);
  const [modality, setModality] = useState(MODALITIES[0]);
  const [imageUrl, setImageUrl] = useState('');

  const selectedCategory = Math.max(
    0,
    categories.findIndex((category) => category.id === categoryId),
  );

  async function submit() {
    const created = await onSubmit({
      title,
      description,
      syllabus,
      categoryId: categoryId ?? categories[0]?.id,
      durationHours: Number(durationHours),
      level,
      modality,
      imageUrl,
    });
    if (created) {
      setTitle('');
      setDescription('');
      setSyllabus('');
      setDurationHours('2');
      setImageUrl('');
    }
  }

  return (
    <Page>
      <Btn outline color={C.blue} onPress={onBack}>Volver al perfil</Btn>
      <T bold size={23}>Publicar un curso</T>
      <T color={C.muted} style={{ marginTop: 4, marginBottom: 14 }}>
        Comparte un curso con el mismo formato del catálogo de la comunidad.
      </T>
      <Card>
        <T bold>Título</T>
        <Input
          placeholder="Ej. Fotografía con el celular"
          value={title}
          onChangeText={setTitle}
          maxLength={100}
        />
        <T bold>Categoría</T>
        {categories.length ? (
          <Chips
            items={categories.map((category) => category.name)}
            selected={selectedCategory}
            onSelect={(index) => setCategoryId(categories[index].id)}
            color={C.blue}
          />
        ) : (
          <T color={C.muted} size={13} style={{ marginVertical: 8 }}>
            Cargando categorías...
          </T>
        )}
        <T bold>Descripción</T>
        <Input
          placeholder="¿Qué aprenderá la persona que tome el curso?"
          value={description}
          onChangeText={setDescription}
          multiline
          maxLength={1200}
        />
        <T bold>Temario por módulos</T>
        <Input
          placeholder={'Módulo 1: Conceptos básicos\nMódulo 2: Práctica guiada\nMódulo 3: Proyecto final'}
          value={syllabus}
          onChangeText={setSyllabus}
          multiline
          maxLength={2000}
        />
        <T bold>Instructor</T>
        <T color={C.muted} style={{ marginTop: 5, marginBottom: 10 }}>
          {user?.name}
        </T>
        <T bold>Duración (horas)</T>
        <Input
          value={durationHours}
          onChangeText={(value) => setDurationHours(value.replace(/[^0-9]/g, ''))}
          keyboardType="number-pad"
        />
        <T bold>Nivel</T>
        <Chips
          items={LEVELS}
          selected={LEVELS.indexOf(level)}
          onSelect={(index) => setLevel(LEVELS[index])}
          color={C.blue}
        />
        <T bold>Modalidad</T>
        <Chips
          items={MODALITIES}
          selected={MODALITIES.indexOf(modality)}
          onSelect={(index) => setModality(MODALITIES[index])}
          color={C.blue}
        />
        <T bold>Imagen HTTPS (opcional)</T>
        <Input
          placeholder="https://..."
          value={imageUrl}
          onChangeText={setImageUrl}
          autoCapitalize="none"
          keyboardType="url"
          maxLength={500}
        />
        {message ? (
          <T color={message.type === 'error' ? '#b42318' : C.green} size={13}>
            {message.text}
          </T>
        ) : null}
        <Btn
          onPress={submit}
          disabled={
            busy ||
            categories.length === 0 ||
            !title.trim() ||
            !description.trim() ||
            !syllabus.trim()
          }
        >
          {busy ? 'Publicando...' : 'Publicar curso'}
        </Btn>
        {message?.type === 'success' ? (
          <Btn outline color={C.blue} onPress={onViewCatalog}>
            Ver en el catálogo
          </Btn>
        ) : null}
      </Card>
    </Page>
  );
}
