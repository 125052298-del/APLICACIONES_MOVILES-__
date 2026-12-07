import { useState } from 'react';
import { Alert, View } from 'react-native';
import { Page, T, Card, GradientCard, Btn, Input, Row, C } from '../components/UI';
import CourseCard from '../components/CourseCard';

export default function AdminScreen({
  categories = [],
  courses = [],
  loadingContent = false,
  busy,
  deletingCourse = false,
  message,
  onBack,
  onNavigate,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onDeleteCourse,
}) {
  const [categoryName, setCategoryName] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [editingCategoryName, setEditingCategoryName] = useState('');
  async function submitCategory() {
    if (await onAddCategory(categoryName)) setCategoryName('');
  }

  return (
    <Page>
      <Btn outline color={C.blue} onPress={onBack}>Volver al perfil</Btn>
      <GradientCard colors={['#222d73', '#554fc2']}>
        <T bold size={23} color="white">Panel administrativo</T>
        <T color="#eeefff" style={{ marginTop: 4 }}>
          Administra las cuentas y categorías, y modera los cursos de la comunidad.
        </T>
      </GradientCard>
      <Btn outline color={C.blue} onPress={onBack}>Mi perfil</Btn>
      <Btn outline color={C.blue} onPress={() => onNavigate('Usuarios')}>
        Gestionar usuarios
      </Btn>
      <Row>
        <Btn outline color={C.purple} style={{ flex: 1 }} onPress={() => onNavigate('Métricas')}>
          Métricas
        </Btn>
        <Btn outline color={C.purple} style={{ flex: 1, marginLeft: 8 }} onPress={() => onNavigate('Reportes')}>
          Reportes
        </Btn>
      </Row>
      {message ? (
        <Card>
          <T color={message.type === 'error' ? '#b42318' : C.green}>{message.text}</T>
        </Card>
      ) : null}

      <Card>
        <T bold size={17}>Crear categoría</T>
        <Input
          placeholder="Nombre de la categoría"
          value={categoryName}
          onChangeText={setCategoryName}
          maxLength={40}
        />
        <Btn onPress={submitCategory} disabled={busy || !categoryName.trim()}>
          Agregar categoría
        </Btn>
      </Card>

      <Card>
        <T bold size={17}>Categorías existentes</T>
        {categories.map((category) => (
          <View
            key={category.id}
            style={{ borderTopWidth: 1, borderTopColor: C.border, paddingTop: 10, marginTop: 10 }}
          >
            {editingCategoryId === category.id ? (
              <>
                <Input
                  value={editingCategoryName}
                  onChangeText={setEditingCategoryName}
                  maxLength={40}
                  accessibilityLabel={`Nombre de la categoría ${category.name}`}
                />
                <Row>
                  <Btn
                    color={C.blue}
                    style={{ flex: 1 }}
                    disabled={busy || !editingCategoryName.trim()}
                    onPress={async () => {
                      if (await onUpdateCategory(category.id, editingCategoryName)) {
                        setEditingCategoryId(null);
                        setEditingCategoryName('');
                      }
                    }}
                  >
                    Guardar
                  </Btn>
                  <Btn
                    outline
                    color={C.blue}
                    style={{ flex: 1, marginLeft: 8 }}
                    onPress={() => setEditingCategoryId(null)}
                  >
                    Cancelar
                  </Btn>
                </Row>
              </>
            ) : (
              <Row>
                <T bold style={{ flex: 1 }}>{category.name}</T>
                <Btn
                  outline
                  color={C.blue}
                  style={{ marginVertical: 0 }}
                  disabled={busy}
                  onPress={() => {
                    setEditingCategoryId(category.id);
                    setEditingCategoryName(category.name);
                  }}
                >
                  Editar
                </Btn>
                <Btn
                  outline
                  color="#b42318"
                  style={{ marginLeft: 8, marginVertical: 0 }}
                  disabled={busy}
                  onPress={() => Alert.alert(
                    'Eliminar categoría',
                    `¿Quieres eliminar “${category.name}”? No se puede eliminar si tiene cursos o servicios asociados.`,
                    [
                      { text: 'Cancelar', style: 'cancel' },
                      {
                        text: 'Eliminar',
                        style: 'destructive',
                        onPress: () => onDeleteCategory(category.id),
                      },
                    ],
                  )}
                >
                  Eliminar
                </Btn>
              </Row>
            )}
          </View>
        ))}
      </Card>

      <Row style={{ marginTop: 10, marginBottom: 8 }}>
        <T bold size={18}>Cursos publicados</T>
        <T size={12} color={C.muted}>{courses.length}</T>
      </Row>
      {loadingContent ? (
        <Card><T color={C.muted}>Cargando cursos...</T></Card>
      ) : courses.length ? (
        courses.map((course) => (
          <CourseCard
            key={course.id}
            course={course}
            onDeleteCourse={onDeleteCourse}
            deleteBusy={deletingCourse}
          />
        ))
      ) : (
        <Card><T color={C.muted}>No hay cursos publicados.</T></Card>
      )}

    </Page>
  );
}
