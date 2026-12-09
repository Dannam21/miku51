# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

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

La aplicación permite navegar con una sesión vacía. Para activar explícitamente el arranque con el administrador ficticio durante el desarrollo, se puede montar `<AuthProvider demo>`. El valor se lee al montar y la opción está desactivada en `main.tsx`. `logout()` borra la clave de sesión y registra `miku51.auth.demo-disabled.v1` para que el modo demo no inicie otra sesión tras la recarga. El login mediante credenciales sigue disponible. Se conservan las claves de los demás módulos.

### Integración posterior

- **#1, Login.** Invocar `await login({ email, password })`, mostrar el `AuthError` y usar `isLoading` durante la restauración inicial.
- **#3, Protección de rutas y logout.** Consultar `isLoading`, `isAuthenticated` y `user.role` en las rutas protegidas. Invocar `logout()` y realizar la redirección según el routing de esa rama.
- **#5, Recuperación.** Incorporar el flujo en su propio servicio cuando corresponda.
- **#7, Routing.** Conservar una sola instancia de `AuthProvider` por encima del árbol de rutas. Los componentes bajo ese árbol acceden a la sesión con `useAuth()`.
- **#8, Header.** Sustituir `demoHeaderSession` por un `HeaderSession` construido desde `useAuth()`. Mapear el nombre a `user.name`, el rol con `userRoleLabels`, las sucursales a `restaurant.branches`, `selectedBranchId` a `session.branch?.id ?? restaurant.mainBranchId` y la acción de salida a `logout`. `UserMenu` calcula las iniciales a partir del nombre. El nombre y la ubicación visibles proceden de la sucursal seleccionada.
- **#12, Equipo.** Sustituir `currentAdminAdapter.ts` por `user.id` y pasar ese identificador como actor a la lógica de cambios de rol y estado. Los cuatro usuarios de Auth ya comparten IDs, roles y estados con los datos ficticios de Equipo. Al incorporar datos reales, ambos módulos deben usar el mismo identificador de personal del backend.

### Seguridad y migración

El usuario guardado y las credenciales ficticias son datos de demostración modificables desde el navegador. Para producción, el backend debe verificar identidad y permisos, administrar una sesión segura y validar cada operación. La migración sustituirá el servicio simulado y su almacenamiento por el cliente de ese backend, manteniendo el contrato que consumen los componentes. El cierre detectado por esta simulación afecta a la instancia actual del proveedor. Otras pestañas reflejan el cambio al recargarse.

## Inicio de sesión • Issue #1

La pantalla pública está en `/login`. En esta rama, `/` abre el Login. `LoginPage` consulta `useAuth()` en el proveedor existente. `LoginForm` valida el correo y la contraseña antes de invocar `await login({ email, password })`, controla el envío en curso y traduce los errores a mensajes en español. `PasswordInput` permite alternar la visibilidad de la contraseña. `AuthLayout` reúne el fondo, la tarjeta y el logo que comparten Login y Register.

El diseño utiliza el logo oficial de `public/assets/branding/logo-miku51.png` y el fondo de `public/assets/auth/login-background.webp`. En desarrollo, el panel **Acceso de demostración** permite completar el formulario con las credenciales de los roles activos descritos arriba.

Durante la restauración se muestra un estado de carga. Al autenticar o restaurar una sesión, la pantalla muestra el usuario, su rol y el restaurante. **Cerrar sesión** delega a `useAuth().logout()` y devuelve el foco al correo. El alcance actual admite los tres roles activos en la demostración, aunque el Issue original solo mencionaba al administrador. La sesión sigue siendo exclusivamente una simulación frontend.

- **#3 y #7.** Al integrar el panel, sustituir la confirmación temporal de `LoginPage` por la navegación a la ruta real que defina el enrutamiento. Aplicar la autorización y la redirección de salida en el flujo protegido.
- **#5.** El enlace **¿Olvidaste tu contraseña?** abre la recuperación simulada en `/forgot-password`.

## Registro de restaurante • Issue #4

`/register` permite que el propietario cree su cuenta y su restaurante. Reutiliza `AuthLayout`, `PasswordInput`, el marco, el logo, el fondo andino y los estilos de Login. El menú **Regístrate** de Login abre Register con React Router y el enlace **Iniciar sesión** permite volver.

