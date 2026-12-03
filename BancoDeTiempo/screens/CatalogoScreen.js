import React, { useMemo, useState } from 'react';
import { Page, T, Row, Search, Chips, Service, Card, Btn, C } from '../components/UI';

export default function CatalogoScreen({
  services = [],
  user,
  onNavigate,
  onRequest,
  requesting = false,
  feedback,
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todas');
  const categories = useMemo(
    () => ['Todas', ...new Set(services.map((service) => service.category))],
    [services],
  );
  const filtered = services.filter((service) => {
    const matchesText = `${service.title} ${service.tutor} ${service.category}`
      .toLowerCase()
      .includes(query.trim().toLowerCase());
    return matchesText && (category === 'Todas' || service.category === category);
  });

  return (
    <Page>
      <T bold size={23}>
        Explorar servicios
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
        placeholder="Buscar por servicio, categoría o tutor"
        value={query}
        onChangeText={setQuery}
      />
      <Chips
        items={categories}
        selected={Math.max(0, categories.indexOf(category))}
        onSelect={(index) => setCategory(categories[index])}
        color={C.blue}
      />
      {feedback ? (
        <Card>
          <T color={feedback.type === 'error' ? '#b42318' : C.green}>{feedback.text}</T>
        </Card>
      ) : null}
      <Row style={{ marginBottom: 8 }}>
        <T size={13} color={C.muted}>
          {filtered.length} {filtered.length === 1 ? 'servicio' : 'servicios'}
        </T>
      </Row>
      {filtered.length ? (
        filtered.map((service) => (
          <Service
            key={service.id}
            item={service}
            disabled={requesting}
            onPress={user ? () => onRequest(service) : () => onNavigate('Perfil')}
          />
        ))
      ) : (
        <Card>
          <T color={C.muted}>
            No encontramos servicios con esos filtros. Prueba otra búsqueda.
          </T>
        </Card>
      )}
      {!user && (
        <T size={12} color={C.muted} style={{ textAlign: 'center', marginBottom: 12 }}>
          Inicia sesión desde Perfil para solicitar un intercambio.
        </T>
      )}
    </Page>
  );
}
