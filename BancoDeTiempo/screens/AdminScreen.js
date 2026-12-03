import React, { useState } from 'react';
import { Page, T, Card, Btn, Chips, Input, Row, C } from '../components/UI';
import CourseCard from '../components/CourseCard';

const LEVELS = ['Principiante', 'Básico', 'Intermedio', 'Avanzado', 'Todos los niveles'];
const MODALITIES = ['En Línea', 'Presencial'];

export default function AdminScreen({
  categories = [],
  courses = [],
  busy,
  message,
  onBack,
  onAddCategory,
  onAddCourse,
}) {
  const [categoryName, setCategoryName] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [instructor, setInstructor] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [categoryId, setCategoryId] = useState(null);
  const [durationHours, setDurationHours] = useState('2');
  const [level, setLevel] = useState(LEVELS[0]);
  const [modality, setModality] = useState(MODALITIES[0]);

  const selectedCategory = Math.max(
    0,
    categories.findIndex((category) => category.id === categoryId),
  );

  async function submitCategory() {
    if (await onAddCategory(categoryName)) setCategoryName('');
  }

  async function submitCourse() {
    const created = await onAddCourse({
      title,
      description,
      instructor,
      imageUrl,
      categoryId: categoryId ?? categories[0]?.id,
      durationHours: Number(durationHours),
      level,
      modality,
    });
    if (created) {
      setTitle('');
      setDescription('');
      setInstructor('');
      setImageUrl('');
      setDurationHours('2');
    }
  }

  return (
    <Page>
      <Btn outline color={C.blue} onPress={onBack}>Volver al perfil</Btn>
      <T bold size={23}>Panel administrativo</T>
      <T color={C.muted} style={{ marginTop: 4, marginBottom: 12 }}>
        Administra las categorías y publica cursos en el catálogo local.
      </T>
      {message ? (
        <Card>
          <T color={message.type === 'error' ? '#b42318' : C.green}>{message.text}</T>
        </Card>
      ) : null}

      <Card>
        <T bold size={17}>Crear categoría</T>
        <Input
          placeholder="Nombre de la categoría"
          value={categoryName}
          onChangeText={setCategoryName}
          maxLength={40}
        />
        <Btn onPress={submitCategory} disabled={busy || !categoryName.trim()}>
          Agregar categoría
        </Btn>
      </Card>

      <Card>
        <T bold size={17}>Publicar curso</T>
        <T bold>Título</T>
        <Input
          placeholder="Ej. Introducción a fotografía"
          value={title}
          onChangeText={setTitle}
          maxLength={100}
        />
        <T bold>Categoría</T>
        <Chips
          items={categories.map((category) => category.name)}
          selected={selectedCategory}
          onSelect={(index) => setCategoryId(categories[index].id)}
          color={C.blue}
        />
        <T bold>Descripción</T>
        <Input
          placeholder="¿Qué aprenderá el estudiante?"
          value={description}
          onChangeText={setDescription}
          multiline
          maxLength={1200}
        />
        <T bold>Instructor</T>
        <Input
          placeholder="Nombre del instructor"
          value={instructor}
          onChangeText={setInstructor}
          maxLength={100}
        />
        <T bold>URL de imagen HTTPS (opcional)</T>
        <Input
          placeholder="https://..."
          value={imageUrl}
          onChangeText={setImageUrl}
          autoCapitalize="none"
          keyboardType="url"
        />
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
        <Btn
          onPress={submitCourse}
          disabled={
            busy ||
            !categories.length ||
            !title.trim() ||
            !description.trim() ||
            !instructor.trim()
          }
        >
          Publicar curso
        </Btn>
      </Card>

      <Row style={{ marginBottom: 8 }}>
        <T bold size={18}>Cursos publicados</T>
        <T color={C.muted} size={12}>{courses.length} en total</T>
      </Row>
      {courses.map((course) => <CourseCard key={course.id} course={course} />)}
    </Page>
  );
}
