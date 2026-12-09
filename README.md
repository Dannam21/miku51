# MIKU51 Business

La rama `develop` integra el frontend de los Issues #1 a #12. Usa React, TypeScript, Vite, React Router y Tailwind CSS. Reportes carga jsPDF y jspdf-autotable al exportar. Las versiones se fijan en `package-lock.json`.

## Ejecución local

Usa Node.js 20.19 o Node.js 22.12 en adelante y npm. Detén cualquier servidor Vite del proyecto antes de instalar dependencias.

```sh
npm ci
npm run dev
```

Abre `http://localhost:5173/`. Conserva el mismo origen durante las pruebas para acceder a los datos guardados. Ejecuta `npm run lint` y `npm run build` para verificar los cambios. `npm run preview` sirve el build generado.

## Arquitectura y módulos

`main.tsx` monta un único `AuthProvider`. `App.tsx` tiene un único `BrowserRouter`, con rutas públicas para `/login`, `/register` y `/forgot-password`. `AdminRoutes` agrupa las rutas privadas bajo `ProtectedRoute` y un único `AdminLayout`. `RoleGuard` y el Sidebar usan las reglas declaradas en `adminAccess.ts` y `config/permissions.ts`. Las rutas inexistentes tienen una pantalla propia.

| Estado | Rutas |
| --- | --- |
| Disponible | `/ventas`, `/costos`, `/reportes`, `/equipo` |
| En preparación | `/`, `/carta`, `/inventario`, `/inventario/stock`, `/inventario/compras`, `/inventario/mermas`, `/inventario/conteo`, `/agentes`, `/configuracion` |
| Solo desarrollo | `/dev/auth-preview` y sus rutas de prueba |

El Header obtiene de la sesión el usuario, el rol, el restaurante y la sucursal. El menú abre el modal compartido de cierre de sesión. La sucursal elegida en el selector se conserva mientras el Header de esa sesión está montado. Aún es una preferencia de presentación, ya que los movimientos simulados carecen de identificador de sucursal.

### Datos ficticios y alcance

- Ventas, Costos, Reportes y las notificaciones de ejemplo pertenecen al restaurante de demostración. Los restaurantes nuevos muestran estados vacíos en esos módulos. Las notificaciones se filtran por permiso y su lectura se guarda por restaurante y usuario. El estado de lectura anterior se conserva para Lucía, que era la identidad fija del Header.
- Ventas y Reportes de ventas usan generadores y coberturas diferentes. Las órdenes de Ventas representan operaciones completadas y Reportes simula también cancelaciones. Sus totales pueden diferir. Costos y Reportes de rentabilidad comparten fórmulas y umbrales, y conservan sus recetas, precios y fechas de corte originales.
- Equipo guarda un directorio por restaurante y conserva la clave histórica `miku51.team.v1` para la demostración. El propietario nuevo aparece en su propio directorio con su ID autenticado. El administrador actual tiene protegidos su rol y estado. Los registros del directorio representan perfiles del personal e incluyen roles y estados simulados independientes de las credenciales.

Los próximos Issues pueden unificar las fuentes transaccionales, asociar movimientos a sucursales, completar los módulos pendientes y conectar las altas y bajas de Equipo con credenciales administradas por el servidor.

## Autenticación simulada • Issue #2

`AuthProvider` mantiene la sesión en React y `useAuth()` la consulta. `authService` valida las credenciales y resuelve el usuario y el restaurante desde los datos ficticios de `src/mocks/auth.ts` o las cuentas registradas en este navegador. `authStorage` conserva el identificador de la sesión. Los contratos `User`, `Restaurant`, `RestaurantBranch`, `AuthSession` y `AuthContextValue` están en `src/types/auth.ts`. `UserRole` usa `Admin`, `Waiter` y `Kitchen` como identificadores, con etiquetas visibles en `userRoleLabels`.

### Cuentas de demostración

La contraseña pública de estas cuatro cuentas ficticias es `Miku51-Demo!`.

| Correo | Identificador | Rol | Estado |
| --- | --- | --- | --- |
| `lucia@example.test` | `staff-001` | Administrador | Activo |
| `camila@example.test` | `staff-003` | Mesero | Activo |
| `mateo@example.test` | `staff-002` | Cocina | Activo |
| `andres@example.test` | `staff-006` | Cocina | Inactivo |

### Proveedor, hook y errores

El punto de entrada envuelve `App` en el proveedor dentro de `StrictMode`.

```tsx
<AuthProvider>
  <App />
</AuthProvider>
```

Dentro del proveedor, un consumidor puede llamar a `login` y presentar el mensaje de un `AuthError` en el formulario que lo invoca.

```tsx
const { user, restaurant, session, isAuthenticated, isLoading, login, logout } = useAuth()
const signedIn = await login({ email, password })
```

`login` rechaza su promesa con `AuthError` y un `code` (`missing-fields`, `invalid-credentials`, `inactive-user`, `invalid-session` o `storage`). `isLoading` indica la restauración inicial. El formulario controla el envío mientras espera `login`. `useAuth()` produce un error descriptivo si falta el proveedor.

