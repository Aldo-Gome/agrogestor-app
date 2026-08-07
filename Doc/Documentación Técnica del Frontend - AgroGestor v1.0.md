# Documentación Técnica del Frontend — AgroGestor v1.0

Sistema de Gestión Agropecuaria Integral  
Plataforma: React 19 (SPA) | Bundler: Vite 8.2 | Estilos: Tailwind CSS 4.3  
Fecha de elaboración: Agosto 2026

---

## 1. Arquitectura del Sistema Frontend

### 1.1 Paradigma Arquitectónico

AgroGestor implementa una Single Page Application (SPA) construida sobre React 19 con React Router DOM v7, diseñada como cliente desacoplado del backend Laravel. La comunicación con el servidor se realiza mediante peticiones HTTP/JSON a través de Axios, consumiendo la API REST protegida con Laravel Sanctum (tokens Bearer).

La decisión de adoptar React 19 + Vite responde a tres factores:

> * Hot Module Replacement (HMR) instantáneo durante desarrollo gracias a Vite 8 con ESBuild.
> * Renderizado declarativo con hooks modernos (useState, useEffect, useContext) que simplifica el manejo de estado en formularios complejos con relaciones maestro-detalle.
> * Tailwind CSS 4 (PostCSS nativo) que permite un sistema de diseño consistente sin archivos CSS adicionales, utilizando un tema semántico inspirado en Material Design 3.

### 1.2 Stack Tecnológico Completo

| Tecnología | Versión | Rol |
|:---|:---|:---|
| React | 19.2.8 | Librería de UI con componentes funcionales |
| React Router DOM | 7.18.2 | Enrutamiento SPA con layouts anidados |
| Axios | 1.19.0 | Cliente HTTP con interceptores de auth |
| Headless UI | 2.2.10 | Componentes accesibles (Dialog, Transition) |
| Tailwind CSS | 4.3.3 | Framework de utilidades CSS |
| Vite | 8.2.0 | Bundler y dev server |
| OxLint | 1.75.0 | Linter rápido para análisis estático |

### 1.3 Estructura de Directorios

```
frontend/src/
├── App.jsx                    — Punto de entrada, definición de rutas
├── main.jsx                   — Bootstrap de React (createRoot)
├── index.css                  — Importación de Tailwind + custom scrollbar
├── assets/                    — Imágenes estáticas (logo, ilustraciones)
├── config/
│   └── roles.js               — Configuración RBAC (roles y permisos)
├── context/
│   └── AuthContext.jsx        — Context API para autenticación global
├── components/
│   ├── Layout.jsx             — Shell principal (Sidebar + Header + Outlet)
│   ├── Sidebar.jsx            — Navegación lateral con filtrado por rol
│   ├── Header.jsx             — Barra superior con menú de perfil flotante
│   ├── ProtectedRoute.jsx     — Guard de autenticación (token)
│   ├── RoleProtectedRoute.jsx — Guard de autorización (rol)
│   ├── CrudTable.jsx          — Tabla CRUD reutilizable con búsqueda
│   ├── SearchableSelect.jsx   — Select con búsqueda integrada
│   ├── BitacoraAlimentacionView.jsx — Vista de bitácoras de alimentación
│   └── BitacoraSanidadView.jsx      — Vista de bitácoras de sanidad
├── pages/
│   ├── Login.jsx              — Autenticación con Sanctum
│   ├── Dashboard.jsx          — Panel principal con métricas por rol
│   ├── Catalogos.jsx          — CRUD de catálogos (especies, razas, etc.)
│   ├── Animales.jsx           — Gestión completa del hato ganadero
│   ├── Lotes.jsx              — Potreros, asignación y trazabilidad
│   ├── Inventario.jsx         — Bodega e insumos con movimientos
│   ├── AlimentacionSanidad.jsx — Bitácoras de alimentación y sanidad
│   ├── ProduccionLechera.jsx  — Entregas de leche y cortes de pago
│   ├── Ventas.jsx             — Comercialización de ganado
│   └── Personal.jsx           — Empleados, contratos y usuarios
└── services/
    └── api.js                 — Instancia Axios con interceptores
```

