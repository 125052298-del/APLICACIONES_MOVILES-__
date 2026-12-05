# Banco de Tiempo

Aplicación Expo con navegación mediante Expo Router y persistencia local en SQLite. No requiere servidor, conexión a Internet, PHP, MySQL ni XAMPP.

## Ejecutar

### Requisitos

- Git.
- Node.js LTS (incluye npm).
- Para usar un teléfono Android o iPhone: instala Expo Go en el dispositivo y conéctalo a la misma red Wi-Fi que la computadora.

### Descargar e instalar

En PowerShell, ejecuta:

```powershell
git clone https://github.com/125052298-del/APLICACIONES_MOVILES-__.git
Set-Location .\APLICACIONES_MOVILES-__\BancoDeTiempo
npm ci
npm start
```

Cuando aparezca el código QR, escanéalo desde Expo Go. Para iniciar la versión web:

```powershell
npm run web
```

Para abrir en un emulador Android configurado con Android Studio:

```powershell
npm run android
```

La base `banco-de-tiempo.db` se crea o actualiza automáticamente al iniciar. SQLite conserva las cuentas, servicios, cursos, favoritos, solicitudes, créditos y la sesión en el dispositivo. En web, los datos quedan en el almacenamiento del navegador y no se comparten con el dispositivo móvil.

## Roles y cursos creados

El sistema tiene dos roles de cuenta: `USUARIO` y `ADMIN`. Los usuarios acceden a las pestañas de servicios e intercambios; los administradores llegan al panel administrativo. Las rutas y las operaciones de escritura vuelven a validar la sesión y el rol en la capa SQLite. El modo invitado solo permite explorar.

Los cursos nuevos guardan el identificador de su creador en `courses.created_by` y aparecen en “Mis cursos publicados” del perfil de esa cuenta. Al actualizar una base existente, la migración agrega esa relación si falta, sin borrar cursos ni asignar los cursos antiguos cuyo creador no se puede determinar con seguridad.

## Funciones

- Registro e inicio de sesión local; cada cuenta nueva recibe 5 créditos.
- Publicación y búsqueda de servicios por categoría.
- Solicitudes con reserva de créditos, aceptación o rechazo y devolución automática cuando se rechaza.
- Confirmación de sesiones y transferencia de créditos al tutor.
- Perfil, saldo y sesión persistidos localmente.
- Dieciséis cursos iniciales con imágenes, organizados por categorías, con búsqueda y favoritos.
- Detalle de cada curso disponible al pulsar su tarjeta desde inicio, el catálogo, favoritos o el perfil. El botón de regreso conserva la pantalla de origen y usa el catálogo como alternativa al abrir un enlace directo. El perfil muestra los cursos favoritos y publicados por la cuenta, permite abrir sus detalles y eliminar únicamente los propios; los cursos agregados quedan visibles para las cuentas de la misma instalación.
- Acceso de administrador disponible desde la pantalla inicial: permite crear el primer administrador si no existe o iniciar sesión con las credenciales del administrador existente.
- Panel administrador para agregar categorías y cursos sin títulos duplicados, revisar y filtrar cursos propios y de la comunidad, y borrar únicamente los cursos propios. Permite elegir una foto del dispositivo o pegar una URL HTTPS.
- Navegación inferior con Expo Router.

La primera cuenta administradora se crea desde el acceso de administrador cuando aún no existe; después, ese acceso sirve para iniciar sesión, no para crear administradores adicionales. El panel del administrador permite agregar categorías y cursos. Las imágenes de muestra se descargan desde Unsplash y requieren Internet; si una imagen no carga, se muestra un ícono de respaldo. Los créditos y cuentas son propios de cada instalación; esta aplicación no sincroniza datos entre dispositivos. Los datos se guardan localmente y no están cifrados como una base de datos del sistema bancario.
