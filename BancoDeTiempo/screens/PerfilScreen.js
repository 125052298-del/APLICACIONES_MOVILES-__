import React, { useState } from 'react';
import { Page, T, Card, Btn, Row, C, Photo } from '../components/UI';
import CourseCard from '../components/CourseCard';
import { USER_ROLE } from '../utils/roles';

export default function PerfilScreen({
  user,
  favoriteCourses = [],
  ownedCourses = [],
  ownedServices = [],
  userSkills = [],
  courseFeedback,
  deletingCourse = false,
  deletingService = false,
  onNavigate,
  onOpenWallet,
  onOpenNotifications,
  onOpenSettings,
  onToggleFavorite,
  onDeleteOwnCourse,
  onDeleteService,
  onViewCourseDetails,
  onLogin,
  onLogout,
}) {
  return (
    <Page>
      <T bold size={23}>
        Mi perfil
      </T>
      {user ? (
        <>
          <Card style={{ backgroundColor: C.blue, marginTop: 12 }}>
            <T size={21} bold color="white">
              {user.name}
            </T>
            <T color="white" style={{ marginTop: 4 }}>
              {user.email}
            </T>
            <T color="white" size={12} style={{ marginTop: 6 }}>
              {user.role}
            </T>
          </Card>
          <Card style={{ backgroundColor: C.green }}>
            <Row>
              <ProfileStat value={user.available} label="Disponibles" />
              <ProfileStat value={user.reserved} label="En reserva" />
              <ProfileStat value={user.totalEarned} label="Ganados" />
            </Row>
          </Card>
          <Card>
            <T bold>Regla del banco</T>
            <T color={C.muted} style={{ marginTop: 4 }}>
              Cada hora equivale a un crédito. Las solicitudes reservan créditos; al inscribirte en un curso, las horas se descuentan de inmediato.
            </T>
          </Card>
          {user.role === USER_ROLE ? (
            <Row>
                <Btn outline color={C.blue} style={{ flex: 1 }} onPress={onOpenWallet}>
                  Mi monedero
                </Btn>
                <Btn
                  outline
                  color={C.blue}
                  style={{ flex: 1, marginLeft: 8 }}
                  onPress={onOpenNotifications}
                >
                  Notificaciones
                </Btn>
            </Row>
          ) : null}
          {user.role === USER_ROLE ? (
            <>
              <Row style={{ marginTop: 10, marginBottom: 8 }}>
                <T bold size={18}>Habilidades de mi perfil</T>
                <T size={12} color={C.muted}>{userSkills.length}</T>
              </Row>
              {userSkills.length ? (
                <Card>
                  {userSkills.map((skill) => (
                    <Row
                      key={skill.id}
                      style={{
                        borderBottomWidth: 1,
                        borderBottomColor: C.border,
                        paddingVertical: 8,
                      }}
                    >
                      <T bold style={{ flex: 1 }}>{skill.name}</T>
                      <T color={C.blue}>{skill.level}</T>
                    </Row>
                  ))}
                </Card>
              ) : (
                <Card>
                  <T color={C.muted}>Aún no has agregado habilidades.</T>
                  <Btn
                    outline
                    color={C.blue}
                    onPress={() => onNavigate('Habilidades')}
                  >
                    Agregar una habilidad
                  </Btn>
                </Card>
              )}
            </>
          ) : null}
          {user.role === USER_ROLE ? (
            <Row>
              <Btn
                outline
                color={C.blue}
                style={{ flex: 1 }}
                onPress={() => onNavigate('Habilidades')}
              >
                Mis habilidades
              </Btn>
              <Btn
                outline
                color={C.blue}
                style={{ flex: 1, marginLeft: 8 }}
                onPress={() => onNavigate('Horario')}
              >
                Horario de servicios
              </Btn>
            </Row>
          ) : null}
          <Btn outline color={C.blue} onPress={onOpenSettings}>
            Ajustes de cuenta
          </Btn>
          <Btn outline color={C.blue} onPress={() => onNavigate('Cursos')}>
            Explorar cursos
          </Btn>
          {user.role === USER_ROLE ? (
            <>
              <Btn outline color="#d94b67" onPress={() => onNavigate('Favoritos')}>
                Mis cursos favoritos
              </Btn>
              {courseFeedback ? (
                <Card>
                  <T color={courseFeedback.type === 'error' ? '#b42318' : C.green}>
                    {courseFeedback.text}
                  </T>
                </Card>
              ) : null}
              <Row style={{ marginTop: 10, marginBottom: 8 }}>
                <T bold size={18}>Mis favoritos</T>
                <T size={12} color={C.muted}>{favoriteCourses.length}</T>
              </Row>
              {favoriteCourses.length ? (
                favoriteCourses.map((course) => (
                  <CourseCard
                    key={`favorite-${course.id}`}
                    course={course}
                    onToggleFavorite={onToggleFavorite}
                    onViewDetails={onViewCourseDetails}
                  />
                ))
              ) : (
                <Card>
                  <T color={C.muted}>Aún no tienes cursos favoritos.</T>
                  <Btn outline color={C.blue} onPress={() => onNavigate('Cursos')}>
                    Explorar cursos
                  </Btn>
                </Card>
              )}
              <Row style={{ marginTop: 10, marginBottom: 8 }}>
                <T bold size={18}>Mis cursos publicados</T>
                <T size={12} color={C.muted}>{ownedCourses.length}</T>
              </Row>
              {ownedCourses.length ? (
                ownedCourses.map((course) => (
                  <CourseCard
                    key={`owned-${course.id}`}
                    course={course}
                    onToggleFavorite={onToggleFavorite}
                    onViewDetails={onViewCourseDetails}
                    onDeleteCourse={onDeleteOwnCourse}
                    deleteBusy={deletingCourse}
                  />
                ))
              ) : (
                <Card>
                  <T color={C.muted}>Aún no has publicado cursos.</T>
                </Card>
              )}
            </>
          ) : null}
          {user.role === USER_ROLE ? (
            <>
              <Row style={{ marginTop: 10, marginBottom: 8 }}>
                <T bold size={18}>Mis servicios publicados</T>
                <T size={12} color={C.muted}>{ownedServices.length}</T>
              </Row>
              {ownedServices.length ? (
                ownedServices.map((service) => (
                  <OwnedServiceCard
                    key={service.id}
                    service={service}
                    onDelete={onDeleteService}
                    deleting={deletingService}
                  />
                ))
              ) : (
                <Card><T color={C.muted}>Aún no has publicado servicios.</T></Card>
              )}
            </>
          ) : null}
          {user.role === 'ADMIN' ? (
            <Btn color={C.blue} onPress={() => onNavigate('Admin')}>
              Panel administrativo
            </Btn>
          ) : null}
          <Btn outline color="#b42318" onPress={onLogout}>
            Cerrar sesión
          </Btn>
        </>
      ) : (
        <Card style={{ marginTop: 12 }}>
          <T bold size={17}>
            Inicia sesión para participar
          </T>
          <T color={C.muted} style={{ marginTop: 6, marginBottom: 8 }}>
            Crea ofertas, solicita intercambios y consulta tu monedero.
          </T>
          <Btn color={C.blue} onPress={onLogin}>
            Iniciar sesión o registrarme
          </Btn>
        </Card>
      )}
    </Page>
  );
}

