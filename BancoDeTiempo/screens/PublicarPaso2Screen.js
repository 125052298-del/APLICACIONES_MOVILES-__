import React from 'react';
import { Page, T, Card, Btn, Row, Heading, C, Input, Chips } from '../components/UI';

const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export default function PublicarPaso2Screen({
  services = [],
  selectedServiceId,
  selectedDays = [],
  hours = '',
  location = '',
  loading = false,
  busy = false,
  message,
  onSelectService,
  onToggleDay,
  onChangeHours,
  onChangeLocation,
  onSubmit,
  onPublish,
  onBack,
}) {
  const selectedIndex = Math.max(0, services.findIndex((service) => service.id === selectedServiceId));
  const selectedService = services.find((service) => service.id === selectedServiceId);

  return (
    <Page>
      <Btn outline color={C.blue} onPress={onBack}>Volver al perfil</Btn>
      <Heading right="Disponibilidad">Horario del servicio</Heading>
      <T color={C.muted} style={{ marginBottom: 12 }}>
        Completa o actualiza el horario de una publicación tuya.
      </T>
      {message ? (
        <Card><T color={message.type === 'error' ? '#b42318' : C.green}>{message.text}</T></Card>
      ) : null}
      {loading ? (
        <Card><T color={C.muted}>Cargando tus publicaciones...</T></Card>
      ) : services.length ? (
        <Card>
          <T bold>Selecciona un servicio</T>
          <Chips
            items={services.map((service) => service.title)}
            selected={selectedIndex}
            onSelect={(index) => onSelectService(services[index])}
          />
          {selectedService ? (
            <>
              <T bold>Días disponibles</T>
              <Row style={{ flexWrap: 'wrap', justifyContent: 'flex-start' }}>
                {DAYS.map((day) => {
                  const selected = selectedDays.includes(day);
                  return (
                    <Btn
                      key={day}
                      color={selected ? C.green : C.muted}
                      outline={!selected}
                      style={{ marginRight: 5, paddingVertical: 9 }}
                      onPress={() => onToggleDay(day)}
                      disabled={busy}
                    >
                      {day.slice(0, 3)}
                    </Btn>
                  );
                })}
              </Row>
              <T bold>Rango de horario</T>
              <Input
                value={hours}
                onChangeText={onChangeHours}
                placeholder="16:00 - 19:00"
                accessibilityLabel="Rango de horario, por ejemplo 16:00 - 19:00"
                maxLength={13}
              />
              <T bold>Lugar o enlace de reunión</T>
              <Input
                value={location}
                onChangeText={onChangeLocation}
                placeholder="Biblioteca o enlace de videollamada"
                maxLength={150}
              />
              <Btn onPress={onSubmit} disabled={busy}>
                {busy ? 'Guardando...' : 'Guardar disponibilidad'}
              </Btn>
            </>
          ) : null}
        </Card>
      ) : (
        <Card>
          <T color={C.muted}>No tienes servicios publicados que puedas configurar.</T>
          <Btn onPress={onPublish}>Publicar un servicio</Btn>
        </Card>
      )}
    </Page>
  );
}
