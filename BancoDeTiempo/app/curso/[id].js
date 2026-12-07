import React, { useCallback, useState } from 'react';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import DetalleCursoScreen from '../../screens/DetalleCursoScreen';
import { useAuth } from '../../contexts/AuthContext';
import { goBackOrReplace } from '../../utils/navigation';
import {
  addCourseComment,
  enrollInCourse,
  getCourseById,
  getCourseComments,
  rateCourse,
  reportContent,
  toggleCourseFavorite,
} from '../../services/database';
import { USER_ROLE } from '../../utils/roles';

function parseCourseId(value) {
  const parsed = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export default function DetalleCursoRoute() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user, refreshUser } = useAuth();
  const courseId = parseCourseId(id);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentBusy, setCommentBusy] = useState(false);
  const [ratingBusy, setRatingBusy] = useState(false);
  const [enrollBusy, setEnrollBusy] = useState(false);
  const [reportBusy, setReportBusy] = useState(false);

  const loadCourse = useCallback(async () => {
    setLoading(true);
    setError(null);
    if (!courseId) {
      setCourse(null);
      setError('El identificador del curso no es válido.');
      setLoading(false);
      return;
    }

    try {
      const availableCourse = await getCourseById(db, courseId, user?.id ?? null);
      setCourse(availableCourse);
      if (!availableCourse) setError('No encontramos este curso en el catálogo.');
    } catch (loadError) {
      setError(`No se pudieron cargar los detalles: ${loadError.message}`);
    } finally {
      setLoading(false);
    }
  }, [db, courseId, user]);

  const loadComments = useCallback(async () => {
    if (!courseId) {
      setComments([]);
      setCommentsLoading(false);
      return false;
    }
    setCommentsLoading(true);
    try {
      setComments(await getCourseComments(db, courseId));
      return true;
    } catch (loadError) {
      setFeedback({
        type: 'error',
        text: `No se pudieron cargar los comentarios: ${loadError.message}`,
      });
      return false;
    } finally {
      setCommentsLoading(false);
    }
  }, [db, courseId]);

  useFocusEffect(
    useCallback(() => {
      loadCourse();
      loadComments();
    }, [loadCourse, loadComments]),
  );

  async function toggleFavorite() {
    if (!user || !course) {
      router.push('/login');
      return;
    }
    try {
      const isFavorite = await toggleCourseFavorite(db, user.id, course.id);
      await loadCourse();
      setFeedback({
        type: 'success',
        text: isFavorite ? 'Curso guardado en favoritos.' : 'Curso quitado de favoritos.',
      });
    } catch (toggleError) {
      setFeedback({ type: 'error', text: toggleError.message });
    }
  }

  async function enroll() {
    if (!user || user.role !== USER_ROLE || !courseId) {
      router.push('/login');
      return;
    }
    setEnrollBusy(true);
    setFeedback(null);
    try {
      const enrollment = await enrollInCourse(db, user.id, courseId);
      await loadCourse();
      setFeedback({
        type: 'success',
        text: `Inscripción confirmada. Se cobraron ${enrollment.hours} horas.`,
      });
      try {
        await refreshUser();
      } catch (refreshError) {
        setFeedback({
          type: 'error',
          text: `Tu inscripción y el cobro quedaron registrados, pero no se pudo actualizar tu sesión: ${refreshError.message}`,
        });
      }
    } catch (enrollError) {
      setFeedback({ type: 'error', text: enrollError.message });
    } finally {
      setEnrollBusy(false);
    }
  }

  async function submitComment() {
    if (!user || !courseId) {
      router.push('/login');
      return;
    }
    setCommentBusy(true);
    setFeedback(null);
    try {
      await addCourseComment(db, user.id, courseId, commentText);
      setCommentText('');
      if (await loadComments()) {
        setFeedback({ type: 'success', text: 'Tu comentario se publicó correctamente.' });
      }
    } catch (commentError) {
      setFeedback({ type: 'error', text: commentError.message });
    } finally {
      setCommentBusy(false);
    }
  }

  async function submitRating(rating) {
    if (!user || !courseId) {
      router.push('/login');
      return;
    }
    setRatingBusy(true);
    setFeedback(null);
    try {
      await rateCourse(db, user.id, courseId, rating);
      await loadCourse();
      setFeedback({ type: 'success', text: 'Tu calificación se guardó correctamente.' });
    } catch (ratingError) {
      setFeedback({ type: 'error', text: ratingError.message });
    } finally {
      setRatingBusy(false);
    }
  }

  async function submitReport(reason) {
    if (!user || !courseId) {
      router.push('/login');
      return false;
    }
    setReportBusy(true);
    setFeedback(null);
    try {
      await reportContent(db, user.id, 'Curso', courseId, reason);
      setFeedback({ type: 'success', text: 'Tu reporte fue enviado para revisión.' });
      return true;
    } catch (reportError) {
      setFeedback({ type: 'error', text: reportError.message });
      return false;
    } finally {
      setReportBusy(false);
    }
  }

  return (
    <DetalleCursoScreen
      course={course}
      user={user}
      loading={loading}
      error={error}
      feedback={feedback}
      comments={comments}
      commentsLoading={commentsLoading}
      commentText={commentText}
      commentBusy={commentBusy}
      ratingBusy={ratingBusy}
      enrollBusy={enrollBusy}
      reportBusy={reportBusy}
      onBack={() => goBackOrReplace(router, '/cursos')}
      onLogin={() => router.push('/login')}
      onEnroll={enroll}
      onOpenChat={() => router.push(`/chat/curso/${courseId}`)}
      onOpenNotifications={() => router.push('/notificaciones')}
      onToggleFavorite={toggleFavorite}
      onChangeComment={setCommentText}
      onSubmitComment={submitComment}
      onRate={submitRating}
      onReport={submitReport}
    />
  );
}
