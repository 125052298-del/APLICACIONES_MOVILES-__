# Banco de Tiempo

Aplicación Expo con navegación mediante Expo Router y persistencia local en SQLite. No requiere servidor, conexión a Internet, PHP, MySQL ni XAMPP.

## Ejecutar

Desde esta carpeta:

```powershell
npm install
npm start
```

Para abrir la versión web:

```powershell
npm run web
```

La base `banco-de-tiempo.db` se crea o actualiza automáticamente al iniciar. SQLite conserva las cuentas, servicios, cursos, favoritos, solicitudes, créditos y la sesión en el dispositivo. En web, los datos quedan en el almacenamiento del navegador y no se comparten con el dispositivo móvil.

## Funciones

- Registro e inicio de sesión local; cada cuenta nueva recibe 5 créditos.
- Publicación y búsqueda de servicios por categoría.
- Solicitudes con reserva de créditos, aceptación o rechazo y devolución automática cuando se rechaza.
- Confirmación de sesiones y transferencia de créditos al tutor.
- Perfil, saldo y sesión persistidos localmente.
- Seis cursos iniciales con imágenes, organizados por categorías, con búsqueda y favoritos.
- Opción para crear el administrador inicial dentro del formulario normal de registro; solo aparece si no existe uno.
- Panel administrador para agregar categorías y cursos, con imagen HTTPS opcional.
- Navegación inferior con Expo Router.

La primera cuenta administradora se crea una sola vez desde el selector de tipo de cuenta en el registro; después, su panel permite agregar categorías y cursos. Las imágenes de muestra se descargan desde Unsplash y requieren Internet; si una imagen no carga, se muestra un ícono de respaldo. Los créditos y cuentas son propios de cada instalación; esta aplicación no sincroniza datos entre dispositivos. Los datos se guardan localmente y no están cifrados como una base de datos del sistema bancario.