---

## 2. Sistema de Autenticación

### 2.1 Flujo de Login

El sistema utiliza autenticación stateless basada en tokens Sanctum:

1. El usuario ingresa credenciales en `Login.jsx`.
2. Se envía `POST /api/login` con `{ username, password }`.
3. El backend valida contra la tabla `usuario` (estado = 'activo') y retorna:
   ```json
   {
     "token": "1|abc123...",
     "usuario": {
       "id_usuario": 1,
       "username": "aldo.gomez",
       "nombres": "Aldo",
       "apellidos": "Gómez",
       "rol": "Administrador",
       "id_rol": 1
     }
   }
   ```
4. El frontend almacena el token y el objeto usuario en `localStorage` y actualiza el estado reactivo mediante `AuthContext`.

### 2.2 AuthContext (Context API)

Archivo: `src/context/AuthContext.jsx`

Provee un contexto global con:

| Propiedad/Método | Tipo | Descripción |
|:---|:---|:---|
| `usuario` | object \| null | Datos del usuario autenticado |
| `isAuthenticated` | boolean | Indica si existe un token válido |
| `login(token, userData)` | function | Persiste credenciales y actualiza estado |
| `logout(navigate)` | function | Limpia sesión, llama al backend y redirige |

El `AuthProvider` envuelve toda la aplicación en `App.jsx`, garantizando acceso global al estado de sesión.

### 2.3 Interceptores Axios

Archivo: `src/services/api.js`

| Interceptor | Función |
|:---|:---|
| Request | Adjunta el header `Authorization: Bearer <token>` a cada petición |
| Response (401) | Detecta sesión expirada, limpia localStorage y redirige a `/login` |

---

## 3. Control de Acceso Basado en Roles (RBAC)

### 3.1 Configuración de Roles y Permisos

Archivo: `src/config/roles.js`

Define un mapeo estricto entre roles del sistema y rutas permitidas:

| Rol | Rutas Permitidas |
|:---|:---|
| Administrador | Todas las rutas (acceso total) |
| Ordeñador | `/` (Inicio), `/lotes`, `/produccion-lechera` |
| Encargado de Sanidad y Nutrición | `/` (Inicio), `/lotes`, `/alimentacion-sanidad` |
| Agente de Ventas | `/` (Inicio), `/lotes`, `/ventas` |
| Encargado de Bodega | `/` (Inicio), `/lotes`, `/inventario` |

### 3.2 Funciones Helper

| Función | Parámetros | Retorno | Uso |
|:---|:---|:---|:---|
| `hasAccess(rol, path)` | string, string | boolean | Verifica si un rol tiene permiso a una ruta |
| `getAllowedNavigation(rol)` | string | string[] | Retorna array de rutas permitidas |

### 3.3 Mecanismos de Protección (Doble Capa)

**Capa 1 — Ocultamiento de Navegación (Sidebar.jsx):**
Los items del menú lateral se filtran con `hasAccess()` antes de renderizarse. Si un usuario no tiene permiso, el enlace simplemente no existe en el DOM.

**Capa 2 — Protección de Rutas (RoleProtectedRoute.jsx):**
Componente wrapper que se aplica a cada `<Route>` en `App.jsx`. Si el usuario intenta acceder por URL directa a una ruta no autorizada, es redirigido automáticamente al Dashboard (`/`).

```jsx
// Ejemplo de ruta protegida en App.jsx
<Route path="ventas" element={
  <RoleProtectedRoute><Ventas /></RoleProtectedRoute>
} />
```

---

## 4. Módulos del Sistema (Páginas)

### 4.1 Dashboard — Panel Principal

Archivo: `src/pages/Dashboard.jsx` (198 líneas)

Rediseño premium con las siguientes secciones:

