import React from 'react';
import { Page, T, Card, Btn, Heading, C } from '../components/UI';

export default function RecuperarPasswordScreen({ onLogin }) {
  return (
    <Page>
      <Heading right="Seguridad">Recuperar contraseña</Heading>
      <Card>
        <T bold>Cuenta local</T>
        <T color={C.muted} style={{ marginTop: 8 }}>
          Esta aplicación guarda las cuentas únicamente en este dispositivo y no tiene un servicio de correo para restablecer contraseñas.
        </T>
        <T color={C.muted} style={{ marginTop: 8 }}>
          Si todavía puedes iniciar sesión, cambia tu contraseña desde Ajustes de cuenta. Si la olvidaste, no es posible verificar tu identidad ni recuperar la cuenta de forma segura desde esta pantalla.
        </T>
      </Card>
      <Btn onPress={onLogin}>Volver al inicio de sesión</Btn>
    </Page>
  );
}
