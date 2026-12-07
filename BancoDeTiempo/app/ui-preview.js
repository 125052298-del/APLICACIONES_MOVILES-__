import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { C } from '../components/UI';
import { interfaceGroups } from '../screens/interfaces';

const previewUser = {
  id: 1,
  name: 'María López',
  email: 'maria@example.test',
  role: 'USUARIO',
  active: true,
  available: 5,
  reserved: 1,
  totalEarned: 3,
};

const previewCourse = {
  id: 1,
  title: 'Introducción a fotografía',
  description: 'Aprende composición, luz natural y encuadre con ejercicios prácticos.',
  instructor: 'María López',
  imageUrl: null,
  durationHours: 3,
  level: 'Principiante',
  modality: 'En Línea',
  syllabus: 'Módulo 1: Conceptos básicos\nMódulo 2: Práctica guiada\nMódulo 3: Proyecto final',
  categoryId: 1,
  category: 'Diseño',
  createdBy: 2,
  createdByName: 'Carlos Ruiz',
  isFavorite: true,
  isEnrolled: false,
};

const previewCategories = [
  { id: 1, name: 'Diseño', courseCount: 2 },
  { id: 2, name: 'Tecnología', courseCount: 1 },
];

const previewServices = [
  {
    id: 1,
    title: 'Introducción a fotografía',
    description: 'Práctica de composición y luz natural.',
    hours: 2,
    modality: 'En Línea',
    syllabus: 'Saludos y presentaciones\nVocabulario cotidiano\nConversación guiada',
    spots: 2,
    ownerId: 2,
    location: 'Sesión virtual',
    tutor: 'María López',
    category: 'Diseño',
  },
];

const previewReviews = [
  {
    rating: 5,
    body: 'Explica con claridad y comparte ejercicios útiles.',
    reviewerName: 'Carlos Ruiz',
    createdAt: new Date().toISOString(),
  },
];

const previewRequests = [
  {
    id: 1,
    status: 'Pendiente',
    hours: 2,
    serviceTitle: 'Introducción a fotografía',
    counterpart: 'Carlos Ruiz',
    isReceiver: true,
    hasReview: false,
  },
];

const previewUsers = [
  { ...previewUser, id: 1, role: 'ADMIN', email: 'admin@example.test' },
  { ...previewUser, id: 2, role: 'USUARIO', email: 'usuario@example.test' },
];

const noop = () => {};
const interfaceEntries = interfaceGroups.flatMap((group) =>
  group.items.map((item) => ({ ...item, group: group.title })),
);

