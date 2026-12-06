import React from 'react';
import { Page, T, Card, Btn, Heading, C, Input } from '../components/UI';

export default function AjustesPerfilScreen({
  name = '',
  email = '',
  currentPassword = '',
  newPassword = '',
  busy = false,
  feedback,
  onChangeName,
  onChangeEmail,
  onChangeCurrentPassword,
  onChangeNewPassword,
  onSubmit,
  onLogout,
  onBack,
}) {
  return (
    <Page>
      <Btn outline color={C.blue} onPress={onBack}>Volver al perfil</Btn>
      <Heading right="Cuenta">Ajustes de cuenta</Heading>
      {feedback ? (
        <Card>
          <T color={feedback.type === 'error' ? '#b42318' : C.green}>{feedback.text}</T>
        </Card>
      ) : null}
      <Card>
        <T bold style={{ marginBottom: 8 }}>Editar perfil</T>
        <Input
          value={name}
          onChangeText={onChangeName}
          placeholder="Nombre completo"
          maxLength={100}
        />
        <Input
          value={email}
          onChangeText={onChangeEmail}
          placeholder="Correo electrónico"
          autoCapitalize="none"
          keyboardType="email-address"
          maxLength={254}
        />
      </Card>
      <Card>
        <T bold>Cambiar contraseña</T>
        <T size={12} color={C.muted} style={{ marginTop: 4 }}>
          Deja estos campos vacíos si no deseas cambiarla.
        </T>
        <Input
          value={currentPassword}
          onChangeText={onChangeCurrentPassword}
          placeholder="Contraseña actual"
          secureTextEntry
          maxLength={128}
        />
        <Input
          value={newPassword}
          onChangeText={onChangeNewPassword}
          placeholder="Nueva contraseña (mínimo 8 caracteres)"
          secureTextEntry
          maxLength={128}
        />
        <Btn onPress={onSubmit} disabled={busy}>
          {busy ? 'Guardando...' : 'Guardar cambios'}
        </Btn>
      </Card>
      <Card>
        <T bold>Privacidad y avisos</T>
        <T size={13} color={C.muted} style={{ marginTop: 5 }}>
          Esta versión guarda sesión y actividad localmente. No tiene autenticación biométrica ni notificaciones push.
        </T>
      </Card>
      <Btn outline color="#b42318" onPress={onLogout} disabled={busy}>
        Cerrar sesión
      </Btn>
    </Page>
  );
}
