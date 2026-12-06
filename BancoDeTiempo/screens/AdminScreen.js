import React, { useState } from 'react';
import { Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Page, T, Card, Btn, Chips, Input, Row, Search, C } from '../components/UI';
import CourseCard from '../components/CourseCard';

const LEVELS = ['Principiante', 'Básico', 'Intermedio', 'Avanzado', 'Todos los niveles'];
const MODALITIES = ['En Línea', 'Presencial'];

export default function AdminScreen({
  categories = [],
  courses = [],
  loadingContent = false,
  currentUserId,
  busy,
  message,
  onBack,
  onNavigate,
  onAddCategory,
  onAddCourse,
  onDeleteCourse,
  onViewCourseDetails,
}) {
  const [categoryName, setCategoryName] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [instructor, setInstructor] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [selectedImageUri, setSelectedImageUri] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [categoryId, setCategoryId] = useState(null);
  const [durationHours, setDurationHours] = useState('2');
  const [level, setLevel] = useState(LEVELS[0]);
  const [modality, setModality] = useState(MODALITIES[0]);
  const [courseQuery, setCourseQuery] = useState('');
  const [courseScope, setCourseScope] = useState('Todos');

  const selectedCategory = Math.max(
    0,
    categories.findIndex((category) => category.id === categoryId),
  );
  const courseImageUri = selectedImageUri || imageUrl;
  const ownCourses = courses.filter((course) => course.createdBy === currentUserId);
  const otherCourses = courses.filter((course) => course.createdBy !== currentUserId);
  const courseScopes = [
    { name: `Todos (${courses.length})`, value: 'Todos' },
    { name: `Míos (${ownCourses.length})`, value: 'Míos' },
    { name: `Otros (${otherCourses.length})`, value: 'Otros' },
  ];
  const selectedCourseScope = Math.max(
    0,
    courseScopes.findIndex((scope) => scope.value === courseScope),
  );
  const visibleCourses = courses.filter((course) => {
    const matchesScope =
      courseScope === 'Todos' ||
      (courseScope === 'Míos' && course.createdBy === currentUserId) ||
      (courseScope === 'Otros' && course.createdBy !== currentUserId);
    const matchesText =
      `${course.title} ${course.description} ${course.instructor} ${course.category} ${course.createdByName || ''}`
        .toLowerCase()
        .includes(courseQuery.trim().toLowerCase());
    return matchesScope && matchesText;
  });
  async function submitCategory() {
    if (await onAddCategory(categoryName)) setCategoryName('');
  }

  async function selectCourseImage() {
    setPhotoError('');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });
      if (!result.canceled) {
        setSelectedImageUri(result.assets[0].uri);
        setImageUrl('');
      }
    } catch (error) {
      setPhotoError(`No se pudo seleccionar la foto: ${error.message}`);
    }
  }

  async function submitCourse() {
    const created = await onAddCourse({
      title,
      description,
      instructor,
      imageUrl: courseImageUri,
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
      setSelectedImageUri('');
      setPhotoError('');
      setDurationHours('2');
    }
  }

  return (
    <Page>
      <Btn outline color={C.blue} onPress={onBack}>Volver al perfil</Btn>
      <T bold size={23}>Panel administrativo</T>
      <T color={C.muted} style={{ marginTop: 4, marginBottom: 12 }}>
        Administra las cuentas, categorías y cursos de la comunidad.
      </T>
      <Row>
        <Btn outline color={C.blue} style={{ flex: 1 }} onPress={() => onNavigate('Cursos')}>
          Ver catálogo
        </Btn>
        <Btn outline color={C.blue} style={{ flex: 1, marginLeft: 8 }} onPress={onBack}>
          Mi perfil
        </Btn>
      </Row>
      <Btn outline color={C.blue} onPress={() => onNavigate('Usuarios')}>
        Gestionar usuarios
      </Btn>
      <Row>
        <Btn outline color={C.purple} style={{ flex: 1 }} onPress={() => onNavigate('Métricas')}>
          Métricas
        </Btn>
        <Btn outline color={C.purple} style={{ flex: 1, marginLeft: 8 }} onPress={() => onNavigate('Reportes')}>
          Reportes
        </Btn>
      </Row>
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
        {loadingContent ? (
          <T color={C.muted}>Cargando categorías...</T>
        ) : categories.length ? (
          <Chips
            items={categories.map((category) => category.name)}
            selected={selectedCategory}
            onSelect={(index) => setCategoryId(categories[index].id)}
            color={C.blue}
          />
        ) : (
          <T color={C.muted}>No hay categorías disponibles.</T>
        )}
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
        <T bold>Foto representativa (opcional)</T>
        <Btn outline color={C.blue} onPress={selectCourseImage} disabled={busy}>
          {courseImageUri ? 'Cambiar foto' : 'Elegir foto'}
        </Btn>
        {courseImageUri ? (
          <>
            <Image
              source={{ uri: courseImageUri }}
              accessibilityLabel={`Vista previa de la imagen de ${title || 'el curso'}`}
              resizeMode="cover"
              style={{
                width: '100%',
                height: 160,
                borderRadius: 12,
                backgroundColor: '#e8eef5',
                marginTop: 10,
              }}
            />
            <Btn
              outline
              color="#b42318"
              onPress={() => {
                setSelectedImageUri('');
                setImageUrl('');
              }}
              disabled={busy}
            >
              Quitar foto
            </Btn>
          </>
        ) : null}
        {photoError ? <T color="#b42318">{photoError}</T> : null}
        <T bold>O pega una URL HTTPS (opcional)</T>
        <Input
          placeholder="https://..."
          value={imageUrl}
          onChangeText={(value) => {
            setSelectedImageUri('');
            setImageUrl(value);
          }}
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
        <T bold size={18}>Cursos del catálogo</T>
        <T color={C.muted} size={12}>{visibleCourses.length} visibles</T>
      </Row>
      <Search
        placeholder="Buscar título, categoría o instructor"
        value={courseQuery}
        onChangeText={setCourseQuery}
      />
      <Chips
        items={courseScopes.map((scope) => scope.name)}
        selected={selectedCourseScope}
        color={C.blue}
        onSelect={(index) => setCourseScope(courseScopes[index].value)}
      />
      {loadingContent ? (
        <Card><T color={C.muted}>Cargando catálogo...</T></Card>
      ) : visibleCourses.length ? (
        visibleCourses.map((course) => {
          const isOwned = course.createdBy === currentUserId;
          return (
            <React.Fragment key={course.id}>
              <T size={12} color={C.muted} style={{ marginBottom: 4 }}>
                {isOwned
                  ? 'Publicado por ti'
                  : course.createdByName
                    ? `Publicado por ${course.createdByName}`
                    : 'Curso precargado de la comunidad'}
              </T>
              <CourseCard
                course={course}
                onViewDetails={onViewCourseDetails}
                onDeleteCourse={isOwned ? onDeleteCourse : undefined}
                deleteBusy={busy}
              />
            </React.Fragment>
          );
        })
      ) : (
        <Card>
          <T color={C.muted}>No hay cursos que coincidan con el filtro o la búsqueda.</T>
        </Card>
      )}

    </Page>
  );
}
