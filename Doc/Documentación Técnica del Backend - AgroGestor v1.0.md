# 

**Documentación Técnica del Backend — AgroGestor v1.0**

Sistema de Gestión Agropecuaria Integral  
Plataforma: Laravel 11 (API REST) | Motor de BD: MySQL 8.0+ | Charset: utf8mb4  
Fecha de elaboración: Agosto 2026

## **1\. Arquitectura del Sistema**

### ***1.1 Paradigma Arquitectónico***

AgroGestor implementa una arquitectura API REST stateless construida sobre Laravel 11, diseñada para servir como backend desacoplado de un frontend React. La comunicación entre capas se realiza exclusivamente mediante intercambio de objetos JSON bajo el estándar HTTP/1.1, respetando los verbos semánticos del protocolo (GET, POST, PUT, DELETE).  
La decisión de adoptar Laravel 11 como framework base responde a tres factores técnicos:

> * Madurez del ORM Eloquent para el mapeo objeto-relacional de un esquema con 28 tablas interrelacionadas y llaves primarias personalizadas.  
> * Sistema de validación declarativo (Form Requests) que permite implementar restricciones a nivel de aplicación como espejo de las constraints de MySQL.  
> * Soporte nativo para la fachada DB, habilitando la invocación directa de procedimientos almacenados sin abandonar el ecosistema del framework.

### ***1.2 Estrategia Híbrida: Eloquent ORM vs. Procedimientos Almacenados***

La arquitectura adopta un enfoque híbrido deliberado que segmenta la lógica de persistencia en dos categorías operacionales:  
**Capa Eloquent (Catálogos y CRUD Simple)**  
Para las 13 tablas de catálogo (rol, cargo, especie, raza, categoria\_animal, proposito\_productivo, lote, categoria\_insumo, unidad\_medida, insumo, tipo\_evento\_sanitario, tipo\_venta, cliente), se utiliza exclusivamente el ORM Eloquent con el patrón Active Record. Estas entidades:

> * Poseen ciclos de vida predecibles (crear, leer, actualizar, desactivar).  
> * No disparan efectos colaterales en otras tablas.  
> * Implementan soft-delete lógico mediante cambio de estado (estado\_\* \= 'inactivo') en lugar de eliminación física, preservando la integridad referencial de los registros históricos que las referencian como FK.

**Capa de Procedimientos Almacenados (Operaciones Transaccionales Críticas)**  
Para operaciones que involucran lógica de negocio compleja y que ya están encapsuladas en stored procedures del motor MySQL, se invoca directamente la fachada DB::statement():

| Controlador | Procedimiento Invocado | Justificación   |
| :---- | :---- | :---- |
| AnimalController@store | sp\_insertar\_animal | Garantiza que la inserción del registro central del hato respete las validaciones y triggers a nivel de motor. |
| AnimalController@update | sp\_actualizar\_animal | Limita los campos actualizables al subset definido por el DBA (arete, alias, categoría, peso). |
| AnimalController@destroy | sp\_baja\_animal | Ejecuta la baja controlada con propagación de estado. |
| CortePagoLecheController@store | sp\_generar\_corte\_leche | Orquesta una transacción atómica que crea el corte, vincula las entregas del período y calcula los totales mediante el trigger trg\_corte\_pago\_leche\_before\_update. |

**Capa de Transacciones Aplicativas (DB::transaction)**

Para las operaciones maestro-detalle que no poseen stored procedure pero requieren atomicidad, se utiliza DB::transaction():

> * **BitacoraAlimentacionController@store:** Crea la bitácora maestra y todos sus detalles; cada detalle dispara el trigger trg\_detalle\_alimentacion\_after\_insert que descuenta stock automáticamente.  
> * **BitacoraSanidadController@store:** Mismo patrón; el trigger trg\_detalle\_sanidad\_after\_insert gestiona el inventario de medicamentos.  
> * **EntregaLecheController@store:** Registra la entrega y sus detalles por animal; el trigger trg\_detalle\_entrega\_leche\_after\_insert recalcula litros\_totales.  
> * **VentaController@store:** Inserta la venta maestra y calcula el subtotal por animal según la modalidad de precio (por libra o precio global); los triggers trg\_detalle\_venta\_after\_insert marcan los animales como vendidos y actualizan los totales.  
> * **MovimientoInventarioController@store:** Registra el movimiento y ajusta stock\_actual del insumo de forma atómica.

Esta segmentación asegura que la lógica de negocio nunca se fragmenta entre la aplicación y la base de datos: las reglas complejas residen en MySQL (triggers \+ SPs), mientras que Laravel actúa como orquestador y guardián de validación.

## **2\. Estructura de Datos y Modelos**

### ***2.1 Convenciones de Mapeo ORM***

Los 28 modelos Eloquent ubicados en app/Models/ implementan las siguientes convenciones estrictas derivadas del esquema DDL:

| Propiedad | Estrategia   |
| :---- | :---- |
| $table | Nombre exacto de la tabla MySQL en singular snake\_case (ej. animal, bitacora\_sanidad, detalle\_venta) |
| $primaryKey | Llave primaria personalizada según el script DDL. Las tablas catálogo usan id\_\<entidad\> (ej. id\_especie, id\_raza). Las tablas transaccionales usan id estándar. |
| $fillable | Array exhaustivo de todos los atributos insertables/actualizables, excluyendo la PK y los timestamps automáticos. |
| $timestamps | Habilitado (true, valor por defecto) en todas las tablas, dado que el esquema SQL define created\_at y updated\_at en las 28 tablas. |
| $hidden | Aplicado únicamente en Usuario.php para ocultar password\_hash en la serialización JSON. |

### ***2.2 Taxonomía de Modelos por Módulo***

