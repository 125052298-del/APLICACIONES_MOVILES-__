import React, { useState } from 'react';
import { Image, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Btn, Card, C, getCommentAuthorColor, Input, Page, T } from '../components/UI';
import { USER_ROLE } from '../utils/roles';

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
  enrollBusy = false,
  reportBusy = false,
  onBack,
  onLogin,
  onEnroll,
  onOpenChat,
  onOpenNotifications,
  onToggleFavorite,
  onChangeComment,
  onSubmitComment,
  onRate,
  onReport,
}) {
  const [imageError, setImageError] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const hasEnoughCredits = user && course && user.available >= course.durationHours;

  async function submitReport() {
    if (await onReport(reportReason)) {
      setReportReason('');
      setReportOpen(false);
    }
  }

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
          {!user ? (
            <Card>
              <T bold size={17}>Inscripción al curso</T>
              <T color={C.muted} style={{ marginTop: 6 }}>
                Se cobrarán {course.durationHours} horas al inscribirte.
              </T>
              <Btn outline color={C.blue} onPress={onLogin} style={{ marginTop: 8 }}>
                Inicia sesión para unirte al curso
              </Btn>
            </Card>
          ) : user.role === USER_ROLE ? (
            <Card>
              <T bold size={17}>Inscripción al curso</T>
              {course.isEnrolled ? (
                <T color={C.green} style={{ marginTop: 8 }}>
                  Ya estás inscrito en este curso.
                </T>
              ) : course.createdBy === user.id ? (
                <T color={C.muted} style={{ marginTop: 8 }}>
                  No puedes inscribirte en tu propio curso.
                </T>
              ) : (
                <>
                  <T color={C.muted} style={{ marginTop: 6 }}>
                    Saldo disponible: {user.available} créditos. Al unirte se cobrarán {course.durationHours} horas.
                  </T>
                  {hasEnoughCredits ? (
                    <T color={C.green} size={13} style={{ marginTop: 5 }}>
                      Después de unirte tendrás {user.available - course.durationHours} créditos disponibles.
                    </T>
                  ) : (
                    <T color="#b42318" size={13} style={{ marginTop: 5 }}>
                      Te faltan {course.durationHours - user.available} créditos para unirte.
                    </T>
                  )}
                  <Btn
                    gradient
                    onPress={onEnroll}
                    disabled={enrollBusy || !hasEnoughCredits}
                    style={{ marginTop: 8 }}
                  >
                    {enrollBusy
                      ? 'Inscribiendo...'
                      : `Unirme al curso · ${course.durationHours} h`}
                  </Btn>
                </>
              )}
              {course.isEnrolled || (course.isInstructor && course.hasEnrolledStudents) ? (
                <>
                  <Btn
                    outline
                    color={C.blue}
                    onPress={onOpenChat}
                    style={{ marginTop: 10 }}
                  >
                    Abrir chat del curso
                  </Btn>
                  <Btn
                    outline
                    color={C.purple}
                    onPress={onOpenNotifications}
                  >
                    Ver notificaciones y horas
                  </Btn>
                </>
              ) : null}
            </Card>
          ) : null}
          <Card>
            <T bold size={17}>Temario</T>
            {course.syllabus ? (
              course.syllabus.split('\n').filter(Boolean).map((module, index) => (
                <T key={`${index}-${module}`} color={C.muted} style={{ marginTop: 8 }}>
                  {module}
                </T>
              ))
            ) : (
              <T color={C.muted} style={{ marginTop: 8 }}>
                El instructor todavía no ha agregado un temario.
              </T>
            )}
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
                ? `★ ${Number(course.averageRating).toFixed(1)} / 5 · ${course.ratingCount} ${
                    course.ratingCount === 1 ? 'calificación' : 'calificaciones'
                  }`
                : '☆☆☆☆☆ · Este curso todavía no tiene calificaciones.'}
            </T>
            {course.seedKey && course.ratingCount > 0 ? (
              <T size={12} color={C.muted} style={{ marginTop: 3 }}>
                Calificaciones de demostración
              </T>
            ) : null}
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
            <T bold size={17}>Reseñas y comentarios ({comments.length})</T>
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
                  <T size={13} bold color={getCommentAuthorColor(comment.authorId, comment.authorName)}>
                    {comment.isDemo
                      ? `${comment.authorName} · opinión de demostración`
                      : comment.authorName}
                  </T>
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
          {user?.role === USER_ROLE ? (
            <Btn
              outline
              color="#d94b67"
              onPress={() => onToggleFavorite(course)}
            >
              {course.isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
            </Btn>
          ) : !user ? (
            <Btn outline color={C.blue} onPress={onLogin}>
              Inicia sesión para guardar en favoritos
            </Btn>
          ) : null}
          {user?.role === USER_ROLE ? (
            <Card>
              <T bold size={16}>¿Hay un problema con este curso?</T>
              {reportOpen ? (
                <>
                  <Input
                    placeholder="Describe el motivo del reporte (mínimo 10 caracteres)"
                    value={reportReason}
                    onChangeText={setReportReason}
                    multiline
                    maxLength={1000}
                  />
                  <Btn
                    color="#b42318"
                    onPress={submitReport}
                    disabled={reportBusy || reportReason.trim().length < 10}
                  >
                    {reportBusy ? 'Enviando reporte...' : 'Enviar reporte'}
                  </Btn>
                  <Btn
                    outline
                    color={C.muted}
                    onPress={() => setReportOpen(false)}
                    disabled={reportBusy}
                  >
                    Cancelar
                  </Btn>
                </>
              ) : (
                <Btn outline color="#b42318" onPress={() => setReportOpen(true)}>
                  Reportar curso
                </Btn>
              )}
            </Card>
          ) : !user ? (
            <Btn outline color="#b42318" onPress={onLogin}>
              Inicia sesión para reportar este curso
            </Btn>
          ) : null}
        </>
      ) : null}
    </Page>
  );
}