| Sección | Descripción |
|:---|:---|
| Banner de Bienvenida | Saludo personalizado con gradiente, nombre del usuario y hora del día |
| Tarjetas de Resumen | Grid responsive con métricas reales (API) y ficticias, filtradas por rol |
| Acciones Rápidas | Botones de acceso directo a las funciones principales según el rol |
| Actividad Reciente | Panel preparado para registros de operaciones |
| Alertas de la Finca | Panel preparado para notificaciones de inventario y vencimientos |

**Métricas por Rol:**
- Administrador: Todas (Cabezas, Potreros, Personal, Insumos, Litros, Vacunas, Ventas)
- Ordeñador: Cabezas, Potreros, Litros Hoy
- Sanidad: Cabezas, Potreros, Vacunas Aplicadas
- Ventas: Cabezas, Potreros, Ventas del Mes
- Bodega: Cabezas, Potreros, Insumos en Bodega

### 4.2 Login — Autenticación

Archivo: `src/pages/Login.jsx` (187 líneas)

Pantalla dividida (split-screen):
- Panel izquierdo: ilustración de toro Brahman con tagline institucional.
- Panel derecho: formulario de inicio de sesión con validación de errores (401, 422, conexión), toggle de visibilidad de contraseña y checkbox de "Recordarme".

Integrado con `useAuth().login()` para actualizar el estado global reactivamente.

### 4.3 Parámetros de Finca (Catálogos)

Archivo: `src/pages/Catalogos.jsx` (289 líneas)

CRUD genérico basado en tabs para los catálogos base del sistema:

| Tab | Endpoint API | Campos |
|:---|:---|:---|
| Especies | `/especies` | nombre_especie |
| Razas | `/razas` | nombre_raza, id_especie |
| Categorías | `/categorias-animales` | nombre_categoria, id_especie |
| Propósitos | `/propositos-productivos` | nombre_proposito |

Utiliza el componente reutilizable `CrudTable` con estados activo/inactivo (soft-delete lógico).

### 4.4 Hato y Animales

Archivo: `src/pages/Animales.jsx` (815 líneas)

Módulo completo de gestión del hato ganadero:

- **Listado** con tabla paginada, búsqueda por arete/alias, y filtros múltiples (especie, raza, categoría, sexo, estado, propósito).
- **Formulario CRUD** modal con selección de catálogos cargados dinámicamente desde la API.
- **Registro de parentesco** (madre/padre) mediante referencia interna.
- **Baja controlada** de animales con motivo documentado.
- Invoca los stored procedures `sp_insertar_animal`, `sp_actualizar_animal` y `sp_baja_animal` a través de los endpoints del backend.

### 4.5 Potreros y Lotes

Archivo: `src/pages/Lotes.jsx` (847 líneas)

Gestión de potreros con trazabilidad de animales:

- **Vista dual** (lista de lotes + detalle del lote seleccionado).
- **Asignación de animales** a lotes con selector filtrable.
- **Remoción de animales** con confirmación y actualización automática del historial.
- **CRUD de lotes** con datos de ubicación, capacidad, responsable y estado.
- **Eliminación segura** con validación de que el lote no contenga animales.

### 4.6 Bodega e Insumos (Inventario)

Archivo: `src/pages/Inventario.jsx` (378 líneas)

Sistema de control de inventario con tabs:

| Tab | Funcionalidad |
|:---|:---|
| Insumos | CRUD de productos con categoría, unidad de medida, stock actual y mínimo |
| Movimientos | Registro de entradas, salidas y ajustes que actualizan stock automáticamente |
| Categorías | Catálogo de categorías de insumos |
| Unidades | Catálogo de unidades de medida |

Los movimientos de inventario disparan triggers en la base de datos que ajustan el `stock_actual` del insumo correspondiente.

### 4.7 Alimentación y Sanidad

Archivo: `src/pages/AlimentacionSanidad.jsx` (49 líneas) + componentes auxiliares (529 líneas)

Módulo con dos sub-vistas organizadas en tabs:

