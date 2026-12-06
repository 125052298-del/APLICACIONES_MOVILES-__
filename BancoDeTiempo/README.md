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
- Detalle de servicio con opiniones reales, disponibilidad y restricciones de créditos. La solicitud guarda fecha/hora propuesta y mensaje inicial junto con la reserva; el tutor puede aceptar o rechazar y el rechazo devuelve los créditos.
- Confirmación de sesiones y transferencia de créditos al tutor.
- Chat persistente por intercambio y reseña de 1 a 5 estrellas únicamente por quien solicitó, después de completar la sesión. Las reseñas pueden actualizarse y aparecen en el detalle del servicio.
- Perfil, saldo y sesión persistidos localmente. El monedero deriva su actividad de solicitudes reales; las notificaciones muestran el estado actual de esos intercambios.
- Ajustes para actualizar nombre, correo y contraseña con verificación de contraseña actual. La recuperación por correo no está disponible porque no hay servidor de identidad; la pantalla de recuperación lo indica sin fingir que envía mensajes.
- Habilidades y horarios disponibles guardados en SQLite y editables por su propietario. El horario puede configurarse al publicar o desde el perfil.
- Veintiocho cursos iniciales con imágenes, organizados por categorías, con búsqueda y favoritos. La migración v7 agrega doce cursos a instalaciones existentes sin duplicar los ya sembrados. La pestaña **Catálogo** muestra todos los cursos activos y también los servicios de la comunidad.
- Las cuentas normales pueden publicar cursos con título, categoría, descripción, duración, nivel, modalidad e imagen opcional. El instructor se toma del nombre de la cuenta; los cursos se guardan en SQLite y aparecen en Catálogo y en “Mis cursos publicados” con la misma tarjeta que los cursos iniciales.
- Detalle de cada curso disponible al pulsar su tarjeta desde Catálogo, favoritos o el perfil. Inicio conserva el acceso a explorar cursos sin mostrar tarjetas de cursos al final de la pantalla. El botón de regreso conserva la pantalla de origen y usa el catálogo como alternativa al abrir un enlace directo. El perfil muestra los cursos favoritos y creados por la cuenta, permite abrir sus detalles y eliminar únicamente los propios. También muestra los servicios publicados por la cuenta normal y permite retirarlos del catálogo, conservando el historial si ya tuvieron intercambios.
- Las calificaciones de 1 a 5 estrellas y los comentarios de cursos se guardan en SQLite y aparecen en el detalle y el catálogo. Cada cuenta puede actualizar su calificación y publicar comentarios con su nombre; solo cuentas de la misma instalación ven las aportaciones entre sí. No se inventan comentarios de demostración.
- Acceso de administrador disponible desde la pantalla inicial: permite crear el primer administrador si no existe o iniciar sesión con las credenciales del administrador existente.
- El registro permite elegir entre usuario y administrador. Por seguridad, solo se permite crear el primer administrador de la instalación; después, la opción de administrador queda reservada al inicio de sesión.
- Al iniciar sesión se elige Usuario o Administrador; la selección debe coincidir con el rol guardado en SQLite y determina la vista de destino.
- La barra inferior permanece visible en todas las pantallas. Invitados y usuarios ven Inicio, Catálogo, Publicar, Intercambios y Perfil; Publicar e Intercambios piden iniciar sesión. Administradores ven su navegación de gestión.
- Panel administrador para agregar categorías y cursos sin títulos duplicados, revisar y filtrar el catálogo, y moderar cualquier curso. La pantalla Gestión de usuarios permite buscar cuentas y suspender o reactivar usuarios normales; las cuentas admin no se pueden suspender desde ahí.
- Métricas y reportes del panel consultan SQLite y están protegidos para administradores. Los reportes filtran por fechas y módulo, y se exportan como CSV (descarga en web; compartir texto CSV en móvil).
- Visor aislado disponible en `/ui-preview` con todos los componentes de pantalla de `screens/` (28 entradas, con Perfil separado para usuario y administrador). Permite recorrerlos sin iniciar sesión y usa datos de muestra en memoria; los prototipos visuales no ejecutan operaciones ni escriben en la base real.
- Navegación inferior con Expo Router.

La primera cuenta administradora se crea desde el registro cuando aún no existe; después, el rol admin no se puede autoasignar. No hay un correo ni una contraseña de administrador predeterminados: al crear la primera cuenta admin, quien la registra elige esas credenciales. Las imágenes de muestra se descargan desde Unsplash y requieren Internet; si una imagen no carga, se muestra un ícono de respaldo. Los créditos y cuentas son propios de cada instalación; esta aplicación no sincroniza datos entre dispositivos. Los datos se guardan localmente y no están cifrados como una base de datos del sistema bancario.

## Probar roles y administración

1. En una instalación sin administrador, abre **Crear una cuenta nueva**, selecciona **Administrador** y completa nombre, correo y contraseña. El primer admin será autenticado y llegará al panel.
2. Desde el panel, crea una categoría o curso y abre **Gestionar usuarios** para buscar una cuenta normal y suspenderla/reactivarla. Una cuenta suspendida no puede iniciar sesión ni ejecutar operaciones SQLite protegidas.
3. Cierra sesión, registra una cuenta como **Usuario**, elige **Usuario** en el login y verifica que llega a la navegación normal. Para admin, elige **Administrador**; la cuenta debe tener ese rol en SQLite.
4. Usa `/ui-preview` para inspeccionar interfaces sin modificar los datos guardados.
5. Para probar intercambios, crea un usuario que publique un servicio y otro usuario que lo solicite desde Catálogo. Propón una fecha futura; luego acepta/rechaza como tutor, abre el chat, completa la sesión y guarda una reseña como solicitante.
