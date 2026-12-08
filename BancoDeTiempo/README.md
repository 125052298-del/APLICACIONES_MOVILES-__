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

El sistema tiene dos roles de cuenta: `USUARIO` y `ADMIN`. Los usuarios acceden a cursos, servicios e intercambios; los administradores llegan al panel administrativo. Las rutas y las operaciones de escritura vuelven a validar la sesión y el rol en la capa SQLite. El modo invitado solo permite explorar.

Los cursos nuevos guardan el identificador de su creador en `courses.created_by`. Los cursos publicados por usuarios normales aparecen en “Mis cursos publicados” de su perfil. Al actualizar una base existente, la migración agrega esa relación si falta, sin borrar cursos ni asignar los cursos antiguos cuyo creador no se puede determinar con seguridad.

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
- Las cuentas normales pueden publicar cursos con título, categoría, descripción, temario, duración, nivel, modalidad e imagen opcional. El instructor se toma del nombre de la cuenta; los cursos se guardan en SQLite y aparecen en Catálogo y en “Mis cursos publicados” con la misma tarjeta que los cursos iniciales.
- Al inscribirse a un curso se descuentan sus horas del saldo en una transacción SQLite; cuando hay instructor vinculado, recibe los créditos. Se impiden inscripciones repetidas, del creador y con saldo insuficiente, y el monedero registra el movimiento.
- Detalle de cada curso disponible al pulsar su tarjeta desde Inicio, Catálogo, favoritos o el perfil. Inicio conserva su diseño original y muestra cursos disponibles. El botón de regreso conserva la pantalla de origen y usa el catálogo como alternativa al abrir un enlace directo. El perfil de usuario muestra sus cursos favoritos y publicados, permite abrir sus detalles y eliminar únicamente los propios. Los administradores no ven ni gestionan favoritos o cursos personales desde el perfil. También muestra los servicios publicados por la cuenta normal y permite retirarlos del catálogo, conservando el historial si ya tuvieron intercambios.
- Las calificaciones de 1 a 5 estrellas y los comentarios de cursos se guardan en SQLite y aparecen en el detalle y el catálogo. Cada cuenta puede actualizar su calificación y publicar comentarios con su nombre; solo cuentas de la misma instalación ven las aportaciones entre sí. Algunos cursos iniciales incluyen calificaciones y opiniones de demostración, identificadas como tales.
- Durante el registro solo se crean cuentas `USUARIO`. El acceso `ADMIN` queda reservado para las cuentas administradoras de demostración o para la asignación controlada desde Gestión de usuarios, que protege la última cuenta administradora activa.
- Al iniciar sesión se elige Usuario o Administrador; la selección debe coincidir con el rol guardado en SQLite y determina la vista de destino.
- La barra inferior permanece visible en todas las pantallas. Invitados y usuarios ven Inicio, Catálogo, Publicar, Intercambios y Perfil; Publicar e Intercambios piden iniciar sesión. Administradores ven su navegación de gestión.
- Panel administrador para crear, renombrar y eliminar categorías (si no tienen cursos o servicios asociados) y publicar cursos sin títulos duplicados. El panel ya no muestra la lista del catálogo; el acceso al catálogo es una pantalla separada. Gestión de usuarios permite buscar cuentas, suspender o reactivar usuarios, y asignar o retirar el rol de administrador.
- Métricas y reportes del panel consultan SQLite y están protegidos para administradores. Incluyen actividad de servicios, inscripciones y créditos de cursos; los reportes filtran por fechas y módulo, y se exportan como CSV (descarga en web; compartir texto CSV en móvil).
- Visor aislado disponible en `/ui-preview` con las interfaces de `screens/`. Permite recorrerlas sin iniciar sesión ni inicializar o consultar SQLite; usa datos de muestra en memoria y no ejecuta operaciones reales.
- Navegación inferior con Expo Router.

La base incluye cuentas, cursos, servicios y solicitudes ficticias para demostración. Las credenciales de abajo son todas las cuentas demo sembradas por la aplicación y son públicas solo para pruebas locales; no las reutilices ni las uses para datos reales. Las cuentas creadas manualmente no pueden documentarse aquí porque sus credenciales las define cada usuario. Cada dispositivo/navegador tiene su propia base.

| Nombre | Rol | Correo | Contraseña |
| --- | --- | --- | --- |
| Admin Central | Administrador | `admin.central@example.test` | `TiempoDemo2026!` |
| Admin Secundario | Administrador | `admin.secundario@example.test` | `TiempoDemo2026!` |
| Carlos Mendoza | Usuario | `carlos.mendoza@example.test` | `TiempoDemo2026!` |
| Ana Ruiz | Usuario | `ana.ruiz@example.test` | `TiempoDemo2026!` |
| Pablo Ríos | Usuario | `pablo.rios@example.test` | `TiempoDemo2026!` |
| Sofía López | Usuario | `sofia.lopez@example.test` | `TiempoDemo2026!` |
| Valeria Cruz | Usuario | `valeria.cruz@example.test` | `TiempoDemo2026!` |

El icono usado para el APK se configura en `app.json` con `assets/icon2.jpeg`. Para que el cambio aparezca en el APK es necesario crear una nueva compilación.

Las imágenes de muestra se descargan desde Unsplash y requieren Internet; si una imagen no carga, se muestra un ícono de respaldo. Los créditos y cuentas son propios de cada instalación; esta aplicación no sincroniza datos entre dispositivos. Los datos se guardan localmente y no están cifrados como una base de datos del sistema bancario.

## Probar roles y administración

1. Inicia sesión con cualquiera de las cuentas de prueba y usa **Gestión de usuarios** para otorgar o retirar permisos de administrador; la última cuenta admin activa no se puede degradar.
2. Desde el panel, prueba el alta/edición/eliminación de categorías y los reportes. Las categorías con cursos o servicios asociados no se eliminan.
3. Usa `/ui-preview` para inspeccionar interfaces sin iniciar sesión ni modificar datos.
4. Para probar un curso, inicia sesión como usuario y pulsa **Tomar curso**. Comprueba el cargo en el monedero y, si aplica, el abono al instructor.
5. Para probar un intercambio, usa un usuario que publique un servicio y otro que lo solicite desde Catálogo. Propón fecha y hora; luego acepta o rechaza como tutor, abre el chat, completa la sesión y guarda una reseña como solicitante.
