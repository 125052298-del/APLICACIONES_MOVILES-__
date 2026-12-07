import React, { useMemo, useState } from 'react';
import { Page, T, Row, Search, Chips, Service, Card, Btn, C } from '../components/UI';
import CourseCard from '../components/CourseCard';

export default function CatalogoScreen({
  services = [],
  courses = [],
  user,
  onNavigate,
  onRequest,
  onToggleFavorite,
  onViewCourseDetails,
  feedback,
  requesting = false,
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todas');
  const [modality, setModality] = useState('Todas');
  const categories = useMemo(
    () => ['Todas', ...new Set([...courses, ...services].map((item) => item.category))],
    [courses, services],
  );
  const modalities = ['Todas', 'En Línea', 'Presencial'];
  const search = query.trim().toLowerCase();
  const filteredCourses = courses.filter((course) => {
    const matchesText = `${course.title} ${course.description} ${course.instructor} ${course.category}`
      .toLowerCase()
      .includes(search);
    return matchesText &&
      (category === 'Todas' || course.category === category) &&
      (modality === 'Todas' || course.modality === modality);
  });
  const filteredServices = services.filter((service) => {
    const matchesText = `${service.title} ${service.description} ${service.tutor} ${service.category}`
      .toLowerCase()
      .includes(search);
    return matchesText &&
      (category === 'Todas' || service.category === category) &&
      (modality === 'Todas' || service.modality === modality);
  });
  return (
    <Page>
      <T bold size={23}>
        Cursos y servicios
      </T>
      <T color={C.muted} style={{ marginTop: 4 }}>
        ¿Qué quieres aprender hoy?
      </T>
      <Row>
        <Btn outline color={C.blue} style={{ flex: 1 }} onPress={() => onNavigate('Cursos')}>
          Ver cursos
        </Btn>
        <Btn outline color="#d94b67" style={{ flex: 1, marginLeft: 8 }} onPress={() => onNavigate('Favoritos')}>
          Favoritos
        </Btn>
      </Row>
      <Search
        placeholder="Buscar cursos, servicios, tema o tutor"
        value={query}
        onChangeText={setQuery}
      />
      <Chips
        items={categories}
        selected={Math.max(0, categories.indexOf(category))}
        onSelect={(index) => setCategory(categories[index])}
        color={C.blue}
      />
      <Chips
        items={modalities}
        selected={modalities.indexOf(modality)}
        onSelect={(index) => setModality(modalities[index])}
        color={C.green}
      />
      {feedback ? (
        <Card>
          <T color={feedback.type === 'error' ? '#b42318' : C.green}>{feedback.text}</T>
        </Card>
      ) : null}
      <Row style={{ marginBottom: 8 }}>
        <T bold size={18}>Cursos</T>
        <T size={13} color={C.muted}>
          {filteredCourses.length} {filteredCourses.length === 1 ? 'curso' : 'cursos'}
        </T>
      </Row>
      {filteredCourses.length ? (
        filteredCourses.map((course) => (
          <CourseCard
            key={course.id}
            course={course}
            onToggleFavorite={onToggleFavorite}
            onViewDetails={onViewCourseDetails}
          />
        ))
      ) : (
        <Card>
          <T color={C.muted}>No encontramos cursos con esos filtros.</T>
        </Card>
      )}
      <Row style={{ marginTop: 12, marginBottom: 8 }}>
        <T bold size={18}>Servicios de la comunidad</T>
        <T size={13} color={C.muted}>{filteredServices.length}</T>
      </Row>
      {filteredServices.length ? (
        filteredServices.map((service) => (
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
          <T color={C.muted}>No hay servicios para estos filtros.</T>
        </Card>
      )}
      {!user && (
        <T size={12} color={C.muted} style={{ textAlign: 'center', marginBottom: 12 }}>
          Inicia sesión para guardar cursos o solicitar servicios.
        </T>
      )}
    </Page>
  );
}