**Bitácora de Alimentación** (`BitacoraAlimentacionView.jsx` — 258 líneas):
- Registro maestro-detalle de alimentación por lote.
- Detalles incluyen insumo utilizado y cantidad suministrada.
- Los triggers del backend descuentan automáticamente el stock del insumo.

**Bitácora de Sanidad** (`BitacoraSanidadView.jsx` — 271 líneas):
- Registro de eventos sanitarios (vacunaciones, desparasitaciones, tratamientos).
- Selección de tipo de evento, insumo medicamentoso y dosis.
- Los triggers del backend descuentan medicamentos del inventario.

### 4.8 Producción Lechera

Archivo: `src/pages/ProduccionLechera.jsx` (938 líneas)

Módulo completo para el control lechero con dos secciones:

**Entregas de Leche:**
- Formulario maestro-detalle (fecha, lote, turno, responsable + detalles por animal con litros).
- Selector inteligente (`SearchableSelect`) para buscar animales por arete.
- Historial filtrable por lote, responsable, estado y rango de fechas.
- Edición y eliminación de entregas.

**Cortes de Pago:**
- Generación automática de cortes que agrupan entregas no pagadas.
- Cálculo de totales mediante el stored procedure `sp_generar_corte_leche`.
- El trigger `trg_corte_pago_leche_before_update` recalcula totales.

### 4.9 Ventas de Ganado

Archivo: `src/pages/Ventas.jsx` (811 líneas)

Módulo de comercialización organizado en tres tabs:

| Tab | Funcionalidad |
|:---|:---|
| Historial de Ventas | Registro, visualización y anulación de ventas con detalle por animal |
| Clientes | CRUD de compradores (nombre, teléfono, dirección, tipo) |
| Tipos de Venta | Catálogo de modalidades (en pie, por libra, subasta, etc.) |

Características:
- Formulario de venta con detalles dinámicos (animal, peso, precio por libra o precio global).
- Cálculo automático de subtotales por animal y total de venta.
- Los triggers marcan animales como "vendido" al registrar la transacción.
- Modal de detalle de venta con desglose completo.
- Formateo de moneda en Lempiras (es-HN).

### 4.10 Contratos y Personal

Archivo: `src/pages/Personal.jsx` (490 líneas)

Gestión integral del recurso humano:

- **Empleados**: CRUD con datos personales (nombres, DNI, teléfono, dirección, cargo).
- **Contratos**: Vinculados al empleado, incluyen tipo de contrato, salario pactado, fechas y estado.
- **Usuarios del sistema**: Creación opcional de credenciales de acceso con asignación de rol.
- Formulario unificado que crea empleado + contrato + usuario en una sola operación.

---

## 5. Componentes Compartidos

### 5.1 Layout.jsx

Shell principal de la aplicación que estructura:
- Sidebar fijo a la izquierda (256px)
- Header sticky superior
- Área de contenido con `<Outlet />` de React Router

### 5.2 CrudTable.jsx (263 líneas)

Tabla CRUD genérica y reutilizable que acepta:
- Definición de columnas con renders custom.
- Definición de campos de formulario.
- Endpoints de API configurables.
- Búsqueda integrada.
- Acciones de activar/desactivar (soft-delete lógico).

Utilizado por: `Catalogos.jsx`, `Inventario.jsx`, `Ventas.jsx` (tabs de clientes y tipos).

### 5.3 SearchableSelect.jsx (90 líneas)

Componente de selección con filtrado en tiempo real:
- Input de texto que filtra opciones dinámicamente.
- Dropdown con lista filtrada.
- Selección con callback de valor.
- Utilizado en formularios de Producción Lechera y Lotes.

### 5.4 Header.jsx (122 líneas)

Barra superior con:
- Campo de búsqueda global (placeholder funcional).
- Botón de notificaciones con indicador visual.
- Menú de perfil flotante estilo Google:
  - Avatar con iniciales dinámicas del usuario.
  - Popover con saludo personalizado, nombre completo, rol en badge, username.
  - Botón de cerrar sesión estilizado.
  - Cierre automático al hacer clic fuera del menú.

