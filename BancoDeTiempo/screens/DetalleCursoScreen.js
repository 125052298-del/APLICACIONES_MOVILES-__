import React, { useState } from 'react';
import { Image, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Btn, Card, C, Input, Page, T } from '../components/UI';

export default function DetalleCursoScreen({
  course,
  user,
  loading,
  error,
  feedback,
  comments = [],
  commentsLoading = false,
  commentText = '',
  commentBusy = false,
  ratingBusy = false,
  onBack,
  onLogin,
  onToggleFavorite,
  onChangeComment,
  onSubmitComment,
  onRate,
}) {
  const [imageError, setImageError] = useState(false);

  return (
    <Page>
      <Btn outline color={C.blue} onPress={onBack}>Volver</Btn>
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
            <T bold style={{ marginTop: 16 }}>Calificación del curso</T>
            <T color={C.muted} style={{ marginTop: 5 }}>
              {course.ratingCount
                ? `${Number(course.averageRating).toFixed(1)} / 5 · ${course.ratingCount} ${
                    course.ratingCount === 1 ? 'calificación' : 'calificaciones'
                  }`
                : 'Este curso todavía no tiene calificaciones.'}
            </T>
            {user ? (
              <>
                <T size={12} color={C.muted} style={{ marginTop: 10 }}>
                  {ratingBusy
                    ? 'Guardando tu calificación...'
                    : course.userRating
                      ? `Tu calificación: ${course.userRating} / 5`
                      : 'Selecciona de 1 a 5 estrellas'}
                </T>
                <View style={{ flexDirection: 'row', marginTop: 4 }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <TouchableOpacity
                      key={star}
                      accessibilityRole="button"
                      accessibilityLabel={`Calificar con ${star} estrellas`}
                      onPress={() => onRate(star)}
                      disabled={ratingBusy}
                      style={{ padding: 5 }}
                    >
                      <Ionicons
                        name={star <= Number(course.userRating || 0) ? 'star' : 'star-outline'}
                        size={28}
                        color={star <= Number(course.userRating || 0) ? '#e6a000' : C.muted}
                      />
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            ) : (
              <Btn outline color={C.blue} onPress={onLogin} style={{ marginTop: 10 }}>
                Inicia sesión para calificar
              </Btn>
            )}
          </Card>
          <Card>
            <T bold size={17}>Comentarios de la comunidad ({comments.length})</T>
            {commentsLoading ? (
              <T color={C.muted} style={{ marginTop: 10 }}>Cargando comentarios...</T>
            ) : comments.length ? (
              comments.map((comment) => (
                <View
                  key={comment.id}
                  style={{
                    borderTopWidth: 1,
                    borderTopColor: '#e7ebf1',
                    marginTop: 12,
                    paddingTop: 12,
                  }}
                >
                  <T size={13} bold color={C.blue}>{comment.authorName}</T>
                  <T size={14} style={{ marginTop: 5 }}>{comment.body}</T>
                </View>
              ))
            ) : (
              <T color={C.muted} style={{ marginTop: 10 }}>
                Todavía no hay comentarios. Sé la primera persona en compartir su opinión.
              </T>
            )}
            {user ? (
              <>
                <T bold size={14} style={{ marginTop: 16 }}>Agregar un comentario</T>
                <Input
                  placeholder="Comparte tu opinión sobre este curso"
                  value={commentText}
                  onChangeText={onChangeComment}
                  multiline
                  maxLength={1000}
                />
                <Btn
                  onPress={onSubmitComment}
                  disabled={commentBusy || !commentText.trim()}
                >
                  {commentBusy ? 'Publicando...' : 'Publicar comentario'}
                </Btn>
              </>
            ) : (
              <Btn outline color={C.blue} onPress={onLogin} style={{ marginTop: 12 }}>
                Inicia sesión para comentar
              </Btn>
            )}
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