### Persistencia y modo demo

`miku51.auth.session.v1` guarda solo `{ "userId": "staff-001" }`. En la restauración se revalidan la estructura, la existencia y el estado del usuario, el restaurante y la sucursal. Los registros inválidos se descartan. Si el almacenamiento queda bloqueado, la sesión iniciada en la página vive en la memoria del proveedor.

Las rutas públicas permanecen disponibles con una sesión vacía. Para activar explícitamente el arranque con el administrador ficticio durante el desarrollo, se puede montar `<AuthProvider demo>`. El valor se lee al montar y la opción está desactivada en `main.tsx`. `logout()` borra la clave de sesión y registra `miku51.auth.demo-disabled.v1` para que el modo demo no inicie otra sesión tras la recarga. El login mediante credenciales sigue disponible. Se conservan las claves de los demás módulos.

### Seguridad y migración

El usuario guardado y las credenciales ficticias son datos de demostración modificables desde el navegador. Para producción, el backend debe verificar identidad y permisos, administrar una sesión segura y validar cada operación. La migración sustituirá el servicio simulado y su almacenamiento por el cliente de ese backend, manteniendo el contrato que consumen los componentes. El proveedor sincroniza los cambios de sesión entre pestañas del mismo origen mediante los eventos de almacenamiento.

## Inicio de sesión • Issue #1

La pantalla pública está en `/login`. `/` es el inicio privado. `LoginPage` consulta `useAuth()` en el proveedor existente. `LoginForm` valida el correo y la contraseña antes de invocar `await login({ email, password })`, controla el envío en curso y traduce los errores a mensajes en español. `PasswordInput` permite alternar la visibilidad de la contraseña. `AuthLayout` reúne el fondo, la tarjeta y el logo que comparten Login y Register.

El diseño utiliza el logo oficial de `public/assets/branding/logo-miku51.png` y el fondo de `public/assets/auth/login-background.webp`. En desarrollo, el panel **Acceso de demostración** permite completar el formulario con las credenciales de los roles activos descritos arriba.

Durante la restauración se muestra un estado de carga. Al autenticar, los tres roles activos llegan a su destino autorizado o a Inicio. Cerrar sesión devuelve el foco al correo.

- **#5.** El enlace **¿Olvidaste tu contraseña?** abre la recuperación simulada en `/forgot-password`.

## Registro de restaurante • Issue #4

`/register` permite que el propietario cree su cuenta y su restaurante. Reutiliza `AuthLayout`, `PasswordInput`, el marco, el logo, el fondo andino y los estilos de Login. El menú **Regístrate** de Login abre Register con React Router y el enlace **Iniciar sesión** permite volver.

- **Administrador.** Nombre completo, correo, teléfono peruano, contraseña de al menos ocho caracteres y confirmación obligatorios. Se normalizan el correo, los espacios en el nombre y los separadores del teléfono, que se guarda con `+51`. El correo debe tener formato válido y ser único, incluidas las cuentas de demostración.
- **Restaurante.** Nombre, tipo y dirección obligatorios. **Otro** requiere especificar el tipo. El RUC es opcional y, cuando se ingresa, se verifica únicamente que tenga once dígitos.

`useAuth().register(data)` usa el proveedor y servicio existentes, valida los datos y crea identificadores independientes para el usuario, el restaurante y su sucursal principal. El usuario se vincula a esa sucursal como `Admin` activo. La confirmación muestra el nombre del propietario, su restaurante y el rol **Administrador**. **Ir a iniciar sesión** vuelve a `/login`, donde se autentica con las credenciales que eligió. El registro no abre una sesión automáticamente.

El registro persiste en `miku51.auth.registrations.v1` y guarda al usuario, su restaurante y la sucursal en una sola escritura. El servicio verifica el correo antes de guardar y usa Web Locks para coordinar escrituras entre pestañas cuando el navegador admite esa API. Si el almacenamiento falla o los datos guardados están dañados, el formulario comunica el error y conserva los datos ingresados. El registro previo queda intacto. La clave `miku51.auth.session.v1` continúa guardando solo el identificador del usuario.

Web Crypto deriva el verificador de la contraseña con PBKDF2-HMAC-SHA-256, 600 000 iteraciones y una sal aleatoria por cuenta. El navegador guarda la sal y el verificador. El flujo requiere un contexto seguro, como `localhost`, y las cuentas solo están disponibles en el almacenamiento de ese origen y perfil. Es una simulación frontend. Los datos locales se pueden modificar desde el navegador y una autenticación de producción requiere validación, autorización y sesiones en el servidor.

## Recuperación de contraseña • Issue #5

`/forgot-password` reúne cuatro pasos en la misma ruta. El usuario solicita un código con su correo, verifica los seis dígitos, elige y confirma una nueva contraseña, y vuelve a Login desde la confirmación. Reutiliza `AuthLayout`, `PasswordInput`, la identidad andina y las reglas de contraseña de Register.

`passwordRecoveryService` normaliza el correo y genera el código con Web Crypto. La respuesta pública es genérica. En desarrollo el panel **Código de demostración** permite leer el código para una cuenta activa. La simulación no envía correos. El build de producción muestra un aviso de indisponibilidad porque todavía no existe un canal de entrega.

