import React from 'react';
import { Page, T, Card, GradientCard, Btn, Row, Service, C } from '../components/UI';
import CourseCard from '../components/CourseCard';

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
          <T bold size={18}>Cursos para aprender</T>
          <T size={12} color={C.muted}>{courses.length} disponibles</T>
        </Row>
        <T color={C.muted} size={13} style={{ marginTop: 4 }}>
          Encuentra cursos de la comunidad y guarda tus favoritos.
        </T>
        <Btn color={C.blue} onPress={() => onNavigate('Cursos')}>
          Explorar cursos
        </Btn>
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
      {courses.map((course) => (
        <CourseCard
          key={course.id}
          course={course}
          onToggleFavorite={onToggleFavorite}
          onViewDetails={onViewDetails}
        />
      ))}
      <Row style={{ marginVertical: 8 }}>
        <T bold size={18}>
          Servicios disponibles
        </T>
        <Btn outline color={C.blue} style={{ marginVertical: 0 }} onPress={() => onNavigate('Catálogo')}>
          Ver catálogo
        </Btn>
      </Row>
      {services.length ? (
        services.slice(0, 3).map((service) => (
          <Service
            key={service.id}
            item={service}
            actionLabel="Ver detalles"
            disabled={requesting}
            onPress={() => onRequest(service)}
          />
        ))
      ) : (
        <Card>
          <T color={C.muted}>
            Aún no hay servicios publicados. Vuelve más tarde o publica el primero.
          </T>
        </Card>
      )}
    </Page>
  );
}