### 5.5 Sidebar.jsx (89 líneas)

Navegación lateral con:
- Logo y versión del sistema.
- Links de navegación filtrados por rol del usuario (RBAC).
- Iconos Material Symbols con estado activo/inactivo.
- Botones de configuración y ayuda.
- Botón de logout.

---

## 6. Sistema de Diseño

### 6.1 Tema Visual

El frontend implementa un tema semántico inspirado en Material Design 3 con tokens CSS personalizados definidos en `index.css`:

| Token | Uso |
|:---|:---|
| `--color-primary` | Color principal de marca (botones, enlaces, acentos) |
| `--color-on-primary` | Texto sobre fondo primario |
| `--color-primary-container` | Fondo de elementos seleccionados/activos |
| `--color-surface` | Fondo general de la aplicación |
| `--color-surface-lowest` | Fondo de tarjetas y contenedores |
| `--color-on-surface` | Texto principal |
| `--color-on-surface-variant` | Texto secundario/descriptivo |
| `--color-outline-variant` | Bordes sutiles y separadores |
| `--color-error` | Errores y acciones destructivas |
| `--color-secondary` | Color de acento secundario |

### 6.2 Tipografía

Se utilizan clases utilitarias semánticas:
- `text-headline-lg`: Títulos de página
- `text-body-lg`: Texto descriptivo
- `text-body-md`: Texto de formulario
- `text-label-md` / `text-label-sm`: Etiquetas y badges
- `text-caption`: Texto pequeño auxiliar

### 6.3 Patrones de UI Recurrentes

| Patrón | Clases Tailwind |
|:---|:---|
| Tarjeta | `bg-surface-lowest rounded-xl border border-outline-variant/30 p-6 shadow-sm` |
| Botón Primario | `bg-primary text-on-primary rounded-full px-5 py-2.5 font-semibold shadow-sm hover:shadow-md` |
| Input | `bg-surface-container border border-outline-variant rounded-xl px-4 h-[40px] text-sm focus:border-primary focus:ring-2 focus:ring-primary/15` |
| Badge Activo | `bg-secondary-container text-on-secondary-container rounded-full px-2.5 py-1 text-caption` |
| Badge Inactivo | `bg-surface-highest text-on-surface-variant rounded-full px-2.5 py-1 text-caption` |

### 6.4 Iconografía

Se utiliza Google Material Symbols (Outlined) cargado vía CDN. Los iconos se renderizan con la clase `material-symbols-outlined` y admiten la variación `'FILL' 1` para estado activo.

---

## 7. Enrutamiento y Navegación

### 7.1 Mapa de Rutas

| Ruta | Componente | Guard | Acceso |
|:---|:---|:---|:---|
| `/login` | Login | Ninguno (público) | Todos |
| `/` | Dashboard | ProtectedRoute | Todos los autenticados |
| `/catalogos` | Catalogos | ProtectedRoute + RoleProtectedRoute | Administrador |
| `/animales` | Animales | ProtectedRoute + RoleProtectedRoute | Administrador |
| `/lotes` | Lotes | ProtectedRoute + RoleProtectedRoute | Todos los roles |
| `/inventario` | Inventario | ProtectedRoute + RoleProtectedRoute | Administrador, Bodega |
| `/alimentacion-sanidad` | AlimentacionSanidad | ProtectedRoute + RoleProtectedRoute | Administrador, Sanidad |
| `/produccion-lechera` | ProduccionLechera | ProtectedRoute + RoleProtectedRoute | Administrador, Ordeñador |
| `/ventas` | Ventas | ProtectedRoute + RoleProtectedRoute | Administrador, Ventas |
| `/personal` | Personal | ProtectedRoute + RoleProtectedRoute | Administrador |

### 7.2 Jerarquía de Layouts

