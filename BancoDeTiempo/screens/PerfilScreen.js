import React from 'react';
import { Page, T, Card, Btn, Row, C } from '../components/UI';
import CourseCard from '../components/CourseCard';
import { USER_ROLE } from '../utils/roles';

export default function PerfilScreen({
  user,
  favoriteCourses = [],
  ownedCourses = [],
  courseFeedback,
  deletingCourse = false,
  onNavigate,
  onToggleFavorite,
  onDeleteOwnCourse,
  onViewCourseDetails,
  onLogin,
  onLogout,
}) {
  return (
    <Page>
      <T bold size={23}>
        Mi perfil
      </T>
      {user ? (
        <>
          <Card style={{ backgroundColor: C.blue, marginTop: 12 }}>
            <T size={21} bold color="white">
              {user.name}
            </T>
            <T color="white" style={{ marginTop: 4 }}>
              {user.email}
            </T>
            <T color="white" size={12} style={{ marginTop: 6 }}>
              {user.role}
            </T>
          </Card>
          <Card style={{ backgroundColor: C.green }}>
            <Row>
              <ProfileStat value={user.available} label="Disponibles" />
              <ProfileStat value={user.reserved} label="En reserva" />
              <ProfileStat value={user.totalEarned} label="Ganados" />
            </Row>
          </Card>
          <Card>
            <T bold>Regla del banco</T>
            <T color={C.muted} style={{ marginTop: 4 }}>
              Cada hora de servicio equivale a un crédito. Al solicitar una sesión, los créditos se reservan hasta que se complete.
            </T>
          </Card>
          {user.role === USER_ROLE ? (
            <Btn outline color={C.blue} onPress={() => onNavigate('Publicar')}>
              Publicar un servicio
            </Btn>
          ) : null}
          <Btn outline color={C.blue} onPress={() => onNavigate('Cursos')}>
            Explorar cursos
          </Btn>
          <Btn outline color="#d94b67" onPress={() => onNavigate('Favoritos')}>
            Mis cursos favoritos
          </Btn>
          {courseFeedback ? (
            <Card>
              <T color={courseFeedback.type === 'error' ? '#b42318' : C.green}>
                {courseFeedback.text}
              </T>
            </Card>
          ) : null}
          <Row style={{ marginTop: 10, marginBottom: 8 }}>
            <T bold size={18}>Mis favoritos</T>
            <T size={12} color={C.muted}>{favoriteCourses.length}</T>
          </Row>
          {favoriteCourses.length ? (
            favoriteCourses.map((course) => (
              <CourseCard
                key={`favorite-${course.id}`}
                course={course}
                onToggleFavorite={onToggleFavorite}
                onViewDetails={onViewCourseDetails}
              />
            ))
          ) : (
            <Card>
              <T color={C.muted}>Aún no tienes cursos favoritos.</T>
              <Btn outline color={C.blue} onPress={() => onNavigate('Cursos')}>
                Explorar cursos
              </Btn>
            </Card>
          )}
          <Row style={{ marginTop: 10, marginBottom: 8 }}>
            <T bold size={18}>Mis cursos publicados</T>
            <T size={12} color={C.muted}>{ownedCourses.length}</T>
          </Row>
          {ownedCourses.length ? (
            ownedCourses.map((course) => (
              <CourseCard
                key={`owned-${course.id}`}
                course={course}
                onToggleFavorite={onToggleFavorite}
                onViewDetails={onViewCourseDetails}
                onDeleteCourse={onDeleteOwnCourse}
                deleteBusy={deletingCourse}
              />
            ))
          ) : (
            <Card>
              <T color={C.muted}>Aún no has publicado cursos.</T>
            </Card>
          )}
          {user.role === 'ADMIN' ? (
            <Btn color={C.blue} onPress={() => onNavigate('Admin')}>
              Panel administrativo
            </Btn>
          ) : null}
          <Btn outline color="#b42318" onPress={onLogout}>
            Cerrar sesión
          </Btn>
        </>
      ) : (
        <Card style={{ marginTop: 12 }}>
          <T bold size={17}>
            Inicia sesión para participar
          </T>
          <T color={C.muted} style={{ marginTop: 6, marginBottom: 8 }}>
            Crea ofertas, solicita intercambios y consulta tu monedero.
          </T>
          <Btn color={C.blue} onPress={onLogin}>
            Iniciar sesión o registrarme
          </Btn>
        </Card>
      )}
    </Page>
  );
}

function ProfileStat({ value, label }) {
  return (
    <T size={12} color="white" style={{ flex: 1, textAlign: 'center' }}>
      <T size={21} bold color="white">
        {value}
      </T>
      {'\n'}
      {label}
    </T>
  );
}
