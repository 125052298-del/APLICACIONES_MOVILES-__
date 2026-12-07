import { useState } from 'react';
import { Alert, Image, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Page, T, Card, GradientCard, Btn, Chips, Input, Row, C } from '../components/UI';

const LEVELS = ['Principiante', 'Básico', 'Intermedio', 'Avanzado', 'Todos los niveles'];
const MODALITIES = ['En Línea', 'Presencial'];

export default function AdminScreen({
  categories = [],
  loadingContent = false,
  busy,
  message,
  onBack,
  onNavigate,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onAddCourse,
}) {
  const [categoryName, setCategoryName] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [editingCategoryName, setEditingCategoryName] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [syllabus, setSyllabus] = useState('');
  const [instructor, setInstructor] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [selectedImageUri, setSelectedImageUri] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [categoryId, setCategoryId] = useState(null);
  const [durationHours, setDurationHours] = useState('2');
  const [level, setLevel] = useState(LEVELS[0]);
  const [modality, setModality] = useState(MODALITIES[0]);
  const selectedCategory = Math.max(
    0,
    categories.findIndex((category) => category.id === categoryId),
  );
  const courseImageUri = selectedImageUri || imageUrl;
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
      syllabus,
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
      setSyllabus('');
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
      <GradientCard colors={['#222d73', '#554fc2']}>
        <T bold size={23} color="white">Panel administrativo</T>
        <T color="#eeefff" style={{ marginTop: 4 }}>
          Administra las cuentas y categorías, y publica cursos para la comunidad.
        </T>
      </GradientCard>
      <Btn outline color={C.blue} onPress={onBack}>Mi perfil</Btn>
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
        <T bold size={17}>Categorías existentes</T>
        {categories.map((category) => (
          <View
            key={category.id}
            style={{ borderTopWidth: 1, borderTopColor: C.border, paddingTop: 10, marginTop: 10 }}
          >
            {editingCategoryId === category.id ? (
              <>
                <Input
                  value={editingCategoryName}
                  onChangeText={setEditingCategoryName}
                  maxLength={40}
                  accessibilityLabel={`Nombre de la categoría ${category.name}`}
                />
                <Row>
                  <Btn
                    color={C.blue}
                    style={{ flex: 1 }}
                    disabled={busy || !editingCategoryName.trim()}
                    onPress={async () => {
                      if (await onUpdateCategory(category.id, editingCategoryName)) {
                        setEditingCategoryId(null);
                        setEditingCategoryName('');
                      }
                    }}
                  >
                    Guardar
                  </Btn>
                  <Btn
                    outline
                    color={C.blue}
                    style={{ flex: 1, marginLeft: 8 }}
                    onPress={() => setEditingCategoryId(null)}
                  >
                    Cancelar
                  </Btn>
                </Row>
              </>
            ) : (
              <Row>
                <T bold style={{ flex: 1 }}>{category.name}</T>
                <Btn
                  outline
                  color={C.blue}
                  style={{ marginVertical: 0 }}
                  disabled={busy}
                  onPress={() => {
                    setEditingCategoryId(category.id);
                    setEditingCategoryName(category.name);
                  }}
                >
                  Editar
                </Btn>
                <Btn
                  outline
                  color="#b42318"
                  style={{ marginLeft: 8, marginVertical: 0 }}
                  disabled={busy}
                  onPress={() => Alert.alert(
                    'Eliminar categoría',
                    `¿Quieres eliminar “${category.name}”? No se puede eliminar si tiene cursos o servicios asociados.`,
                    [
                      { text: 'Cancelar', style: 'cancel' },
                      {
                        text: 'Eliminar',
                        style: 'destructive',
                        onPress: () => onDeleteCategory(category.id),
                      },
                    ],
                  )}
                >
                  Eliminar
                </Btn>
              </Row>
            )}
          </View>
        ))}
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
        <T bold>Temario por módulos</T>
        <Input
          placeholder={'Módulo 1: Conceptos básicos\nMódulo 2: Práctica guiada\nMódulo 3: Proyecto final'}
          value={syllabus}
          onChangeText={setSyllabus}
          multiline
          maxLength={2000}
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
            !syllabus.trim() ||
            !instructor.trim()
          }
        >
          Publicar curso
        </Btn>
      </Card>

    </Page>
  );
}