```
BrowserRouter
├── /login → Login (pantalla completa, sin layout)
└── /* → ProtectedRoute
         └── Layout (Sidebar + Header)
              ├── / → Dashboard
              ├── /catalogos → RoleProtectedRoute → Catalogos
              ├── /animales → RoleProtectedRoute → Animales
              ├── /lotes → RoleProtectedRoute → Lotes
              ├── /inventario → RoleProtectedRoute → Inventario
              ├── /alimentacion-sanidad → RoleProtectedRoute → AlimentacionSanidad
              ├── /produccion-lechera → RoleProtectedRoute → ProduccionLechera
              ├── /ventas → RoleProtectedRoute → Ventas
              └── /personal → RoleProtectedRoute → Personal
```

---

## 8. Comunicación con el Backend

### 8.1 Instancia Axios

Archivo: `src/services/api.js`

Configuración base:
- `baseURL`: Variable de entorno `VITE_API_URL` (default: `http://localhost:8000/api`)
- `headers`: `Content-Type: application/json`, `Accept: application/json`
- Interceptor de request: adjunta `Authorization: Bearer <token>`
- Interceptor de response: detecta 401, limpia sesión, redirige a login

### 8.2 Endpoints Consumidos por Módulo

| Módulo Frontend | Endpoints API |
|:---|:---|
| Dashboard | GET `/animales`, `/lotes`, `/empleados`, `/insumos` |
| Catálogos | CRUD `/especies`, `/razas`, `/categorias-animales`, `/propositos-productivos` |
| Animales | CRUD `/animales` (usa stored procedures en backend) |
| Lotes | CRUD `/lotes`, POST `/lotes/{id}/asignar`, POST `/lotes/{id}/remover` |
| Inventario | CRUD `/insumos`, `/movimientos-inventario`, `/categorias-insumos`, `/unidades-medida` |
| Alimentación | CRUD `/bitacoras-alimentacion` |
| Sanidad | CRUD `/bitacoras-sanidad`, GET `/tipos-eventos-sanitarios` |
| Producción | CRUD `/entregas-leche`, POST `/cortes-pago-leche`, GET `/usuarios` |
| Ventas | CRUD `/ventas`, `/clientes`, `/tipos-venta` |
| Personal | CRUD `/empleados`, GET `/cargos`, `/roles` |
| Auth | POST `/login`, POST `/logout`, GET `/me` |

---

## 9. Guía de Desarrollo

### 9.1 Comandos Disponibles

| Comando | Descripción |
|:---|:---|
| `npm run dev` | Inicia servidor de desarrollo (Vite HMR) |
| `npm run build` | Genera build de producción en `dist/` |
| `npm run preview` | Preview del build de producción |
| `npm run lint` | Ejecuta OxLint para análisis estático |

### 9.2 Variables de Entorno

| Variable | Descripción | Default |
|:---|:---|:---|
| `VITE_API_URL` | URL base de la API backend | `http://localhost:8000/api` |

### 9.3 Agregar un Nuevo Módulo

1. Crear el componente página en `src/pages/NuevoModulo.jsx`.
2. Agregar la ruta en `App.jsx` dentro del layout protegido, envuelta en `<RoleProtectedRoute>`.
3. Agregar el item de navegación en el array `navigation` de `Sidebar.jsx`.
4. Definir los permisos de acceso en `src/config/roles.js` (agregar la ruta a los roles correspondientes).
5. Si requiere métricas en el Dashboard, agregar la configuración en `allStats` de `Dashboard.jsx`.

### 9.4 Agregar un Nuevo Rol

1. Agregar la constante en `ROLES` dentro de `src/config/roles.js`.
2. Agregar el array de rutas permitidas en `ROLE_PERMISSIONS`.
3. Crear el rol correspondiente en la tabla `rol` del backend.
4. El Dashboard y Sidebar se adaptarán automáticamente.

---

## 10. Historial de Desarrollo por Módulos

### 10.1 Fase 1 — Setup Inicial y Arquitectura Base

