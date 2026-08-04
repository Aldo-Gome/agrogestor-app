# **Diccionario de Datos y Lógica de Negocio - AgroGestor**

Este documento establece el modelo de datos relacional y las reglas de negocio transaccionales del sistema AgroGestor. Ha sido diseñado para que el equipo de desarrollo comprenda la arquitectura de la base de datos en MySQL y cómo esta respalda los procesos operativos de la finca a través del backend en Laravel.

## **1. Tablas Catálogo (Datos Maestros)**
Las tablas catálogo almacenan la información de configuración del sistema. Se encargan de poblar las listas desplegables en el frontend (React) y asegurar la normalización. Utilizan la convención **id\_nombre** para sus llaves primarias.

|Tabla|Atributos (Snake Case)|<p>Descripción de la Lógica</p><p> </p>|
| :- | :- | :- |
|**especies**|id\_especie (PK), nombre\_especie, descripcion\_especie|Diferencia entre bovinos (vacas, toros) y equinos (caballos, yeguas).|
|**razas**|id\_raza (PK), nombre\_raza, id\_especie (FK)|Catálogo de razas, dependiente de la especie seleccionada.|
|**propositos**|id\_proposito (PK), nombre\_proposito|Clasifica el objetivo productivo: Lechero, Carne, Doble Propósito.|
|**categorias\_animales**|id\_categoria\_animal (PK), nombre\_categoria, descripcion\_categoria, id\_especie (FK)|Define el ciclo de vida (Ternero, Vaquilla, Vaca Parida, Toro, Caballo). Facilita las transiciones de estado sin escribir texto manual.|
|**roles**|id\_rol (PK), nombre\_rol, descripcion\_rol|Define niveles de acceso (Administrador, Trabajador de Finca, etc.).|
|**cargos**|id\_cargo (PK), nombre\_cargo, salario\_base|Puestos de trabajo dentro de la finca.|
|**empleados**|id\_empleado (PK), nombres\_empleado, apellidos\_empleado, identidad\_dni, telefono\_contacto, direccion\_residencia|Datos personales del personal contratado.|
|**usuarios**|id\_usuario (PK), id\_empleado (FK), nombre\_usuario, password\_hash, id\_rol (FK), estado\_usuario|Credenciales de acceso al sistema ligadas a un empleado.|
|**lotes**|id\_lote (PK), nombre\_lote, tipo\_lote, estado\_lote|Agrupaciones operativas permanentes (Ej. Lote de ordeño diario).|
|**insumos**|id\_insumo (PK), nombre\_insumo, tipo\_insumo, unidad\_medida, stock\_actual|Inventario unificado. El campo *tipo\_insumo* diferencia si es Alimento, Vacuna, Vitamina, etc.|

## **2. Tablas Transaccionales y Operativas**
Estas tablas registran la actividad diaria. Utilizan **id** como llave primaria estándar para facilitar el mapeo con el ORM Eloquent en Laravel.

|Tabla|Atributos (Snake Case)|<p>Propósito Transaccional</p><p> </p>|
| :- | :- | :- |
|**contratos\_empleados**|id (PK), id\_empleado (FK), id\_cargo (FK), fecha\_inicio\_contrato, fecha\_fin\_contrato, salario\_acordado, estado\_contrato|Historial de contrataciones de los empleados en la finca.|
|**animales**|id (PK), numero\_arete, alias\_nombre, fecha\_nacimiento, peso\_inicial, sexo\_animal, id\_especie (FK), id\_raza (FK), id\_categoria\_animal (FK), id\_proposito (FK), estado\_actual|Registro central del hato. El *numero\_arete* permite valores nulos para registrar equinos que se identifican por alias.|
|**detalle\_lote\_animal**|id (PK), id\_lote (FK), id\_animal (FK), fecha\_ingreso\_lote, fecha\_salida\_lote, estado\_en\_lote|Historial de pertenencia a un lote operativo.|
|**movimientos\_inventario**|id (PK), id\_insumo (FK), tipo\_movimiento, fecha\_movimiento, cantidad, costo\_unitario, costo\_total|Registro de compras o ajustes de insumos (comida o medicamentos).|

