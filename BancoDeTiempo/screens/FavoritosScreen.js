import React from 'react';
import { Page, T, Card, Btn, C } from '../components/UI';
import CourseCard from '../components/CourseCard';

export default function FavoritosScreen({
  user,
  courses = [],
  feedback,
  onLogin,
  onBack,
  onBrowseCourses,
  onToggleFavorite,
  onViewDetails,
}) {
  return (
    <Page>
      <Btn outline color={C.blue} onPress={onBack}>Volver a cursos</Btn>
      <T bold size={23}>Mis cursos favoritos</T>
      <T color={C.muted} style={{ marginTop: 4, marginBottom: 12 }}>
        Aquí aparecen los cursos que guardaste para volver a ellos después.
      </T>
      {feedback ? (
        <Card>
          <T color={feedback.type === 'error' ? '#b42318' : C.green}>
            {feedback.text}
          </T>
        </Card>
      ) : null}
      {!user ? (
        <Card>
          <T color={C.muted}>Inicia sesión para guardar y consultar tus favoritos.</T>
          <Btn color={C.blue} onPress={onLogin}>Iniciar sesión</Btn>
        </Card>
      ) : courses.length ? (
        courses.map((course) => (
          <CourseCard
            key={course.id}
            course={course}
            onToggleFavorite={onToggleFavorite}
            onViewDetails={onViewDetails}
          />
        ))
      ) : (
        <Card>
          <T color={C.muted}>Todavía no guardaste cursos favoritos.</T>
          <Btn outline color={C.blue} onPress={onBrowseCourses}>Explorar cursos</Btn>
        </Card>
      )}
    </Page>
  );
}
