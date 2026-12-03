import React, { useState } from 'react';
import { Image, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, C, Row, T } from './UI';

export default function CourseCard({ course, onToggleFavorite }) {
  const [imageError, setImageError] = useState(false);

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
    </Card>
  );
}