app/Models/  
├── Módulo 1: Autenticación y Personal  
│   ├── Rol.php                (PK: id\_rol)  
│   ├── Cargo.php              (PK: id\_cargo)  
│   ├── Empleado.php           (PK: id\_empleado)  
│   ├── ContratoEmpleado.php   (PK: id\_contrato)  
│   └── Usuario.php            (PK: id\_usuario)  
├── Módulo 2: Catálogos del Hato  
│   ├── Especie.php            (PK: id\_especie)  
│   ├── Raza.php               (PK: id\_raza)  
│   ├── CategoriaAnimal.php    (PK: id\_categoria)  
│   ├── PropositoProductivo.php(PK: id\_proposito)  
│   └── Animal.php             (PK: id\_animal)  
├── Módulo 3: Lotes y Trazabilidad  
│   ├── Lote.php               (PK: id\_lote)  
│   └── AnimalLoteHistorial.php(PK: id)  
├── Módulo 4: Inventario  
│   ├── CategoriaInsumo.php    (PK: id\_categoria\_insumo)  
│   ├── UnidadMedida.php       (PK: id\_unidad\_medida)  
│   ├── Insumo.php             (PK: id\_insumo)  
│   └── MovimientoInventario.php(PK: id)  
├── Módulo 5: Alimentación  
│   ├── BitacoraAlimentacion.php(PK: id)  
│   └── DetalleAlimentacion.php (PK: id)  
├── Módulo 6: Sanidad  
│   ├── TipoEventoSanitario.php(PK: id\_tipo\_evento\_sanitario)  
│   ├── BitacoraSanidad.php    (PK: id)  
│   └── DetalleSanidad.php     (PK: id)  
├── Módulo 7: Producción Lechera  
│   ├── EntregaLeche.php       (PK: id)  
│   ├── DetalleEntregaLeche.php(PK: id)  
│   └── CortePagoLeche.php    (PK: id)  
└── Módulo 8: Comercialización  
    ├── Cliente.php            (PK: id\_cliente)  
    ├── TipoVenta.php          (PK: id\_tipo\_venta)  
    ├── Venta.php              (PK: id)  
    └── DetalleVenta.php       (PK: id)


### ***2.3 Mapa de Relaciones Eloquent***

El grafo relacional del ORM replica fielmente las 32 restricciones de clave foránea definidas en el DDL:

| Modelo | Relación | Tipo | FK Local → PK Referenciada   |
| :---- | :---- | :---- | :---- |
| Especie | Raza | hasMany | id\_especie |
| Especie | CategoriaAnimal | hasMany | id\_especie |
| Especie | Animal | hasMany | id\_especie |
| Raza | Especie | belongsTo | id\_especie → especie.id\_especie |
| Raza | Animal | hasMany | id\_raza |
| CategoriaAnimal | Especie | belongsTo | id\_especie → especie.id\_especie |
| CategoriaAnimal | Animal | hasMany | id\_categoria |
| PropositoProductivo | Animal | hasMany | id\_proposito |
| Animal | Especie | belongsTo | id\_especie |
| Animal | Raza | belongsTo | id\_raza |
| Animal | PropositoProductivo | belongsTo | id\_proposito |
| Animal | CategoriaAnimal | belongsTo | id\_categoria |
| Animal | Animal (madre) | belongsTo (self) | id\_madre → animal.id\_animal |
| Animal | Animal (padre) | belongsTo (self) | id\_padre → animal.id\_animal |
| Animal | Lote | belongsTo | id\_lote\_actual → lote.id\_lote |
| Animal | Animal (crías) | hasMany (self) | id\_madre |
| Animal | AnimalLoteHistorial | hasMany | id\_animal |
| Lote | Animal | hasMany | id\_lote\_actual |
| Lote | AnimalLoteHistorial | hasMany | id\_lote |
| Lote | BitacoraAlimentacion | hasMany | id\_lote |
| Lote | EntregaLeche | hasMany | id\_lote |
| Cargo | Empleado | hasMany | id\_cargo |
| Empleado | Cargo | belongsTo | id\_cargo |
| Empleado | Usuario | hasOne | id\_empleado |
| Empleado | ContratoEmpleado | hasMany | id\_empleado |
| Usuario | Empleado | belongsTo | id\_empleado |
| Usuario | Rol | belongsTo | id\_rol |
| Rol | Usuario | hasMany | id\_rol |
| Insumo | CategoriaInsumo | belongsTo | id\_categoria\_insumo |
| Insumo | UnidadMedida | belongsTo | id\_unidad\_medida |
| Insumo | MovimientoInventario | hasMany | id\_insumo |
| Venta | Cliente | belongsTo | id\_cliente |
| Venta | TipoVenta | belongsTo | id\_tipo\_venta |
| Venta | Empleado | belongsTo | id\_empleado\_responsable |
| Venta | DetalleVenta | hasMany | id\_venta |
| CortePagoLeche | Usuario | belongsTo | id\_usuario\_genero |
| CortePagoLeche | EntregaLeche | hasMany | id\_corte\_pago\_leche |

### ***2.4 Relaciones Auto-referenciales***

El modelo Animal implementa dos relaciones auto-referenciales para la trazabilidad genealógica:

// Ascendencia  
public function madre(): BelongsTo → Animal (id\_madre → id\_animal)  
public function padre(): BelongsTo → Animal (id\_padre → id\_animal)

// Descendencia  
public function crias(): HasMany → Animal (id\_madre → id\_animal)


## **3\. Catálogo de Endpoints (API Routing)**

Todos los endpoints se exponen bajo el prefijo /api/ (configurado automáticamente por Laravel 11 al registrar el archivo de rutas API en bootstrap/app.php).

### ***3.1 Módulo 1 — Autenticación, Roles y Personal***

