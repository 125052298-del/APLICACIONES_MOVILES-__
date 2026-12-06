import React, { useCallback, useState } from 'react';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import PublicarPaso2Screen from '../screens/PublicarPaso2Screen';
import RoleGuard from '../components/RoleGuard';
import { useAuth } from '../contexts/AuthContext';
import { getOwnedServices, updateServiceAvailability } from '../services/database';
import { USER_ROLE } from '../utils/roles';

function parseId(value) {
  const parsed = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function applyService(service, setSelectedServiceId, setSelectedDays, setHours, setLocation) {
  setSelectedServiceId(service?.id ?? null);
  setSelectedDays(service?.availabilityDays ? service.availabilityDays.split(',') : []);
  setHours(service?.availabilityHours ?? '');
  setLocation(service?.location ?? '');
}

export default function AvailabilityRoute() {
  return (
    <RoleGuard allowedRoles={[USER_ROLE]}>
      <AvailabilityContent />
    </RoleGuard>
  );
}

function AvailabilityContent() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { serviceId: requestedServiceId } = useLocalSearchParams();
  const { user } = useAuth();
  const parsedServiceId = parseId(requestedServiceId);
  const [services, setServices] = useState([]);
  const [selectedServiceId, setSelectedServiceId] = useState(parsedServiceId);
  const [selectedDays, setSelectedDays] = useState([]);
  const [hours, setHours] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const loadServices = useCallback(async () => {
    setLoading(true);
    setMessage(null);
    try {
      const ownedServices = await getOwnedServices(db, user.id);
      setServices(ownedServices);
      const selected = ownedServices.find((service) => service.id === parsedServiceId)
        || ownedServices[0];
      applyService(
        selected,
        setSelectedServiceId,
        setSelectedDays,
        setHours,
        setLocation,
      );
    } catch (error) {
      setServices([]);
      setMessage({ type: 'error', text: `No se pudieron cargar tus servicios: ${error.message}` });
    } finally {
      setLoading(false);
    }
  }, [db, parsedServiceId, user]);

  useFocusEffect(
    useCallback(() => {
      loadServices();
    }, [loadServices]),
  );

  function selectService(service) {
    applyService(service, setSelectedServiceId, setSelectedDays, setHours, setLocation);
  }

  function toggleDay(day) {
    setSelectedDays((current) =>
      current.includes(day) ? current.filter((value) => value !== day) : [...current, day],
    );
  }

  async function saveAvailability() {
    if (!selectedServiceId) return;
    setBusy(true);
    setMessage(null);
    try {
      await updateServiceAvailability(db, user.id, selectedServiceId, {
        days: selectedDays,
        hours,
        location,
      });
      const updatedServices = await getOwnedServices(db, user.id);
      setServices(updatedServices);
      const updatedService = updatedServices.find((service) => service.id === selectedServiceId);
      if (updatedService) {
        applyService(updatedService, setSelectedServiceId, setSelectedDays, setHours, setLocation);
      }
      setMessage({ type: 'success', text: 'El horario quedó guardado en SQLite.' });
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <PublicarPaso2Screen
      services={services}
      selectedServiceId={selectedServiceId}
      selectedDays={selectedDays}
      hours={hours}
      location={location}
      loading={loading}
      busy={busy}
      message={message}
      onSelectService={selectService}
      onToggleDay={toggleDay}
      onChangeHours={setHours}
      onChangeLocation={setLocation}
      onSubmit={saveAvailability}
      onPublish={() => router.replace('/(tabs)/publicar')}
      onBack={() => router.replace('/(tabs)/perfil')}
    />
  );
}
