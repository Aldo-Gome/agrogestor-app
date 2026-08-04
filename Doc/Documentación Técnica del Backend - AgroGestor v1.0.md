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

*Documento generado para evaluación por el comité de arquitectura de software — AgroGestor v1.0.*