function OwnedServiceCard({ service, onDelete, deleting }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  async function confirmDelete() {
    if (await onDelete(service)) setConfirmingDelete(false);
  }

  return (
    <Card>
      {service.imageUrl ? <Photo uri={service.imageUrl} height={150} /> : null}
      <T size={12} bold color={C.green}>{service.category}</T>
      <T size={17} bold style={{ marginTop: 5 }}>{service.title}</T>
      <T size={13} color={C.muted} style={{ marginTop: 5 }}>{service.description}</T>
      <T size={12} color={C.blue} style={{ marginTop: 8 }}>
        {service.hours} h · {service.modality}
      </T>
      {service.location ? (
        <T size={12} color={C.muted} style={{ marginTop: 4 }}>
          {service.location}
        </T>
      ) : null}
      {confirmingDelete ? (
        <>
          <T size={13} color="#b42318" style={{ marginTop: 10 }}>
            ¿Eliminar esta publicación? Ya no aparecerá en el catálogo.
          </T>
          <Row style={{ marginTop: 5 }}>
            <Btn
              outline
              color={C.muted}
              style={{ flex: 1 }}
              onPress={() => setConfirmingDelete(false)}
              disabled={deleting}
            >
              Cancelar
            </Btn>
            <Btn
              color="#b42318"
              style={{ flex: 1, marginLeft: 8 }}
              onPress={confirmDelete}
              disabled={deleting}
            >
              {deleting ? 'Eliminando…' : 'Confirmar eliminación'}
            </Btn>
          </Row>
        </>
      ) : (
        <Btn
          outline
          color="#b42318"
          onPress={() => setConfirmingDelete(true)}
          disabled={deleting}
          style={{ marginTop: 8 }}
        >
          Eliminar mi publicación
        </Btn>
      )}
    </Card>
  );
}

function ProfileStat({ value, label }) {
  return (
    <T size={12} color="white" style={{ flex: 1, textAlign: 'center' }}>
      <T size={21} bold color="white">
        {value}
      </T>
      {'\n'}
      {label}
    </T>
  );
}
