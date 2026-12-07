import React, { useState } from 'react';
import { Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Page, T, Card, Btn, Chips, Input, C } from '../components/UI';

export default function PublicarScreen({
  categories = [],
  onSubmit,
  onConfigureAvailability,
  createdServiceId,
  busy,
  message,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [syllabus, setSyllabus] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [hours, setHours] = useState('1');
  const [modality, setModality] = useState('En Línea');
  const [location, setLocation] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [photoError, setPhotoError] = useState('');

  const selectedCategory = Math.max(
    0,
    categories.findIndex((category) => String(category.id) === categoryId),
  );

  function submit() {
    if (!categoryId && categories.length) setCategoryId(String(categories[0].id));
    onSubmit({
      title,
      description,
      syllabus,
      categoryId: Number(categoryId || categories[0]?.id),
      hours: Number(hours),
      modality,
      location,
      imageUrl,
    });
  }

  async function selectImage() {
    setPhotoError('');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });
      if (!result.canceled) {
        const selectedUri = result.assets?.[0]?.uri;
        if (!selectedUri) {
          setPhotoError('No se pudo obtener la imagen seleccionada. Inténtalo de nuevo.');
          return;
        }
        setImageUrl(selectedUri);
      }
    } catch (error) {
      setPhotoError(`No se pudo seleccionar la imagen: ${error.message}`);
    }
  }

  return (
    <Page>
      <T bold size={23}>
        Comparte tu talento
      </T>
      <T color={C.muted} style={{ marginTop: 4, marginBottom: 14 }}>
        Publica una actividad para que otras personas puedan aprender contigo.
      </T>
      <Card>
        <T bold>Título del servicio</T>
        <Input
          placeholder="Ej. Conversación en inglés"
          value={title}
          onChangeText={setTitle}
          maxLength={100}
        />
        <T bold>Categoría</T>
        {categories.length ? (
          <Chips
            items={categories.map((category) => category.name)}
            selected={selectedCategory}
            onSelect={(index) => setCategoryId(String(categories[index].id))}
          />
        ) : (
          <T color={C.muted} size={13} style={{ marginVertical: 8 }}>
            No hay categorías disponibles en la base local. Reinicia la aplicación e inténtalo de nuevo.
          </T>
        )}
        <T bold>Descripción</T>
        <Input
          placeholder="Cuéntales qué aprenderán y qué necesitan traer."
          value={description}
          onChangeText={setDescription}
          multiline
          maxLength={2000}
        />
        <T bold>Imagen del servicio (opcional)</T>
        <Btn outline color={C.blue} onPress={selectImage} disabled={busy}>
          {imageUrl ? 'Cambiar imagen' : 'Elegir imagen'}
        </Btn>
        {imageUrl ? (
          <>
            <Image
              source={{ uri: imageUrl }}
              accessibilityLabel={`Vista previa de la imagen de ${title || 'el servicio'}`}
              resizeMode="cover"
              onError={() => setPhotoError('No se pudo mostrar la imagen seleccionada.')}
              style={{
                width: '100%',
                height: 160,
                borderRadius: 12,
                backgroundColor: '#e8eef5',
                marginBottom: 10,
              }}
            />
            <Btn
              outline
              color="#b42318"
              onPress={() => {
                setImageUrl('');
                setPhotoError('');
              }}
              disabled={busy}
            >
              Quitar imagen
            </Btn>
          </>
        ) : null}
        {photoError ? <T color="#b42318" size={13}>{photoError}</T> : null}
        <T bold>Temario o actividades de la sesión</T>
        <Input
          placeholder={'Actividad 1: Preparación\nActividad 2: Práctica guiada\nActividad 3: Cierre'}
          value={syllabus}
          onChangeText={setSyllabus}
          multiline
          maxLength={2000}
        />
        <T bold>Duración (horas y créditos)</T>
        <Input
          placeholder="1"
          value={hours}
          onChangeText={(value) => setHours(value.replace(/[^0-9]/g, ''))}
          keyboardType="number-pad"
        />
        <T bold>Modalidad</T>
        <Chips
          items={['En Línea', 'Presencial']}
          selected={modality === 'En Línea' ? 0 : 1}
          onSelect={(index) => setModality(index === 0 ? 'En Línea' : 'Presencial')}
        />
        <T bold>Enlace o ubicación (opcional)</T>
        <Input
          placeholder="Ej. Biblioteca central o enlace de videollamada"
          value={location}
          onChangeText={setLocation}
          maxLength={150}
        />
        {message ? (
          <T color={message.type === 'error' ? '#b42318' : C.green} size={13}>
            {message.text}
          </T>
        ) : null}
        <Btn
          onPress={submit}
          disabled={busy || categories.length === 0 || !title.trim() || !description.trim() || !syllabus.trim()}
        >
          {busy ? 'Publicando...' : 'Publicar servicio'}
        </Btn>
        {createdServiceId ? (
          <Btn
            outline
            color={C.blue}
            onPress={() => onConfigureAvailability(createdServiceId)}
          >
            Configurar horario y disponibilidad
          </Btn>
        ) : null}
      </Card>
    </Page>
  );
}