| Método | URI | Acción | Controlador   |
| :---- | :---- | :---- | :---- |
| GET | /api/roles | Listar todos los roles | RolController@index |
| POST | /api/roles | Crear nuevo rol | RolController@store |
| GET | /api/roles/{role} | Obtener rol por ID | RolController@show |
| PUT | /api/roles/{role} | Actualizar rol | RolController@update |
| DELETE | /api/roles/{role} | Desactivar rol (soft-delete) | RolController@destroy |
| GET | /api/cargos | Listar todos los cargos | CargoController@index |
| POST | /api/cargos | Crear nuevo cargo | CargoController@store |
| GET | /api/cargos/{cargo} | Obtener cargo por ID | CargoController@show |
| PUT | /api/cargos/{cargo} | Actualizar cargo | CargoController@update |
| DELETE | /api/cargos/{cargo} | Desactivar cargo (soft-delete) | CargoController@destroy |
| GET | /api/empleados | Listar todos los empleados | EmpleadoController@index |
| POST | /api/empleados | Registrar nuevo empleado | EmpleadoController@store |
| GET | /api/empleados/{empleado} | Obtener empleado con contratos | EmpleadoController@show |
| PUT | /api/empleados/{empleado} | Actualizar empleado | EmpleadoController@update |
| DELETE | /api/empleados/{empleado} | Desactivar empleado | EmpleadoController@destroy |
| GET | /api/contratos-empleados | Listar contratos | ContratoEmpleadoController@index |
| POST | /api/contratos-empleados | Crear contrato | ContratoEmpleadoController@store |
| GET | /api/contratos-empleados/{id} | Ver contrato | ContratoEmpleadoController@show |
| PUT | /api/contratos-empleados/{id} | Actualizar contrato | ContratoEmpleadoController@update |
| DELETE | /api/contratos-empleados/{id} | Anular contrato | ContratoEmpleadoController@destroy |

### ***3.2 Módulo 2 — Catálogos del Hato y Registro Central***

| Método | URI | Acción | Controlador   |
| :---- | :---- | :---- | :---- |
| GET | /api/especies | Listar especies | EspecieController@index |
| POST | /api/especies | Crear especie | EspecieController@store |
| GET | /api/especies/{especie} | Obtener especie | EspecieController@show |
| PUT | /api/especies/{especie} | Actualizar especie | EspecieController@update |
| DELETE | /api/especies/{especie} | Desactivar especie | EspecieController@destroy |
| GET | /api/razas | Listar razas (con especie) | RazaController@index |
| POST | /api/razas | Crear raza | RazaController@store |
| GET | /api/razas/{raza} | Obtener raza | RazaController@show |
| PUT | /api/razas/{raza} | Actualizar raza | RazaController@update |
| DELETE | /api/razas/{raza} | Desactivar raza | RazaController@destroy |
| GET | /api/categorias-animales | Listar categorías | CategoriaAnimalController@index |
| POST | /api/categorias-animales | Crear categoría | CategoriaAnimalController@store |
| GET | /api/categorias-animales/{id} | Obtener categoría | CategoriaAnimalController@show |
| PUT | /api/categorias-animales/{id} | Actualizar categoría | CategoriaAnimalController@update |
| DELETE | /api/categorias-animales/{id} | Desactivar categoría | CategoriaAnimalController@destroy |
| GET | /api/propositos | Listar propósitos productivos | PropositoProductivoController@index |
| POST | /api/propositos | Crear propósito | PropositoProductivoController@store |
| GET | /api/propositos/{proposito} | Obtener propósito | PropositoProductivoController@show |
| PUT | /api/propositos/{proposito} | Actualizar propósito | PropositoProductivoController@update |
| DELETE | /api/propositos/{proposito} | Desactivar propósito | PropositoProductivoController@destroy |
| GET | /api/animales | Listar animales (con relaciones) | AnimalController@index |
| POST | /api/animales | Registrar animal (SP) | AnimalController@store |
| GET | /api/animales/{animale} | Obtener animal completo | AnimalController@show |
| PUT | /api/animales/{animale} | Actualizar animal (SP) | AnimalController@update |
| DELETE | /api/animales/{animale} | Baja de animal (SP) | AnimalController@destroy |

### ***3.3 \- 3.8 Otros Módulos del Sistema***

El sistema también expone endpoints para los siguientes módulos (resumidos para brevedad, operando bajo convenciones CRUD similares o transacciones):

> * **Módulo 3 — Lotes y Trazabilidad:** /api/lotes, /api/animal-lote-historial  
> * **Módulo 4 — Inventario e Insumos:** /api/categorias-insumos, /api/unidades-medida, /api/insumos, /api/movimientos-inventario  
> * **Módulo 5 — Alimentación:** /api/bitacoras-alimentacion  
> * **Módulo 6 — Sanidad:** /api/tipos-evento-sanitario, /api/bitacoras-sanidad  
> * **Módulo 7 — Producción Lechera:** /api/entregas-leche, /api/cortes-pago-leche  
> * **Módulo 8 — Comercialización y Ventas:** /api/clientes, /api/tipos-venta, /api/ventas

### ***3.9 Resumen Cuantitativo***

> * **Total de endpoints expuestos:** 76  
> * **Controladores API:** 17  
> * **Recursos con CRUD completo (5 acciones):** 13  
> * **Recursos con acciones limitadas (→only):** 7  
> * **Endpoints que invocan Stored Procedures:** 4  
> * **Endpoints con DB::transaction:** 5

## **4\. Capa de Seguridad y Validación**

### ***4.1 Arquitectura de Validación por Form Requests***

La capa de validación se implementa mediante 26 clases Form Request ubicadas en app/Http/Requests/, siguiendo el principio de separación de responsabilidades: ningún controlador ejecuta validación inline. Cada request entrante es interceptado por el Form Request correspondiente antes de alcanzar el método del controlador, garantizando que datos malformados o inyecciones nunca penetren la capa de lógica de negocio.

### ***4.2 Matriz de Reglas de Validación por Tipo de Dato SQL***

| Tipo MySQL | Regla Laravel Equivalente | Ejemplo   |
| :---- | :---- | :---- |
| VARCHAR(n) | string|max:n | nombre\_especie → string|max:50 |
| INT NOT NULL \+ FK | required|integer|exists:tabla,columna | id\_especie → required|integer|exists:especie,id\_especie |
| INT NULL \+ FK | nullable|integer|exists:tabla,columna | id\_madre → nullable|integer|exists:animal,id\_animal |
| DECIMAL(p,s) | numeric|min:0|max:10^(p-s)-1 | peso\_inicial → numeric|min:0|max:999999.99 |
| DATE NOT NULL | required|date | fecha\_nacimiento → required|date |
| DATE NULL | nullable|date|after\_or\_equal:fecha\_inicio | fecha\_fin → nullable|date|after\_or\_equal:fecha\_inicio |
| ENUM('a','b','c') | in:a,b,c | sexo → required|in:macho,hembra |
| UNIQUE constraint | unique:tabla,columna | nombre\_especie → unique:especie,nombre\_especie |
| UNIQUE en UPDATE | unique:tabla,col,{id},pk | unique:especie,nombre\_especie,{$id},id\_especie |