function getPreviewProps(entry, onSelectScreen) {
  const isAdminProfile = entry.previewRole === 'ADMIN';
  const user = isAdminProfile ? { ...previewUser, role: 'ADMIN' } : previewUser;

  switch (entry.Screen.name) {
    case 'AdminScreen':
      return {
        categories: previewCategories,
        users: previewUsers,
        busy: false,
        onBack: noop,
        onNavigate: noop,
        onAddCategory: async () => true,
        onUpdateCategory: async () => true,
        onDeleteCategory: noop,
        onAddCourse: async () => true,
      };
    case 'CategoriasScreen':
      return {
        categories: previewCategories,
        onBack: noop,
        onSelect: noop,
        onBrowseCourses: noop,
      };
    case 'CatalogoScreen':
      return {
        services: previewServices,
        courses: [previewCourse],
        user,
        onNavigate: noop,
        onRequest: noop,
        onToggleFavorite: noop,
        onViewCourseDetails: noop,
      };
    case 'InvitadoScreen':
      return {
        services: previewServices,
        onLogin: noop,
        onNavigate: noop,
        onRequest: noop,
      };
    case 'DetalleInvitadoScreen':
      return {
        service: {
          ...previewServices[0],
          rating: 5,
          reviewCount: previewReviews.length,
        },
        reviews: previewReviews,
        loading: false,
        onBack: noop,
        onLogin: noop,
      };
    case 'CursosScreen':
      return {
        courses: [previewCourse],
        categories: previewCategories,
        categoryId: null,
        user,
        onSelectCategory: noop,
        onToggleFavorite: noop,
        onViewDetails: noop,
        onNavigate: noop,
        onBack: noop,
      };
    case 'DetalleCursoScreen':
      return {
        course: previewCourse,
        user,
        loading: false,
        comments: [],
        commentsLoading: false,
        commentText: '',
        commentBusy: false,
        ratingBusy: false,
        enrollBusy: false,
        onBack: noop,
        onLogin: noop,
        onEnroll: noop,
        onToggleFavorite: noop,
        onChangeComment: noop,
        onSubmitComment: noop,
        onRate: noop,
      };
    case 'DetalleUsuarioScreen':
      return {
        service: {
          ...previewServices[0],
          rating: 5,
          reviewCount: previewReviews.length,
        },
        user,
        availableCredits: user.available,
        reviews: previewReviews,
        loading: false,
        onBack: noop,
        onRequest: noop,
        onLogin: noop,
      };
    case 'GestionScreen':
      return {
        users: previewUsers,
        currentUserId: 1,
        onBack: noop,
        onSetActive: noop,
        onSetRole: noop,
      };
    case 'FavoritosScreen':
      return {
        user,
        courses: [previewCourse],
        onLogin: noop,
        onBack: noop,
        onBrowseCourses: noop,
        onToggleFavorite: noop,
        onViewDetails: noop,
      };
    case 'InicioScreen':
      return {
        user,
        services: previewServices,
        courses: [previewCourse],
        onNavigate: noop,
        onRequest: noop,
        onToggleFavorite: noop,
        onViewDetails: noop,
      };
    case 'IntercambiosScreen':
      return {
        requests: previewRequests,
        onNavigate: noop,
        onChangeStatus: noop,
        onOpenChat: noop,
        onRateService: noop,
        busy: false,
      };
    case 'SolicitudScreen':
      return {
        service: previewServices[0],
        availableCredits: user.available,
        proposedDate: '2030-01-15',
        proposedTime: '16:00',
        message: 'Hola, me gustaría coordinar esta sesión.',
        loading: false,
        onBack: noop,
        onChangeDate: noop,
        onChangeTime: noop,
        onChangeMessage: noop,
        onSubmit: noop,
      };
    case 'AgregarHabilidadScreen':
      return {
        skills: [
          { id: 1, name: 'Fotografía', level: 'Intermedio' },
          { id: 2, name: 'Inglés', level: 'Avanzado' },
        ],
        onSubmit: async () => true,
        onDeleteSkill: async () => true,
        onBack: noop,
      };
    case 'PublicarPaso2Screen':
      return {
        services: [previewServices[0]],
        selectedServiceId: previewServices[0].id,
        selectedDays: ['Lunes', 'Miércoles'],
        hours: '16:00 - 19:00',
        location: 'Sesión virtual',
        onSelectService: noop,
        onToggleDay: noop,
        onChangeHours: noop,
        onChangeLocation: noop,
        onSubmit: noop,
        onPublish: noop,
        onBack: noop,
      };
    case 'ChatScreen':
      return {
        request: {
          serviceTitle: 'Introducción a fotografía',
          counterpart: 'Carlos Ruiz',
        },
        messages: [
          {
            id: 1,
            senderId: 2,
            senderName: 'Carlos Ruiz',
            body: 'Hola, coordinemos la sesión.',
            createdAt: new Date().toISOString().replace('Z', ''),
          },
        ],
        currentUserId: 1,
        body: '',
        onBack: noop,
        onChangeBody: noop,
        onSend: noop,
      };
    case 'CalificarServicioScreen':
      return {
        request: {
          serviceTitle: 'Introducción a fotografía',
          tutorName: 'Carlos Ruiz',
        },
        rating: 4,
        body: 'Explicó con claridad.',
        onBack: noop,
        onChangeRating: noop,
        onChangeBody: noop,
        onSubmit: noop,
      };
    case 'MonederoScreen':
      return {
        balance: { available: 5, reserved: 1, totalEarned: 3 },
        transactions: [
          {
            id: 1,
            serviceTitle: 'Introducción a fotografía',
            counterpart: 'Carlos Ruiz',
            amount: -2,
            type: 'reserved',
            label: 'Créditos en reserva',
            createdAt: new Date().toISOString(),
          },
        ],
        onBack: noop,
      };
    case 'NotificacionesScreen':
      return {
        notifications: [
          {
            id: 1,
            title: 'Nueva solicitud recibida',
            status: 'Pendiente',
            counterpart: 'Carlos Ruiz',
            serviceTitle: 'Introducción a fotografía',
            hours: 2,
            createdAt: new Date().toISOString(),
          },
        ],
        onOpen: noop,
        onBack: noop,
      };
    case 'AjustesPerfilScreen':
      return {
        name: user.name,
        email: user.email,
        onChangeName: noop,
        onChangeEmail: noop,
        onChangeCurrentPassword: noop,
        onChangeNewPassword: noop,
        onSubmit: noop,
        onLogout: noop,
        onBack: noop,
      };
    case 'MetricasScreen':
      return {
        metrics: {
          summary: {
            activeUsers: 4,
            activeServices: 3,
            activeCourses: 28,
            totalEnrollments: 6,
            enrolledHours: 15,
            totalRequests: 2,
            completedRequests: 1,
            exchangedHours: 2,
          },
          demand: [{ category: 'Tecnología', requestCount: 2 }],
        },
        onBack: noop,
      };
    case 'ReportesScreen':
      return {
        module: 'Intercambios',
        fromDate: '2030-01-01',
        toDate: '2030-01-31',
        rows: [
          {
            folio: 1,
            servicio: 'Introducción a fotografía',
            solicitante: 'Carlos Ruiz',
            tutor: 'María López',
            estado: 'Completada',
            horas: 2,
          },
        ],
        onChangeModule: noop,
        onChangeFromDate: noop,
        onChangeToDate: noop,
        onLoad: noop,
        onExport: noop,
        onBack: noop,
      };
    case 'InterfacesMenuScreen':
      return {
        groups: interfaceGroups,
        onSelect: onSelectScreen,
      };
    case 'LoginScreen':
      return {
        onSubmit: noop,
        onGuest: noop,
        onForgotPassword: noop,
        busy: false,
      };
    case 'RecuperarPasswordScreen':
      return { onLogin: noop };
    case 'PerfilScreen':
      return {
        user,
        favoriteCourses: [previewCourse],
        ownedCourses: [previewCourse],
        onNavigate: noop,
        onOpenWallet: noop,
        onOpenNotifications: noop,
        onOpenSettings: noop,
        onToggleFavorite: noop,
        onDeleteOwnCourse: noop,
        onViewCourseDetails: noop,
        onLogin: noop,
        onLogout: noop,
      };
    case 'PublicarScreen':
      return {
        categories: previewCategories,
        onSubmit: noop,
        busy: false,
      };
    case 'PublicarCursoScreen':
      return {
        user,
        categories: previewCategories,
        onSubmit: noop,
        onBack: noop,
        onViewCatalog: noop,
      };
    default:
      return {};
  }
}

