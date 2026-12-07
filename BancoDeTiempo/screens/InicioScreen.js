import React from 'react';
import { Page, T, Card, GradientCard, Btn, Row, Service, C } from '../components/UI';
import CourseCard from '../components/CourseCard';

function timestamp(createdAt) {
  const value = typeof createdAt === 'string' ? createdAt : '';
  const parsed = Date.parse(`${value.replace(' ', 'T')}Z`);
  return Number.isFinite(parsed) ? parsed : 0;
}

export default function InicioScreen({
  user,
  services = [],
  courses = [],
  onNavigate,
  onToggleFavorite,
  onViewDetails,
  onRequest,
  requesting = false,
  feedback,
}) {
  const featuredCourses = courses
    .filter((course) => course.seedKey)
    .slice(0, 5);
  const recentItems = [
    ...courses
      .filter((course) => !course.seedKey)
      .map((item) => ({ type: 'course', item })),
    ...services.map((item) => ({ type: 'service', item })),
  ]
    .sort((first, second) => {
      return timestamp(second.item.createdAt) - timestamp(first.item.createdAt) ||
        second.item.id - first.item.id;
    })
    .slice(0, 6);

  return (
    <Page>
      <T color={C.muted} size={13}>
        Banco de Tiempo · Comunidad
      </T>
      <T size={25} bold style={{ marginTop: 4 }}>
        Hola{user ? `, ${user.name.split(' ')[0]}` : ''}
      </T>
      <GradientCard
        colors={['#087f75', '#12bd91']}
        style={{ marginTop: 14 }}
      >
        <T color="white" size={12}>
          TUS CRÉDITOS DISPONIBLES
        </T>
        <Row style={{ marginTop: 4 }}>
          <T size={30} color="white" bold>
            {user ? user.available : '—'} h
          </T>
          <T size={12} color="white">
            {user ? `${user.reserved} h en reserva` : 'Inicia sesión para ver tu saldo'}
          </T>
        </Row>
        {user ? (
          <Btn outline color="white" onPress={() => onNavigate('Publicar')}>
            Publicar un servicio
          </Btn>
        ) : (
          <Btn outline color="white" onPress={() => onNavigate('Perfil')}>
            Inicia sesión para participar
          </Btn>
        )}
      </GradientCard>
      {feedback ? (
        <Card>
          <T color={feedback.type === 'error' ? '#b42318' : C.green}>{feedback.text}</T>
        </Card>
      ) : null}
      <Card>
        <Row>
          <T bold size={18}>¿Qué hay de nuevo hoy?</T>
          <T size={12} color={C.muted}>{recentItems.length} novedades</T>
        </Row>
        <T color={C.muted} size={13} style={{ marginTop: 4 }}>
          Cursos y servicios publicados recientemente por la comunidad.
        </T>
        <Row>
          <Btn
            outline
            color={C.blue}
            style={{ flex: 1 }}
            onPress={() => onNavigate('Categorías')}
          >
            Categorías
          </Btn>
          <Btn
            outline
            color="#d94b67"
            style={{ flex: 1, marginLeft: 8 }}
            onPress={() => onNavigate('Favoritos')}
          >
            Favoritos
          </Btn>
        </Row>
      </Card>
      {featuredCourses.length ? (
        <>
          <Row style={{ marginVertical: 8 }}>
            <T bold size={18}>Cursos para explorar</T>
            <T size={12} color={C.muted}>{featuredCourses.length} cursos</T>
          </Row>
          {featuredCourses.map((course) => (
            <CourseCard
              key={`featured-course-${course.id}`}
              course={course}
              onToggleFavorite={onToggleFavorite}
              onViewDetails={onViewDetails}
            />
          ))}
        </>
      ) : null}
      <Row style={{ marginVertical: 8 }}>
        <T bold size={18}>Novedades de la comunidad</T>
        <Btn
          outline
          color={C.blue}
          style={{ marginVertical: 0 }}
          onPress={() => onNavigate('Catálogo')}
        >
          Ver catálogo
        </Btn>
      </Row>
      {recentItems.length ? (
        recentItems.map(({ type, item }) => type === 'course' ? (
          <CourseCard
            key={`course-${item.id}`}
            course={item}
            onToggleFavorite={onToggleFavorite}
            onViewDetails={onViewDetails}
          />
        ) : (
          <Service
            key={`service-${item.id}`}
            item={item}
            actionLabel="Ver detalles"
            disabled={requesting}
            onPress={() => onRequest(item)}
          />
        ))
      ) : (
        <Card>
          <T color={C.muted}>
            Aún no hay novedades de la comunidad. Vuelve más tarde para ver cursos y servicios nuevos.
          </T>
        </Card>
      )}
    </Page>
  );
}