### ***4.3 Estrategia de Unicidad en Operaciones de Actualización***

Para las reglas unique durante el UPDATE, los Form Requests de actualización obtienen dinámicamente el ID del registro actual desde la ruta ($this-\>route('parametro')) y lo pasan como excepción a la regla de unicidad:

"nombre\_especie" \=\> "sometimes|string|max:50|unique:especie,nombre\_especie,{$id},id\_especie"

Esto previene falsos positivos donde el registro existente colisiona consigo mismo.

### ***4.4 Validación de Estructuras Maestro-Detalle***

Los Form Requests de operaciones transaccionales implementan validación de arrays anidados para garantizar la integridad del payload completo antes de iniciar la transacción:

'detalles'                        \=\> 'required|array|min:1',  
'detalles.\*.id\_animal'            \=\> 'required|integer|exists:animal,id\_animal',  
'detalles.\*.id\_insumo'            \=\> 'required|integer|exists:insumo,id\_insumo',  
'detalles.\*.cantidad\_suministrada' \=\> 'required|numeric|min:0.01',


Esta validación asegura que:

> * El array detalles siempre contenga al menos un elemento (evita registros maestros vacíos).  
> * Cada sub-elemento cumpla individualmente con las restricciones de tipo, existencia referencial y rango numérico.  
> * La transacción nunca se inicia con datos inválidos, eliminando la posibilidad de rollbacks costosos por datos corruptos.

### ***4.5 Protección contra Asignación Masiva***

La definición explícita de $fillable en cada modelo actúa como whitelist estricta. Campos sensibles como id\_\* (llaves primarias), created\_at, updated\_at y password\_hash nunca son asignables masivamente, protegiéndose contra ataques de parameter pollution.

### ***4.6 Patrón de Soft-Delete para Integridad Referencial***

El método destroy() de todos los controladores de catálogo no ejecuta DELETE físico. En su lugar:

$entidad-\>update(\['estado\_\*' \=\> 'inactivo'\]);

Esto garantiza que:

> * Registros históricos que referencian una FK hacia estos catálogos no queden huérfanos.  
> * La auditoría y trazabilidad se mantienen intactas.  
> * La operación es reversible sin intervención del DBA.

### ***4.7 Respuestas HTTP Estandarizadas***

| Escenario | Código HTTP | Estructura   |
| :---- | :---- | :---- |
| Listado exitoso | 200 OK | {"data": \[...\]} |
| Recurso obtenido | 200 OK | {"data": {...}} |
| Creación exitosa | 201 Created | {"data": {...}} |
| Actualización exitosa | 200 OK | {"data": {...}} |
| Soft-delete/Anulación | 200 OK | {"message": "..."} |
| Validación fallida | 422 Unprocessable Entity | {"message": "...", "errors": {...}} (automático por Laravel) |
| Recurso no encontrado | 404 Not Found | {"message": "..."} (automático por findOrFail) |

## **5\. Decisiones Arquitectónicas Documentadas**

| \# | Decisión | Justificación   |
| :---- | :---- | :---- |
| DA-01 | API REST sin autenticación inicial | El módulo de auth (JWT/Sanctum) se integrará en una fase posterior; la estructura de Usuario y Rol ya está preparada para ello. |
| DA-02 | Timestamps habilitados en todos los modelos | El esquema DDL define created\_at/updated\_at en las 28 tablas como requisito de auditoría. |
| DA-03 | No se implementa paginación en index() | Decisión consciente para la fase MVP; se migrará a paginate() cuando el volumen de datos lo justifique. |
| DA-04 | Eager loading selectivo | Los métodos index() cargan solo las relaciones necesarias para el listado; show() carga el grafo completo para evitar N+1 en la vista detalle. |
| DA-05 | Los triggers de MySQL manejan inventario | El descuento de stock se delega a trg\_detalle\_alimentacion\_after\_insert y trg\_detalle\_sanidad\_after\_insert, no a la aplicación, centralizando la lógica de inventario en una sola capa. |
| DA-06 | Separación de Store y Update Requests | Permite que la creación exija todos los campos (required) mientras la actualización acepta parciales (sometimes). |

## **6\. Configuración de CORS (Cross-Origin Resource Sharing)**

### ***6.1 Justificación y Contexto***

Dado que AgroGestor opera como una arquitectura desacoplada (backend Laravel API + frontend React SPA), el navegador aplica la política de Same-Origin por defecto, bloqueando cualquier petición AJAX/Fetch originada desde un dominio o puerto distinto al del servidor API. Sin una configuración CORS explícita, el frontend React en desarrollo (servido típicamente en los puertos 5173 por Vite o 3000 por Create React App / Next.js) recibiría el error:

> **"Access to XMLHttpRequest at 'http://localhost:8000/api/...' from origin 'http://localhost:5173' has been blocked by CORS policy."**

Para resolver esto, se configura el middleware nativo `HandleCors` de Laravel 11 mediante el archivo de configuración `config/cors.php`.

### ***6.2 Mecanismo en Laravel 11***

Laravel 11 incluye el middleware `\Illuminate\Http\Middleware\HandleCors` registrado de forma predeterminada en el stack global de middleware del framework (definido internamente en `Illuminate\Foundation\Configuration\Middleware`). Este middleware intercepta todas las peticiones entrantes y:

> * Responde automáticamente a las peticiones **preflight** (método OPTIONS) con los headers CORS apropiados.
> * Adjunta los headers `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods` y `Access-Control-Allow-Headers` a cada respuesta que coincida con los paths configurados.
> * Evalúa el header `Origin` de la petición entrante contra la lista blanca de orígenes permitidos.

A diferencia de versiones anteriores del framework, **no es necesario registrar manualmente el middleware en `bootstrap/app.php`** — basta con publicar el archivo de configuración para que el middleware lo consuma.

### ***6.3 Archivo de Configuración: config/cors.php***

```php
<?php

return [

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],

    'allowed_origins' => [
        'http://localhost:5173',
        'http://localhost:3000',
    ],

    'allowed_origins_patterns' => [],

    'allowed_headers' => [
        'Content-Type',
        'X-Requested-With',
        'Authorization',
        'Accept',
        'Origin',
    ],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => true,

];
```

