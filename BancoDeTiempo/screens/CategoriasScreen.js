import React from 'react';
import { Page, T, Card, Btn, Row, C } from '../components/UI';

export default function CategoriasScreen({
  categories = [],
  error,
  onBack,
  onSelect,
  onBrowseCourses,
}) {
  return (
    <Page>
      <Btn outline color={C.blue} onPress={onBack}>Volver a cursos</Btn>
      <T bold size={23}>Categorías de cursos</T>
      <T color={C.muted} style={{ marginTop: 4, marginBottom: 12 }}>
        Elige un tema para ver los cursos disponibles.
      </T>
      {error ? (
        <Card>
          <T color="#b42318">{error}</T>
        </Card>
      ) : null}
      {categories.map((category) => (
        <Card key={category.id}>
          <Row>
            <T size={16} bold style={{ flex: 1 }}>{category.name}</T>
            <T size={12} color={C.muted}>
              {category.courseCount} {category.courseCount === 1 ? 'curso' : 'cursos'}
            </T>
          </Row>
          <Btn outline color={C.blue} onPress={() => onSelect(category)}>
            Ver cursos
          </Btn>
        </Card>
      ))}
      <Btn color={C.blue} onPress={onBrowseCourses}>Ver todos los cursos</Btn>
    </Page>
  );
}
