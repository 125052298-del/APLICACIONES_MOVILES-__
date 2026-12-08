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
  const catalogItems = [
    ...filteredCourses.map((course) => ({ type: 'course', item: course })),
    ...filteredServices.map((service) => ({ type: 'service', item: service })),
  ];
  return (
    <Page>
      <T bold size={23}>
        Cursos y servicios
      </T>
      <T color={C.muted} style={{ marginTop: 4 }}>
        ¿Qué quieres aprender hoy?
      </T>
      <Row>
        <Btn outline color={C.blue} style={{ flex: 1 }} onPress={() => onNavigate('Categorías')}>
          Categorías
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
        <T bold size={18}>Cursos y servicios de la comunidad</T>
        <T size={13} color={C.muted}>{catalogItems.length}</T>
      </Row>
      {catalogItems.length ? (
        catalogItems.map(({ type, item }) => type === 'course' ? (
          <CourseCard
            key={`course-${item.id}`}
            course={item}
            onToggleFavorite={onToggleFavorite}
            onViewDetails={onViewCourseDetails}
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
          <T color={C.muted}>No hay cursos o servicios para estos filtros.</T>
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