- **Administrador.** Nombre completo, correo, teléfono peruano, contraseña de al menos ocho caracteres y confirmación obligatorios. Se normalizan el correo, los espacios en el nombre y los separadores del teléfono, que se guarda con `+51`. El correo debe tener formato válido y ser único, incluidas las cuentas de demostración.
- **Restaurante.** Nombre, tipo y dirección obligatorios. **Otro** requiere especificar el tipo. El RUC es opcional y, cuando se ingresa, se verifica únicamente que tenga once dígitos.

`useAuth().register(data)` usa el proveedor y servicio existentes, valida los datos y crea identificadores independientes para el usuario, el restaurante y su sucursal principal. El usuario se vincula a esa sucursal como `Admin` activo. La confirmación muestra el nombre del propietario, su restaurante y el rol **Administrador**. **Ir a iniciar sesión** vuelve a `/login`, donde se autentica con las credenciales que eligió. El registro no abre una sesión automáticamente.

El registro persiste en `miku51.auth.registrations.v1` y guarda al usuario, su restaurante y la sucursal en una sola escritura. El servicio verifica el correo antes de guardar y usa Web Locks para coordinar escrituras entre pestañas cuando el navegador admite esa API. Si el almacenamiento falla o los datos guardados están dañados, el formulario comunica el error y conserva los datos ingresados. El registro previo queda intacto. La clave `miku51.auth.session.v1` continúa guardando solo el identificador del usuario.

Web Crypto deriva el verificador de la contraseña con PBKDF2-HMAC-SHA-256, 600 000 iteraciones y una sal aleatoria por cuenta. El navegador guarda la sal y el verificador. El flujo requiere un contexto seguro, como `localhost`, y las cuentas solo están disponibles en el almacenamiento de ese origen y perfil. Es una simulación frontend. Los datos locales se pueden modificar desde el navegador y una autenticación de producción requiere validación, autorización y sesiones en el servidor. Quedan pendientes la conexión con el panel y las rutas protegidas.

## Recuperación de contraseña • Issue #5

`/forgot-password` reúne cuatro pasos en la misma ruta. El usuario solicita un código con su correo, verifica los seis dígitos, elige y confirma una nueva contraseña, y vuelve a Login desde la confirmación. Reutiliza `AuthLayout`, `PasswordInput`, la identidad andina y las reglas de contraseña de Register.

`passwordRecoveryService` normaliza el correo y genera el código con Web Crypto. La respuesta pública es genérica. En desarrollo el panel **Código de demostración** permite leer el código para una cuenta activa. La simulación no envía correos. El build de producción muestra un aviso de indisponibilidad porque todavía no existe un canal de entrega.

El desafío vive en memoria y caduca a los cinco minutos. El reenvío se habilita a los 60 segundos, genera un código distinto e invalida el anterior. Cada desafío permite hasta cinco intentos incorrectos. Después de verificar el código, la autorización dura cinco minutos y se consume al guardar la contraseña. Cambiar de correo o volver al inicio invalida el desafío. Una recarga reinicia el flujo con un aviso, ya que `sessionStorage` solo guarda una marca temporal sin el correo ni el código.

El cambio deriva un nuevo verificador PBKDF2 con una sal nueva. Para cuentas registradas, actualiza únicamente el verificador guardado en `miku51.auth.registrations.v1`. Para cuentas de demostración activas, guarda el verificador por usuario en `miku51.auth.demo-passwords.v1` y conserva los datos originales. Las cuentas inactivas quedan excluidas. Una escritura fallida conserva las credenciales anteriores y permite reintentar mientras la autorización siga vigente. Cambiar la contraseña no abre una sesión automáticamente.

Para restaurar únicamente las contraseñas ficticias originales, elimina la clave `miku51.auth.demo-passwords.v1` desde el almacenamiento local del origen en las herramientas del navegador. Las cuentas registradas y la clave de sesión se conservan.

Los controles del navegador son parte de la simulación. La versión de producción requiere un servidor responsable de la identidad, la entrega de códigos, las expiraciones, los límites de intentos, las autorizaciones de un solo uso, la actualización de credenciales y la revocación de sesiones.
