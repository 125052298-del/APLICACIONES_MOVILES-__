import React, { useState } from 'react';
import { Image, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Btn, Card, C, Row, T } from './UI';

export default function CourseCard({
  course,
  onToggleFavorite,
  onViewDetails,
  onDeleteCourse,
  deleteBusy = false,
}) {
  const [imageError, setImageError] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  async function confirmDelete() {
    if (await onDeleteCourse(course)) setConfirmingDelete(false);
  }

  return (
    <Card>
      {course.imageUrl && !imageError ? (
        <Image
          source={{ uri: course.imageUrl }}
          accessibilityLabel={`Imagen de ${course.title}`}
          onError={() => setImageError(true)}
          resizeMode="cover"
          style={{
            width: '100%',
            height: 150,
            borderRadius: 12,
            backgroundColor: '#e8eef5',
            marginBottom: 10,
          }}
        />
      ) : (
        <View
          style={{
            height: 110,
            borderRadius: 12,
            backgroundColor: '#eaf0fb',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 10,
          }}
        >
          <Ionicons name="school-outline" size={38} color={C.blue} />
        </View>
      )}
      <Row>
        <T size={12} bold color={C.green} style={{ flex: 1 }}>
          {course.category}
        </T>
        {onToggleFavorite ? (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={
              course.isFavorite
                ? `Quitar ${course.title} de favoritos`
                : `Agregar ${course.title} a favoritos`
            }
            onPress={() => onToggleFavorite(course)}
            style={{ padding: 5 }}
          >
            <Ionicons
              name={course.isFavorite ? 'heart' : 'heart-outline'}
              size={22}
              color={course.isFavorite ? '#d94b67' : C.muted}
            />
          </TouchableOpacity>
        ) : null}
      </Row>
      <T size={17} bold style={{ marginTop: 4 }}>
        {course.title}
      </T>
      <T size={13} color={C.muted} style={{ marginTop: 5 }}>
        {course.description}
      </T>
      <Row style={{ marginTop: 10 }}>
        <T size={12} color={C.blue}>
          {course.durationHours} h · {course.level}
        </T>
        <T size={12} color={C.muted}>
          {course.modality}
        </T>
      </Row>
      <T size={12} color={C.muted} style={{ marginTop: 5 }}>
        Instructor: {course.instructor}
      </T>
      {onViewDetails ? (
        <Btn
          outline
          color={C.blue}
          onPress={() => onViewDetails(course)}
          style={{ marginTop: 12 }}
        >
          Ver detalles
        </Btn>
      ) : null}
      {onDeleteCourse ? (
        confirmingDelete ? (
          <View style={{ marginTop: 10 }}>
            <T size={13} color="#b42318">
              ¿Eliminar “{course.title}”? Esta acción no se puede deshacer.
            </T>
            <Row style={{ marginTop: 5 }}>
              <Btn
                outline
                color={C.muted}
                style={{ flex: 1 }}
                onPress={() => setConfirmingDelete(false)}
                disabled={deleteBusy}
              >
                Cancelar
              </Btn>
              <Btn
                color="#b42318"
                style={{ flex: 1, marginLeft: 8 }}
                onPress={confirmDelete}
                disabled={deleteBusy}
              >
                {deleteBusy ? 'Eliminando…' : 'Confirmar eliminación'}
              </Btn>
            </Row>
          </View>
        ) : (
          <Btn
            outline
            color="#b42318"
            onPress={() => setConfirmingDelete(true)}
            disabled={deleteBusy}
            style={{ marginTop: 8 }}
          >
            Eliminar mi curso
          </Btn>
        )
      ) : null}
    </Card>
  );
}
