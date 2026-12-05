import React, { useState } from 'react';
import { Image, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Btn, Card, C, Page, T } from '../components/UI';

export default function DetalleCursoScreen({
  course,
  user,
  loading,
  error,
  feedback,
  onBack,
  onLogin,
  onToggleFavorite,
}) {
  const [imageError, setImageError] = useState(false);

  return (
    <Page>
      <Btn outline color={C.blue} onPress={onBack}>Volver a cursos</Btn>
      {loading ? (
        <Card><T color={C.muted}>Cargando detalles del curso...</T></Card>
      ) : error ? (
        <Card>
          <T color="#b42318">{error}</T>
          <Btn outline color={C.blue} onPress={onBack}>Regresar al catálogo</Btn>
        </Card>
      ) : course ? (
        <>
          <Card>
            {course.imageUrl && !imageError ? (
              <Image
                source={{ uri: course.imageUrl }}
                accessibilityLabel={`Imagen de ${course.title}`}
                onError={() => setImageError(true)}
                resizeMode="cover"
                style={{
                  width: '100%',
                  height: 190,
                  borderRadius: 12,
                  backgroundColor: '#e8eef5',
                  marginBottom: 14,
                }}
              />
            ) : (
              <View
                style={{
                  height: 140,
                  borderRadius: 12,
                  backgroundColor: '#eaf0fb',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 14,
                }}
              >
                <Ionicons name="school-outline" size={44} color={C.blue} />
              </View>
            )}
            <T size={13} bold color={C.green}>{course.category}</T>
            <T bold size={24} style={{ marginTop: 5 }}>{course.title}</T>
            <T color={C.muted} style={{ marginTop: 14 }}>{course.description}</T>
          </Card>
          <Card>
            <T bold size={17}>Información del curso</T>
            <T style={{ marginTop: 10 }}>Instructor: {course.instructor}</T>
            <T style={{ marginTop: 8 }}>Duración: {course.durationHours} horas</T>
            <T style={{ marginTop: 8 }}>Nivel: {course.level}</T>
            <T style={{ marginTop: 8 }}>Modalidad: {course.modality}</T>
          </Card>
          {feedback ? (
            <Card>
              <T color={feedback.type === 'error' ? '#b42318' : C.green}>
                {feedback.text}
              </T>
            </Card>
          ) : null}
          {user ? (
            <Btn
              outline
              color="#d94b67"
              onPress={() => onToggleFavorite(course)}
            >
              {course.isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
            </Btn>
          ) : (
            <Btn outline color={C.blue} onPress={onLogin}>
              Inicia sesión para guardar en favoritos
            </Btn>
          )}
        </>
      ) : null}
    </Page>
  );
}
