import React, { useMemo, useState } from 'react';
import { Page, T, Card, Btn, Row, Search, Chips, Service, C } from '../components/UI';

export default function InvitadoScreen({
  services = [],
  onLogin,
  onNavigate,
  onRequest,
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todas');
  const categories = useMemo(
    () => ['Todas', ...new Set(services.map((service) => service.category))],
    [services],
  );
  const visibleServices = services.filter((service) => {
    const matchesText = `${service.title} ${service.tutor} ${service.category}`
      .toLowerCase()
      .includes(query.trim().toLowerCase());
    return matchesText && (category === 'Todas' || service.category === category);
  });

  return (
    <Page>
      <Row>
        <T size={12} color={C.muted}>MODO INVITADO</T>
        <Btn outline color={C.blue} onPress={onLogin}>Registrarse</Btn>
      </Row>
      <T size={22} bold>Bienvenido, Invitado</T>
      <Search value={query} onChangeText={setQuery} />
      <Chips
        items={categories}
        selected={Math.max(0, categories.indexOf(category))}
        onSelect={(index) => setCategory(categories[index])}
        color="#667b96"
      />
      <Card style={{ backgroundColor: '#f0f3f8' }}>
        <T size={13}>Explora servicios sin cuenta. Inicia sesión para solicitar intercambios.</T>
      </Card>
      <Row>
        <T bold size={19}>Servicios disponibles</T>
        <Btn outline color={C.blue} onPress={() => onNavigate('Catálogo')}>Ver catálogo</Btn>
      </Row>
      {visibleServices.length ? visibleServices.map((service) => (
        <Service
          key={service.id}
          item={service}
          actionLabel="Ver detalles"
          onPress={() => onRequest(service)}
        />
      )) : (
        <Card><T color={C.muted}>No hay servicios disponibles para mostrar.</T></Card>
      )}
    </Page>
  );
}