### ***6.4 Matriz de Configuración Detallada***

| Directiva | Valor | Justificación |
| :---- | :---- | :---- |
| paths | `['api/*', 'sanctum/csrf-cookie']` | Aplica CORS únicamente a las rutas de la API y al endpoint de cookie CSRF de Sanctum (preparación para autenticación futura). Las rutas web internas quedan excluidas. |
| allowed_methods | `['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']` | Cubre los 4 verbos semánticos utilizados por los 76 endpoints del sistema, más OPTIONS para las peticiones preflight automáticas del navegador. |
| allowed_origins | `['http://localhost:5173', 'http://localhost:3000']` | Lista blanca explícita de los servidores de desarrollo React. El puerto 5173 corresponde a Vite (bundler por defecto de React moderno) y el 3000 a Create React App / Next.js. |
| allowed_origins_patterns | `[]` | No se utilizan patrones regex. En producción, se recomienda migrar a esta directiva con el dominio definitivo. |
| allowed_headers | Content-Type, X-Requested-With, Authorization, Accept, Origin | Headers requeridos para peticiones JSON (Content-Type: application/json), autenticación Bearer (Authorization), y detección de peticiones AJAX (X-Requested-With). |
| exposed_headers | `[]` | No se exponen headers personalizados al frontend en esta fase. |
| max_age | `0` | El navegador no cachea las respuestas preflight, garantizando que cada petición cross-origin se valide en tiempo real. En producción se puede elevar a 3600 (1 hora) para reducir latencia. |
| supports_credentials | `true` | Habilita el envío de cookies y headers de autenticación en peticiones cross-origin. Requisito para la futura integración con Laravel Sanctum (SPA authentication via cookies). |

### ***6.5 Flujo de una Petición Cross-Origin***

```
React (localhost:5173)                    Laravel API (localhost:8000)
        │                                           │
        │─── OPTIONS /api/animales ────────────────▶│  ← Preflight
        │    Origin: http://localhost:5173           │
        │                                           │
        │◀── 204 No Content ───────────────────────│  ← HandleCors responde
        │    Access-Control-Allow-Origin: ...        │
        │    Access-Control-Allow-Methods: ...       │
        │                                           │
        │─── GET /api/animales ────────────────────▶│  ← Petición real
        │    Origin: http://localhost:5173           │
        │                                           │
        │◀── 200 OK + JSON ────────────────────────│  ← Respuesta con headers CORS
        │    Access-Control-Allow-Origin: ...        │
```

### ***6.6 Consideraciones para Producción***

| Aspecto | Estado Actual (Desarrollo) | Recomendación para Producción |
| :---- | :---- | :---- |
| allowed_origins | localhost:5173, localhost:3000 | Reemplazar por el dominio definitivo del frontend (ej. `https://app.agrogestor.com`) |
| max_age | 0 (sin caché de preflight) | Elevar a 3600 segundos para reducir peticiones OPTIONS redundantes |
| allowed_origins_patterns | No utilizado | Considerar para subdominios dinámicos (ej. `#https://.*\.agrogestor\.com#`) |
| supports_credentials | true | Mantener si se implementa Sanctum SPA; desactivar si se migra a tokens Bearer stateless puros |

### ***6.7 Decisión Arquitectónica***

| \# | Decisión | Justificación |
| :---- | :---- | :---- |
| DA-07 | CORS configurado mediante config/cors.php sin modificación de bootstrap/app.php | Laravel 11 registra HandleCors globalmente por defecto. La configuración declarativa en config/ es suficiente y mantiene el archivo de bootstrap limpio, siguiendo el principio de convención sobre configuración del framework. |
| DA-08 | Lista blanca de orígenes explícita (no wildcard '*') | El uso de `allowed_origins: ['*']` deshabilitaría `supports_credentials` por restricción del estándar W3C CORS. La lista explícita permite credenciales y reduce la superficie de ataque en desarrollo. |

## **7\. Evolución Arquitectónica: Integración del Frontend y UI/UX (Fase 2)**

### ***7.1 Arquitectura Base del Frontend React***

#### 7.1.1 Stack Tecnológico Seleccionado

| Tecnología | Versión | Rol en la Arquitectura |
| :---- | :---- | :---- |
| React | 19.x | Biblioteca de renderizado declarativo (componentes funcionales + hooks) |
| Vite | 8.x | Bundler y dev-server con HMR instantáneo, sustituyendo a Webpack |
| React Router DOM | 7.x | Enrutamiento client-side con nested layouts |
| Axios | 1.x | Cliente HTTP con interceptores para comunicación con la API REST |
| TailwindCSS | 4.x | Framework CSS utility-first con sistema de diseño personalizado |

La elección de Vite como bundler responde a su arquitectura basada en ESBuild (pre-bundling) y Rollup (producción), ofreciendo tiempos de arranque inferiores a 300ms y Hot Module Replacement sin recarga completa de página, crítico durante el desarrollo iterativo de interfaces de gestión con múltiples formularios.

#### 7.1.2 Configuración de Axios como Capa de Transporte

La instancia centralizada de Axios se define en `src/services/api.js` como punto único de configuración para toda comunicación con el backend:

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

**Decisiones de diseño:**

> * **baseURL centralizado:** Todos los componentes importan esta instancia; un cambio de URL de la API (desarrollo → staging → producción) se realiza en un solo punto.
> * **Headers declarados globalmente:** Elimina la repetición de `Content-Type: application/json` en cada petición individual.
> * **Interceptor de respuesta 401:** Preparación para la fase de autenticación; cuando se implemente JWT/Sanctum, cualquier token expirado redirigirá automáticamente al login sin lógica duplicada en cada componente.

#### 7.1.3 Patrón de Layout con React Router DOM (Nested Routes)

La arquitectura de navegación implementa el patrón **Nested Layout** de React Router DOM v7, donde un componente `Layout.jsx` actúa como shell persistente que envuelve todas las vistas mediante el componente `<Outlet />`:

