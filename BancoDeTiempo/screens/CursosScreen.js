import React, { useMemo, useState } from 'react';
import { Page, T, Row, Search, Chips, Card, Btn, C } from '../components/UI';
import CourseCard from '../components/CourseCard';
import { ADMIN_ROLE, USER_ROLE } from '../utils/roles';

export default function CursosScreen({
  courses = [],
  categories = [],
  categoryId,
  user,
  feedback,
  onSelectCategory,
  onToggleFavorite,
  onViewDetails,
  onNavigate,
  onBack,
}) {
  const [query, setQuery] = useState('');
  const options = useMemo(
    () => [{ id: null, name: 'Todos' }, ...categories],
    [categories],
  );
  const selectedIndex = Math.max(
    0,
    options.findIndex((category) => category.id === categoryId),
  );
  const filteredCourses = courses.filter((course) =>
    `${course.title} ${course.description} ${course.category} ${course.instructor}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  return (
    <Page>
      <Btn outline color={C.blue} onPress={onBack}>Volver</Btn>
      <T bold size={23}>Cursos para aprender</T>
      <T color={C.muted} style={{ marginTop: 4 }}>
        {user?.role === ADMIN_ROLE
          ? 'Explora los cursos disponibles de la comunidad.'
          : 'Explora cursos cortos de la comunidad y guarda los que te interesan.'}
      </T>
      <Row style={{ marginTop: 8 }}>
        <Btn
          outline
          color={C.blue}
          style={{ flex: user?.role === USER_ROLE ? 1 : undefined }}
          onPress={() => onNavigate('Categorías')}
        >
          Categorías
        </Btn>
        {user?.role === USER_ROLE ? (
          <Btn outline color="#d94b67" style={{ flex: 1, marginLeft: 8 }} onPress={() => onNavigate('Favoritos')}>
            Favoritos
          </Btn>
        ) : null}
      </Row>
      <Search
        placeholder="Buscar cursos, tema o instructor"
        value={query}
        onChangeText={setQuery}
      />
      <Chips
        items={options.map((category) => category.name)}
        selected={selectedIndex}
        color={C.blue}
        onSelect={(index) => onSelectCategory(options[index].id)}
      />
      {feedback ? (
        <Card>
          <T color={feedback.type === 'error' ? '#b42318' : C.green}>
            {feedback.text}
          </T>
        </Card>
      ) : null}
      <T size={13} color={C.muted} style={{ marginBottom: 8 }}>
        {filteredCourses.length} {filteredCourses.length === 1 ? 'curso' : 'cursos'}
        {user ? '' : ' · inicia sesión para guardar favoritos'}
      </T>
      {filteredCourses.length ? (
        filteredCourses.map((course) => (
          <CourseCard
            key={course.id}
            course={course}
            onToggleFavorite={onToggleFavorite}
            onViewDetails={onViewDetails}
          />
        ))
      ) : (
        <Card>
          <T color={C.muted}>No hay cursos para esta búsqueda o categoría.</T>
        </Card>
      )}
    </Page>
  );
}