- Configuración de Vite + React + Tailwind CSS con tema semántico M3.
- Creación del sistema de layout (Sidebar + Header + Outlet).
- Implementación de `ProtectedRoute` para autenticación básica.
- Diseño de la pantalla de Login con validación de errores.

### 10.2 Fase 2 — Módulo de Contratos y Personal

- CRUD de empleados con formulario unificado (empleado + contrato + usuario).
- Carga de catálogos de cargos y roles.
- Gestión de estados de contrato (vigente, finalizado, rescindido).

### 10.3 Fase 3 — Módulo de Hato y Animales

- Tabla con filtros avanzados (especie, raza, categoría, sexo, estado, propósito).
- Formulario con catálogos dinámicos y selección de parentesco.
- Integración con stored procedures del backend.
- Sistema de baja controlada con motivo.

### 10.4 Fase 4 — Módulo de Potreros y Lotes

- Vista maestro-detalle (lista de lotes + animales del lote seleccionado).
- Asignación y remoción de animales con actualización de historial.
- CRUD de lotes con validaciones de integridad.
- Eliminación segura verificando ausencia de animales.

### 10.5 Fase 5 — Módulo de Bodega e Insumos

- Gestión de insumos con categorías y unidades de medida.
- Registro de movimientos (entrada, salida, ajuste) con actualización automática de stock.
- Badges visuales para tipo de movimiento y estado.
- Feature de reactivación de insumos inactivos.

### 10.6 Fase 6 — Módulo de Alimentación y Sanidad

- Bitácoras maestro-detalle para alimentación (lote, insumos, cantidades).
- Bitácoras de sanidad (tipo de evento, medicamento, dosis).
- Triggers automáticos que descuentan del inventario.
- Selectores con carga dinámica de catálogos.

### 10.7 Fase 7 — Módulo de Producción Lechera

- Entregas de leche con detalle por animal y turno.
- SearchableSelect para búsqueda rápida de animales por arete.
- Generación de cortes de pago con cálculo automático.
- Filtros avanzados por lote, responsable, estado y fechas.
- Edición de entregas existentes.

### 10.8 Fase 8 — Módulo de Ventas de Ganado

- Registro de ventas con detalles por animal (peso, precio por libra o global).
- Cálculo automático de subtotales y total.
- Gestión de clientes con CRUD completo.
- Catálogo de tipos de venta.
- Anulación de ventas con cambio de estado.
- Formateo monetario en Lempiras (HNL).

### 10.9 Fase 9 — RBAC, Dashboard Premium y Menú de Perfil

- **AuthContext**: Creación del Context API global para gestión reactiva de sesión.
- **Sistema RBAC**: Configuración de roles y permisos con protección de doble capa (sidebar + rutas).
- **Dashboard Rediseñado**: Banner de bienvenida con gradiente, stats cards coloreadas filtradas por rol, acciones rápidas contextuales, paneles de actividad y alertas.
- **Menú de Perfil Flotante**: Dropdown estilo Google con avatar, saludo personalizado, rol en badge, y botón de cerrar sesión.
- **Integración completa**: Login, Sidebar, Header y Dashboard ahora consumen el AuthContext para datos dinámicos del usuario.

---

## 11. Usuarios del Sistema (Referencia)

| Usuario | Rol | Acceso Frontend |
|:---|:---|:---|
| Aldo | Administrador | Todas las rutas y funcionalidades |
| Amílcar | Ordeñador | Inicio, Potreros y Lotes, Producción Lechera |
| Fernando | Enc. de Sanidad y Nutrición | Inicio, Potreros y Lotes, Alimentación y Sanidad |
| Samir | Agente de Ventas | Inicio, Potreros y Lotes, Ventas de Ganado |
| (Por asignar) | Encargado de Bodega | Inicio, Potreros y Lotes, Bodega e Insumos |

---

*Documento generado: Agosto 2026*  
*Versión del sistema: AgroGestor v1.0*