### **2.1 Módulo de Alimentación (Maestro-Detalle)**
- **bitacora\_alimentacion:** id (PK), fecha\_alimentacion, turno\_alimentacion, id\_usuario (FK).
- **detalle\_bitacora\_alimentacion:** id (PK), id\_bitacora\_alimentacion (FK), id\_animal (FK), id\_insumo (FK), cantidad\_porcion\_asignada.

### **2.2 Módulo de Sanidad (Maestro-Detalle)**
- **registro\_sanitario:** id (PK), fecha\_aplicacion, id\_insumo (FK), motivo\_aplicacion, id\_usuario (FK).
- **detalle\_registro\_sanitario:** id (PK), id\_registro\_sanitario (FK), id\_animal (FK), dosis\_aplicada.

### **2.3 Módulo de Producción Lechera**
- **registro\_entregas\_diarias:** id (PK), id\_lote (FK), fecha\_entrega, total\_litros\_entregados, id\_corte\_pago (FK), id\_usuario (FK).
- **detalle\_ordeno\_animal:** id (PK), id\_registro\_entrega (FK), id\_animal (FK), litros\_producidos\_vaca.
- **cortes\_pago\_leche:** id (PK), fecha\_dia\_pago, fecha\_inicio\_calculo, fecha\_fin\_calculo, total\_litros\_semana, precio\_por\_litro, monto\_total\_pagado, estado\_pago.

### **2.4 Módulo de Comercialización y Ventas**
- **ventas:** id (PK), fecha\_venta, tipo\_venta, modalidad\_precio, precio\_fijo\_libra, precio\_global\_lote, total\_venta, nombre\_comprador.
- **detalle\_ventas:** id (PK), id\_venta (FK), id\_animal (FK), peso\_individual, subtotal\_animal.

## **3. Explicación de la Lógica de Negocio Central**
Para el desarrollo del backend, el sistema debe respetar las siguientes reglas operativas del mundo real:

1. **Gestión Diferenciada de Alimentos y Vacunas:** Al utilizar la estructura Maestro-Detalle, el sistema permite registrar en una sola acción que diferentes animales consumieron distintos productos. Al guardar un registro en *detalle\_bitacora\_alimentacion* o *detalle\_registro\_sanitario*, el sistema debe disparar un evento que reste automáticamente la cantidad exacta del *stock\_actual* en la tabla *insumos*.
1. **Regla de Corte de Pago de Leche (Desfase de Día):** El pago se calcula semanalmente (ej. de Sábado a Viernes). El sistema agrupará los registros de *registro\_entregas\_diarias* de ese periodo vinculándolos al *id\_corte\_pago*. La leche registrada el mismo día de pago (el sábado) será evaluada por el controlador; al estar fuera de la fecha final del corte actual, su *id\_corte\_pago* quedará nulo temporalmente, trasladándose automáticamente como el primer día del siguiente ciclo de pago.
1. **Lotes Transaccionales en Ventas:** A diferencia del ordeño, las ventas no requieren pre-crear un lote en la tabla *lotes*. La tabla *ventas* actúa como el aglutinador. Al vender por lote bajo la modalidad de peso, el usuario ingresa el *precio\_fijo\_libra* en la tabla maestra, y el sistema multiplicará este valor por el *peso\_individual* de cada animal en el *detalle\_ventas* para calcular el monto exacto. Al finalizar, el *estado\_actual* del animal cambia automáticamente a "Vendido".
1. **Evolución del Ciclo de Vida:** La tabla *categorias\_animales* rige los estados. Un ternero se transforma en novillo o vaquilla según la lógica de tiempo (12 meses o 30 meses) actualizando su *id\_categoria\_animal* sin necesidad de crear un nuevo registro en la tabla de animales, preservando su historial.