export default function UiPreviewRoute() {
  const [selectedGroup, setSelectedGroup] = useState(interfaceGroups[0]);
  const [selectedEntry, setSelectedEntry] = useState(interfaceEntries[0]);
  const groupEntries = interfaceEntries.filter((entry) => entry.group === selectedGroup.title);
  const Screen = selectedEntry.Screen;

  function selectGroup(group) {
    setSelectedGroup(group);
    setSelectedEntry(interfaceEntries.find((entry) => entry.group === group.title));
  }

  function selectScreen(Screen) {
    const entry = interfaceEntries.find((candidate) => candidate.Screen === Screen);
    if (!entry) return;
    setSelectedGroup(interfaceGroups.find((group) => group.title === entry.group));
    setSelectedEntry(entry);
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ paddingTop: 36, paddingBottom: 8, backgroundColor: 'white' }}>
        <Text style={{ color: C.blue, fontWeight: '800', fontSize: 18, marginHorizontal: 16 }}>
          Navegador de interfaces
        </Text>
        <Text style={{ color: C.muted, fontSize: 12, marginHorizontal: 16, marginTop: 3 }}>
          Vista aislada: los datos de muestra no se guardan en SQLite.
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
          {interfaceGroups.map((group) => (
            <Pressable
              key={group.title}
              accessibilityRole="button"
              onPress={() => selectGroup(group)}
              style={{
                marginLeft: 12,
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 18,
                backgroundColor: selectedGroup.title === group.title ? C.blue : C.bg,
              }}
            >
              <Text
                style={{
                  color: selectedGroup.title === group.title ? 'white' : C.muted,
                  fontSize: 12,
                  fontWeight: '700',
                }}
              >
                {group.title}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 4 }}>
          {groupEntries.map((entry) => (
            <Pressable
              key={`${entry.name}-${entry.Screen.name}`}
              accessibilityRole="button"
              accessibilityState={{ selected: selectedEntry.name === entry.name }}
              onPress={() => setSelectedEntry(entry)}
              style={{
                marginLeft: 12,
                paddingHorizontal: 10,
                paddingVertical: 7,
                borderBottomWidth: selectedEntry.name === entry.name ? 2 : 0,
                borderBottomColor: C.green,
              }}
            >
              <Text
                style={{
                  color: selectedEntry.name === entry.name ? C.blue : C.muted,
                  fontSize: 12,
                  fontWeight: selectedEntry.name === entry.name ? '700' : '400',
                }}
              >
                {entry.name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <View style={{ flex: 1 }}>
        <Screen
          key={selectedEntry.name}
          {...getPreviewProps(selectedEntry, selectScreen)}
        />
      </View>
    </View>
  );
}