El desafío vive en memoria y caduca a los cinco minutos. El reenvío se habilita a los 60 segundos, genera un código distinto e invalida el anterior. Cada desafío permite hasta cinco intentos incorrectos. Después de verificar el código, la autorización dura cinco minutos y se consume al guardar la contraseña. Cambiar de correo o volver al inicio invalida el desafío. Una recarga reinicia el flujo con un aviso, ya que `sessionStorage` solo guarda una marca temporal sin el correo ni el código.

El cambio deriva un nuevo verificador PBKDF2 con una sal nueva. Para cuentas registradas, actualiza únicamente el verificador guardado en `miku51.auth.registrations.v1`. Para cuentas de demostración activas, guarda el verificador por usuario en `miku51.auth.demo-passwords.v1` y conserva los datos originales. Las cuentas inactivas quedan excluidas. Una escritura fallida conserva las credenciales anteriores y permite reintentar mientras la autorización siga vigente. Cambiar la contraseña no abre una sesión automáticamente.

Para restaurar únicamente las contraseñas ficticias originales, elimina la clave `miku51.auth.demo-passwords.v1` desde el almacenamiento local del origen en las herramientas del navegador. Las cuentas registradas y la clave de sesión se conservan.

Los controles del navegador son parte de la simulación. La versión de producción requiere un servidor responsable de la identidad, la entrega de códigos, las expiraciones, los límites de intentos, las autorizaciones de un solo uso, la actualización de credenciales y la revocación de sesiones.

## Protección de rutas y cierre de sesión • Issue #3

El objetivo original es impedir que alguien sin sesión acceda al panel y permitir cerrar sesión. En esta rama, la matriz de permisos, la pantalla de acceso restringido, el modal y la vista de pruebas permiten verificar el comportamiento del panel integrado.

- `ProtectedRoute` consulta `useAuth()`. Durante la restauración muestra **Verificando tu sesión…**. Con una sesión activa monta el contenido o un `Outlet`. Si falta la sesión, reemplaza la entrada del historial con `/login` y conserva la ruta solicitada en el estado de React Router.
- `RoleGuard` consulta el rol de la sesión y verifica el permiso del módulo y la acción. Ante una denegación, `AccessDeniedPage` conserva la sesión y ofrece una ruta inicial autorizada. Un rol desconocido carece de permisos.
- `LoginPage` resuelve el retorno con una lista de rutas internas disponibles y autorizadas. Conserva la búsqueda y el fragmento de una ruta válida. Si se solicitó una ruta desconocida, externa o restringida, elige la primera entrada autorizada. Login directo abre Inicio cuando está autorizado.
- `LogoutDialog` usa el diálogo modal nativo y sitúa el foco inicial en **Cancelar**. Escape, Cancelar y el botón de cierre devuelven el foco al disparador. Confirmar llama a `useAuth().logout()` una vez y reemplaza la entrada actual con `/login`.

### Matriz provisional

**Lectura** incluye entrar y consultar. **Gestión** incluye además crear, editar y eliminar cuando el módulo ofrezca esas operaciones. La autorización se consulta en `src/config/permissions.ts`.

| Módulo | Administrador | Mesero | Cocina |
| --- | --- | --- | --- |
| Inicio | Lectura | Lectura | Lectura |
| Ventas | Gestión | Lectura | Restringido |
| Carta | Gestión | Lectura | Lectura |
| Inventario | Gestión | Restringido | Restringido |
| Costos | Gestión | Restringido | Restringido |
| Reportes | Gestión | Restringido | Restringido |
| Equipo | Gestión | Restringido | Restringido |
| Agentes | Gestión | Restringido | Restringido |
| Configuración | Gestión | Restringido | Restringido |

### Pruebas locales y persistencia

Abre `http://127.0.0.1:5173/dev/auth-preview` en desarrollo. La vista utiliza el usuario, restaurante y sucursal de la sesión. Inicio y Carta están abiertos a los tres roles. Ventas admite a Administrador y Mesero. Administración exige el permiso de edición de Equipo. Las cuentas ficticias activas y su contraseña inicial están en la sección de autenticación anterior. También puedes probar con una cuenta de Register o con una contraseña obtenida mediante Forgot Password.

La sesión sigue persistiendo solo `userId` en `miku51.auth.session.v1`. El cierre elimina esa entrada y conserva la marca existente que impide reiniciar una sesión ficticia. Las cuentas registradas, sus restaurantes y sucursales, los verificadores de contraseña y los datos independientes permanecen almacenados. Las pestañas del mismo origen restauran o invalidan su sesión cuando cambia esa entrada. Con el almacenamiento bloqueado, la sincronización entre pestañas y la persistencia dependen de las capacidades del navegador.

La vista de pruebas está excluida del build de producción. Login, Register y Forgot Password siguen siendo públicos. Estos controles son una simulación frontend. El servidor deberá verificar la identidad, la sesión, el restaurante, el rol y el permiso de cada operación.
