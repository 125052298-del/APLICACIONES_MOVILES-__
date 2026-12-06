import React, { useState } from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Page, T, Card, Btn, Chips, Input, C } from '../components/UI';

export default function LoginScreen({
  onSubmit,
  onGuest,
  onForgotPassword,
  canRegisterAdmin = false,
  busy,
  error,
}) {
  const [registering, setRegistering] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [creatingAdmin, setCreatingAdmin] = useState(false);
  const [adminLogin, setAdminLogin] = useState(false);

  function submit() {
    onSubmit({
      mode: registering ? 'register' : 'login',
      name,
      email,
      password,
      passwordConfirmation,
      isAdmin: registering ? creatingAdmin : adminLogin,
    });
  }

  return (
    <Page>
      <Card style={{ backgroundColor: C.blue, padding: 24, marginTop: 16 }}>
        <View
          accessible
          accessibilityLabel="Logo de Banco de Tiempo"
          style={{ flexDirection: 'row', alignItems: 'center' }}
        >
          <View
            style={{
              width: 58,
              height: 58,
              borderRadius: 18,
              backgroundColor: 'white',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="time-outline" size={37} color={C.blue} />
            <View
              style={{
                position: 'absolute',
                right: -5,
                bottom: -4,
                width: 24,
                height: 24,
                borderRadius: 12,
                backgroundColor: C.green,
                borderWidth: 2,
                borderColor: C.blue,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="swap-horizontal" size={14} color="white" />
            </View>
          </View>
          <View style={{ marginLeft: 14, flex: 1 }}>
            <T color="white" bold size={20}>Banco de Tiempo</T>
            <T color="#dce8ff" size={13}>y Talento Universitario</T>
          </View>
        </View>
        <T color="white" size={25} bold style={{ marginTop: 20 }}>
          Tu tiempo vale. Tu talento enseña.
        </T>
        <T color="white" style={{ marginTop: 8 }}>
          Comparte lo que sabes y aprende de tu comunidad. 1 hora = 1 crédito.
        </T>
      </Card>
      <Card>
        <T size={21} bold style={{ marginBottom: 8 }}>
          {registering
            ? 'Crear cuenta'
            : adminLogin
              ? 'Acceso de administrador'
              : 'Iniciar sesión'}
        </T>
        {!registering ? (
          <>
            <T bold style={{ marginBottom: 4 }}>Tipo de acceso</T>
            <Chips
              items={['Usuario', 'Administrador']}
              selected={adminLogin ? 1 : 0}
              color={C.blue}
              onSelect={(index) => setAdminLogin(index === 1)}
            />
            <T size={12} color={C.muted} style={{ marginBottom: 8 }}>
              {adminLogin
                ? canRegisterAdmin === true
                  ? 'Aún no hay administrador. Registra primero una cuenta nueva con el rol Administrador.'
                  : 'Inicia sesión con el correo y contraseña de tu cuenta administradora.'
                : 'Inicia sesión con tu cuenta de usuario normal.'}
            </T>
          </>
        ) : null}
        {registering && (
          <Input
            placeholder="Nombre completo"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            accessibilityLabel="Nombre completo"
          />
        )}
        {registering ? (
          <>
            <T bold style={{ marginBottom: 4 }}>Tipo de cuenta</T>
            <Chips
              items={['Usuario', 'Administrador']}
              selected={creatingAdmin ? 1 : 0}
              color={C.blue}
              onSelect={(index) => {
                setCreatingAdmin(index === 1);
                setAdminLogin(false);
              }}
            />
            {creatingAdmin ? (
              <T size={12} color={C.muted} style={{ marginBottom: 8 }}>
                {canRegisterAdmin === null
                  ? 'Verificando si ya existe un administrador...'
                  : canRegisterAdmin
                    ? 'Solo se permite un administrador inicial. Si este correo ya tiene una cuenta normal, se convertirá al validar su contraseña.'
                    : 'Ya existe un administrador. No es posible registrar otra cuenta administradora.'}
              </T>
            ) : null}
          </>
        ) : null}
        <Input
          placeholder="Correo electrónico"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          accessibilityLabel="Correo electrónico"
        />
        <Input
          placeholder="Contraseña (mínimo 8 caracteres)"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          accessibilityLabel="Contraseña"
        />
        {registering && creatingAdmin ? (
          <Input
            placeholder="Confirmar contraseña"
            value={passwordConfirmation}
            onChangeText={setPasswordConfirmation}
            secureTextEntry
            accessibilityLabel="Confirmar contraseña"
          />
        ) : null}
        {error ? (
          <T color="#b42318" size={13} style={{ marginBottom: 8 }}>
            {error}
          </T>
        ) : null}
        <Btn color={C.blue} onPress={submit} disabled={busy}>
          {busy
            ? 'Procesando...'
            : registering
              ? creatingAdmin
                ? 'Crear administrador'
                : 'Crear cuenta'
              : 'Iniciar sesión'}
        </Btn>
        <Btn
          outline
          color={C.blue}
          onPress={() => {
            setRegistering((current) => !current);
            setCreatingAdmin(false);
            setAdminLogin(false);
            setPasswordConfirmation('');
          }}
          disabled={busy}
        >
          {registering ? 'Ya tengo una cuenta' : 'Crear una cuenta nueva'}
        </Btn>
        {!registering ? (
          <Btn
            outline
            color={C.blue}
            onPress={onForgotPassword}
            disabled={busy}
          >
            ¿Olvidaste la contraseña?
          </Btn>
        ) : null}
      </Card>
      <Btn outline color={C.green} onPress={onGuest} disabled={busy}>
        Explorar servicios como invitado
      </Btn>
      <T size={12} color={C.muted} style={{ textAlign: 'center', marginBottom: 24 }}>
        Al crear una cuenta recibirás 5 créditos iniciales.
      </T>
    </Page>
  );
}