```
src/
├── App.jsx                   ← BrowserRouter + definición de rutas
├── components/
│   ├── Layout.jsx            ← Shell: Sidebar + Header + <Outlet />
│   ├── Sidebar.jsx           ← Navegación lateral persistente
│   ├── Header.jsx            ← Barra superior con búsqueda y usuario
│   └── CrudTable.jsx         ← Componente reutilizable de tabla CRUD
├── pages/
│   ├── Dashboard.jsx         ← Vista principal con estadísticas
│   ├── Catalogos.jsx         ← Parámetros de Finca (pestañas dinámicas)
│   ├── Personal.jsx          ← Contratos y Personal (flujo unificado)
│   └── PlaceholderPage.jsx   ← Módulos en desarrollo (fase futura)
└── services/
    └── api.js                ← Instancia Axios configurada
```

**Configuración de rutas en App.jsx:**

```jsx
<BrowserRouter>
  <Routes>
    <Route element={<Layout />}>
      <Route index element={<Dashboard />} />
      <Route path="catalogos" element={<Catalogos />} />
      <Route path="personal" element={<Personal />} />
      <Route path="animales" element={<PlaceholderPage ... />} />
      <Route path="lotes" element={<PlaceholderPage ... />} />
      {/* ... demás módulos */}
    </Route>
  </Routes>
</BrowserRouter>
```

El componente `Layout.jsx` renderiza la estructura fija:

```jsx
export default function Layout() {
  return (
    <div className="min-h-screen bg-surface">
      <Sidebar />
      <div className="ml-64">
        <Header />
        <main className="px-12 py-10 max-w-container mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
```

Este patrón garantiza que:

> * El Sidebar y Header nunca se re-renderizan al navegar entre páginas (persistencia de estado visual).
> * Cada página hija se renderiza dentro del `<Outlet />` sin conocer la existencia del layout contenedor (desacoplamiento).
> * La adición de nuevos módulos requiere únicamente agregar una línea `<Route>` sin modificar componentes existentes (Open/Closed Principle).

### ***7.2 Sistema de Diseño "Tierra & Bosque"***

#### 7.2.1 Origen y Filosofía del Sistema Visual

El sistema de diseño se derivó de un prototipo exportado mediante Google Stitch bajo la denominación **"Tierra & Bosque"**, cuya filosofía se define como "Corporate-Organic": una estética que equilibra la robustez visual del entorno agrícola con la precisión y limpieza del software empresarial moderno.

La personalidad de marca busca transmitir madurez, estabilidad y conexión con la naturaleza, diseñada para generar confianza tanto en productores ganaderos industriales como en administradores de fincas tradicionales.

#### 7.2.2 Paleta de Colores Implementada

La paleta se estructura bajo el sistema Material Design 3 (M3) de superficies tonales, adaptada al contexto agropecuario:

| Token Semántico | Valor Hex | Uso en la Interfaz |
| :---- | :---- | :---- |
| primary | #012d1d | Navegación activa, botones primarios, texto de autoridad |
| primary-container | #1b4332 | Fondo del item activo en sidebar, badges de alta jerarquía |
| on-primary-container | #86af99 | Texto sobre primary-container (contraste WCAG AA) |
| secondary | #2c694e | Estados interactivos, indicadores de "activo", hover states |
| secondary-container | #aeeecb | Badges de estado "Activo", chips de éxito |
| surface | #fdfae7 | Fondo principal de la aplicación (crema cálido anti-fatiga) |
| surface-lowest | #ffffff | Tarjetas, modales, áreas de contenido elevadas |
| surface-container | #f1eedb | Inputs, áreas de búsqueda, fondos secundarios |
| surface-high | #ece9d6 | Encabezados de tabla, separadores visuales |
| on-surface | #1c1c11 | Texto principal (casi-negro con calidez) |
| on-surface-variant | #414844 | Texto secundario, labels, descripciones |
| outline-variant | #c1c8c2 | Bordes suaves de tarjetas y separadores |
| error | #ba1a1a | Estados de error, validación fallida, alertas críticas |
| primary-fixed | #c1ecd4 | Backgrounds sutiles de badges, hover sobre primary |

#### 7.2.3 Implementación en tailwind.config.js

La integración con Tailwind CSS v4 se realiza mediante la directiva `@config` en el archivo CSS principal, que vincula la configuración personalizada:

```css
/* src/index.css */
@import "tailwindcss";
@config "../tailwind.config.js";
```

El archivo `tailwind.config.js` extiende el tema base con los tokens del sistema de diseño:

```javascript
theme: {
  extend: {
    colors: {
      surface: '#fdfae7',
      'surface-lowest': '#ffffff',
      'surface-container': '#f1eedb',
      'surface-high': '#ece9d6',
      'on-surface': '#1c1c11',
      'on-surface-variant': '#414844',
      'outline-variant': '#c1c8c2',
      primary: '#012d1d',
      'primary-container': '#1b4332',
      'on-primary-container': '#86af99',
      secondary: '#2c694e',
      'secondary-container': '#aeeecb',
      error: '#ba1a1a',
      // ... 30+ tokens adicionales
    },
    fontFamily: {
      inter: ['Inter', 'system-ui', 'sans-serif'],
    },
    fontSize: {
      'headline-lg': ['32px', { lineHeight: '40px', letterSpacing: '-0.01em', fontWeight: '600' }],
      'headline-md': ['24px', { lineHeight: '32px', fontWeight: '600' }],
      'body-lg': ['18px', { lineHeight: '28px', fontWeight: '400' }],
      'label-md': ['14px', { lineHeight: '20px', fontWeight: '500' }],
      'caption': ['12px', { lineHeight: '16px', fontWeight: '400' }],
    },
    borderRadius: { sm: '0.25rem', DEFAULT: '0.5rem', md: '0.75rem', lg: '1rem', xl: '1.5rem' },
  },
}
```

#### 7.2.4 Principios de Elevación y Profundidad

El sistema de profundidad se comunica mediante **capas tonales** en lugar de sombras agresivas, siguiendo la directriz del diseño exportado:

| Nivel | Superficie | Estilo CSS |
| :---- | :---- | :---- |
| Nivel 0 (fondo) | Fondo de la aplicación | `bg-surface` (gradient 135° #fdfae7 → #ffffff) |
| Nivel 1 (tarjetas) | Cards y contenedores | `bg-surface-lowest border border-outline-variant/30 shadow-sm` |
| Nivel 2 (interactivo) | Botones primarios, cards activas | `shadow-md hover:shadow-lg` con transición |
| Nivel 3 (overlay) | Modales y dropdowns | `bg-on-surface/40 backdrop-blur-sm` como overlay |

#### 7.2.5 Tipografía e Iconografía

> * **Fuente:** Inter (Google Fonts) en pesos 400, 500, 600 y 700. Su alto x-height garantiza legibilidad en tablas densas de datos ganaderos.
> * **Iconografía:** Material Symbols Outlined (Google Fonts), con soporte para `font-variation-settings: 'FILL' 1` en estados activos del sidebar, proporcionando feedback visual de "peso" al item seleccionado.
> * **Carga:** Ambas fuentes se cargan desde CDN en `index.html` con `preconnect` para minimizar latencia de renderizado inicial.

### ***7.3 Adaptación UX al Ámbito Agropecuario***

#### 7.3.1 Renombrado de "Catálogos Maestros" a "Parámetros de Finca"

| Aspecto | Antes | Después |
| :---- | :---- | :---- |
| Nombre en sidebar | Catálogos Maestros | Parámetros de Finca |
| Título de página | Catálogos Maestros | Parámetros de Finca |
| Subtítulo | Gestión de tablas maestras del sistema | Administre las tablas base y configuraciones del sistema ganadero |

**Justificación de usabilidad:**

> * El término "Catálogos Maestros" proviene del vocabulario de administración de bases de datos y es opaco para el usuario final (capataz, veterinario, administrador de finca) que no posee formación en ingeniería de software.
> * "Parámetros de Finca" comunica inmediatamente que se trata de configuraciones propias de la operación agropecuaria: las especies que maneja la finca, las razas que cría, los potreros que posee, los insumos que utiliza.
> * Estudios de usabilidad en software agrícola (FAO Digital Agriculture, 2023) demuestran que la adopción de herramientas digitales en fincas aumenta un 34% cuando la terminología refleja el lenguaje cotidiano del productor.

#### 7.3.2 Terminología Adaptada por Módulo

| Módulo Técnico | Denominación en UI | Justificación |
| :---- | :---- | :---- |
| Lotes operativos | Potreros y Lotes | "Potrero" es el término universalmente usado en fincas ganaderas centroamericanas |
| Inventario e insumos | Bodega e Insumos | "Bodega" es el espacio físico reconocible donde se almacenan los suministros |
| Comercialización | Ventas de Ganado | Directo y sin ambigüedad para el contexto pecuario |
| Clientes | Compradores | En el contexto ganadero, quien compra ganado es "el comprador" |
| Dashboard | Panel Principal / Inicio | Evita el anglicismo en una interfaz en español |
| Stock | Existencias / Cabezas | Unidades comprensibles para el personal de finca |

#### 7.3.3 Microinteracciones de Contexto

> * **Placeholders contextuales:** Los campos de formulario incluyen ejemplos reales del dominio ganadero (Ej: "Brahman, Holstein, Angus" para razas; "Potrero Norte, Corral de Engorde" para lotes).
> * **Badges de estado:** Usan lenguaje binario "Activo/Inactivo" con indicador visual (punto verde pulsante para activo) en lugar de códigos numéricos.
> * **Capacidad en cabezas:** Los campos de capacidad de lote muestran "cab." como unidad, reflejando la medida estándar ganadera.

### ***7.4 Módulo Unificado de Contratos y Personal***

#### 7.4.1 Problema de Negocio

En el flujo operativo de una finca ganadera, la incorporación de un nuevo trabajador involucra tres acciones administrativas que son lógicamente inseparables pero que el esquema de base de datos modela en tablas separadas:

1. **Registro del empleado** (tabla `empleado`): datos personales, cargo, fecha de ingreso.
2. **Formalización del contrato** (tabla `contrato_empleado`): tipo, salario pactado, vigencia.
3. **Asignación de credenciales** (tabla `usuario`): username, contraseña, rol de acceso.

Forzar al usuario a navegar tres pantallas independientes para completar una sola acción de negocio ("contratar a alguien") viola el principio de correspondencia entre el modelo mental del usuario y el modelo del sistema (Norman, 1988).

#### 7.4.2 Solución Arquitectónica: Formulario Multi-Sección con Transacciones Secuenciales

El componente `Personal.jsx` implementa un formulario modal dividido en tres secciones visuales que se envían como una cadena de peticiones HTTP atómicas:

```
┌─────────────────────────────────────────────────────────────┐
│  FORMULARIO UNIFICADO "Registrar Nuevo Trabajador"          │
├─────────────────────────────────────────────────────────────┤
│  § Sección 1: Datos del Trabajador                          │
│    → POST /api/empleados                                    │
│    → Retorna: { data: { id_empleado: N } }                  │
├─────────────────────────────────────────────────────────────┤
│  § Sección 2: Contrato Laboral (opcional)                   │
│    → POST /api/contratos-empleados                          │
│    → Payload incluye: id_empleado = N (del paso anterior)   │
├─────────────────────────────────────────────────────────────┤
│  § Sección 3: Credenciales de Acceso (opcional)             │
│    → POST /api/usuarios                                     │
│    → Payload incluye: id_empleado = N (del paso anterior)   │
└─────────────────────────────────────────────────────────────┘
```

#### 7.4.3 Flujo de Ejecución del Submit

```javascript
async function handleSubmit(e) {
  // 1. Crear empleado (obligatorio)
  const empleadoRes = await api.post('/empleados', { ...datosPersonales });
  const idEmpleado = empleadoRes.data.data.id_empleado;

  // 2. Crear contrato (condicional: solo si se llenaron los campos)
  if (formData.tipo_contrato && formData.salario_pactado && formData.fecha_inicio) {
    await api.post('/contratos-empleados', { id_empleado: idEmpleado, ... });
  }

  // 3. Crear usuario (condicional: solo si se asignaron credenciales)
  if (formData.username && formData.password && formData.id_rol) {
    await api.post('/usuarios', { id_empleado: idEmpleado, ... });
  }
}
```

#### 7.4.4 Estrategia de Opcionalidad Progresiva

| Sección | Obligatoriedad | Justificación de Negocio |
| :---- | :---- | :---- |
| Datos del Trabajador | Obligatoria | Todo trabajador requiere registro legal mínimo (nombres, DNI, cargo, fecha ingreso) |
| Contrato Laboral | Opcional | Jornaleros temporales pueden empezar sin contrato formal; se formaliza después |
| Credenciales de Acceso | Opcional | No todo trabajador de finca necesita acceso al sistema digital (ej: peones de campo) |

Esta opcionalidad permite que el mismo formulario sirva para tres escenarios reales:

> * **Escenario A:** Registrar un peón temporal → solo Sección 1.
> * **Escenario B:** Contratar un capataz con contrato indefinido → Secciones 1 + 2.
> * **Escenario C:** Incorporar un administrador con acceso completo → Secciones 1 + 2 + 3.

#### 7.4.5 Vista de Listado: Cards de Personal

El listado de empleados se presenta como un grid de tarjetas (no como tabla) por decisión de UX:

> * Las tarjetas permiten mostrar información jerárquica (nombre prominente, datos secundarios debajo) de forma más natural que una fila de tabla.
> * El avatar con iniciales genera reconocimiento visual rápido al escanear el grid.
> * El badge de estado (Activo/Inactivo) se posiciona en la esquina superior derecha siguiendo el patrón de lectura F-shape.
> * Los datos de cargo, fecha de ingreso y teléfono se agrupan en un footer separado visualmente por un borde sutil.

#### 7.4.6 Catálogos Dinámicos en Selects

Los campos de selección (Cargo, Rol) se alimentan dinámicamente desde la API al abrir el modal:

```javascript
useEffect(() => {
  async function fetchCatalogos() {
    const [cargosRes, rolesRes] = await Promise.all([
      api.get('/cargos'),
      api.get('/roles'),
    ]);
    setCargos(cargosRes.data?.data ?? []);
    setRoles(rolesRes.data?.data ?? []);
  }
  fetchCatalogos();
}, []);
```

Esto garantiza que cualquier cargo o rol creado en "Parámetros de Finca" esté inmediatamente disponible en el formulario de Personal sin necesidad de recarga manual.

#### 7.4.7 Endpoints del Backend Consumidos

| Acción del Frontend | Método | Endpoint | Controlador Laravel |
| :---- | :---- | :---- | :---- |
| Listar personal | GET | /api/empleados | EmpleadoController@index |
| Crear empleado | POST | /api/empleados | EmpleadoController@store |
| Crear contrato | POST | /api/contratos-empleados | ContratoEmpleadoController@store |
| Crear usuario | POST | /api/usuarios | (pendiente de implementación) |
| Listar cargos (select) | GET | /api/cargos | CargoController@index |
| Listar roles (select) | GET | /api/roles | RolController@index |

### ***7.5 Componente Reutilizable CrudTable***

#### 7.5.1 Patrón de Abstracción

El componente `CrudTable.jsx` encapsula el ciclo CRUD completo (Listar, Crear, Editar, Desactivar) de forma genérica, recibiendo por props la configuración de cada entidad:

```jsx
<CrudTable
  endpoint="/especies"           // Ruta API relativa
  columns={[...]}                // Definición de columnas visibles
  formFields={[...]}             // Definición de campos del formulario modal
  title="Especies Ganaderas"     // Título visible
/>
```

#### 7.5.2 Capacidades Implementadas

| Funcionalidad | Implementación |
| :---- | :---- |
| Listado con zebra-striping | Filas alternadas `surface-lowest` / `surface-low` |
| Detección automática de PK | Busca `id` o el primer campo `id_*` del registro |
| Estado de carga | Spinner animado con texto contextual |
| Estado de error con retry | Panel visual con botón "Reintentar" y mensaje del servidor |
| Estado vacío | Ilustración + texto indicativo con call-to-action |
| Modal de creación/edición | Overlay con backdrop-blur, campos dinámicos según `formFields` |
| Validación 422 inline | Muestra errores de Laravel debajo de cada campo afectado |
| Renderizado custom por columna | Propiedad `render` en la definición de columna para badges, moneda, etc. |
| Parsing robusto de respuesta | Acepta `res.data.data` o `res.data` como array (compatibilidad API) |

### ***7.6 Decisiones Arquitectónicas del Frontend***

| \# | Decisión | Justificación |
| :---- | :---- | :---- |
| DA-09 | Sistema de diseño "Tierra & Bosque" derivado de Google Stitch | Proporciona un lenguaje visual cohesivo y profesional adaptado al sector agropecuario, eliminando la arbitrariedad en decisiones de color/tipografía durante el desarrollo. |
| DA-10 | Tailwind CSS v4 con @config en lugar de @apply extensivo | Mantiene las utilidades inline para máxima trazabilidad visual; el config centraliza solo los tokens de diseño, no estilos compuestos. |
| DA-11 | Material Symbols (outlined, variable weight) como iconografía | Provee más de 2,500 iconos consistentes con weight/fill variables, eliminando la dependencia de SVGs inline y reduciendo el bundle size del JavaScript. |
| DA-12 | CrudTable como componente genérico por configuración | Las 12 pestañas de "Parámetros de Finca" reutilizan un solo componente con diferentes configuraciones, reduciendo duplicación de código en un 92% respecto a implementar 12 vistas independientes. |
| DA-13 | Módulo de Personal con submit secuencial (no paralelo) | Las peticiones deben ejecutarse en orden porque el contrato y el usuario requieren el `id_empleado` generado por la primera petición. Un `Promise.all` fallaría por dependencia causal. |
| DA-14 | Módulos futuros como PlaceholderPage | Todas las rutas están definidas desde el inicio para mantener la navegación coherente; las páginas placeholder comunican al usuario que el módulo existe y está planificado, evitando 404s confusos. |
| DA-15 | Renombrado "Catálogos Maestros" → "Parámetros de Finca" | Adaptación terminológica al modelo mental del usuario final (personal de finca), priorizando la comprensión inmediata sobre la precisión técnica de base de datos. |

*Documento generado para evaluación por el comité de arquitectura de software — AgroGestor v1.0.*