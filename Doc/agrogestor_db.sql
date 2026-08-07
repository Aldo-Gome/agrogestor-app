-- =====================================================================================
-- AGROGESTOR - Modelo de Base de Datos para Gestión Agropecuaria (Versión Laravel + SPs)
-- Motor: MySQL 8.0+  |  Charset: utf8mb4  |  Motor de tablas: InnoDB
-- =====================================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS agrogestor CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci;
USE agrogestor;

-- =====================================================================================
-- MÓDULO 1: AUTENTICACIÓN, ROLES Y PERSONAL
-- =====================================================================================

CREATE TABLE rol (
    id_rol          INT AUTO_INCREMENT PRIMARY KEY,
    nombre_rol      VARCHAR(50)  NOT NULL UNIQUE,
    descripcion_rol VARCHAR(150) NULL,
    estado_rol      ENUM('activo','inactivo') NOT NULL DEFAULT 'activo',
    created_at      TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE cargo (
    id_cargo        INT AUTO_INCREMENT PRIMARY KEY,
    nombre_cargo    VARCHAR(80) NOT NULL UNIQUE,
    salario_base    DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    estado_cargo    ENUM('activo','inactivo') NOT NULL DEFAULT 'activo',
    created_at      TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE empleado (
    id_empleado     INT AUTO_INCREMENT PRIMARY KEY,
    nombres         VARCHAR(100) NOT NULL,
    apellidos       VARCHAR(100) NOT NULL,
    dni             VARCHAR(20)  NOT NULL UNIQUE,
    telefono        VARCHAR(20)  NULL,
    direccion       VARCHAR(200) NULL,
    fecha_nacimiento DATE NULL,
    fecha_ingreso   DATE NOT NULL,
    id_cargo        INT NOT NULL,
    estado_empleado ENUM('activo','inactivo') NOT NULL DEFAULT 'activo',
    created_at      TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_empleado_cargo FOREIGN KEY (id_cargo) REFERENCES cargo(id_cargo)
) ENGINE=InnoDB;

CREATE TABLE contrato_empleado (
    id_contrato       INT AUTO_INCREMENT PRIMARY KEY,
    id_empleado       INT NOT NULL,
    fecha_inicio      DATE NOT NULL,
    fecha_fin         DATE NULL,
    tipo_contrato     ENUM('indefinido','temporal','por_obra') NOT NULL,
    salario_pactado   DECIMAL(10,2) NOT NULL,
    estado_contrato   ENUM('vigente','finalizado','anulado') NOT NULL DEFAULT 'vigente',
    created_at        TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_contrato_empleado FOREIGN KEY (id_empleado) REFERENCES empleado(id_empleado)
) ENGINE=InnoDB;

CREATE TABLE usuario (
    id_usuario      INT AUTO_INCREMENT PRIMARY KEY,
    id_empleado     INT NOT NULL UNIQUE,
    username        VARCHAR(50) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    id_rol          INT NOT NULL,
    ultimo_acceso   DATETIME NULL,
    estado_usuario  ENUM('activo','inactivo','bloqueado') NOT NULL DEFAULT 'activo',
    created_at      TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_usuario_empleado FOREIGN KEY (id_empleado) REFERENCES empleado(id_empleado),
    CONSTRAINT fk_usuario_rol FOREIGN KEY (id_rol) REFERENCES rol(id_rol)
) ENGINE=InnoDB;

-- =====================================================================================
-- MÓDULO 2: CATÁLOGOS DEL HATO Y REGISTRO CENTRAL DE ANIMALES
-- =====================================================================================

CREATE TABLE especie (
    id_especie      INT AUTO_INCREMENT PRIMARY KEY,
    nombre_especie  VARCHAR(50) NOT NULL UNIQUE,
    estado_especie  ENUM('activo','inactivo') NOT NULL DEFAULT 'activo',
    created_at      TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE raza (
    id_raza         INT AUTO_INCREMENT PRIMARY KEY,
    id_especie      INT NOT NULL,
    nombre_raza     VARCHAR(60) NOT NULL,
    estado_raza     ENUM('activo','inactivo') NOT NULL DEFAULT 'activo',
    created_at      TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_raza_especie FOREIGN KEY (id_especie) REFERENCES especie(id_especie),
    UNIQUE KEY uq_raza_especie (id_especie, nombre_raza)
) ENGINE=InnoDB;

CREATE TABLE proposito_productivo (
    id_proposito        INT AUTO_INCREMENT PRIMARY KEY,
    nombre_proposito    VARCHAR(40) NOT NULL UNIQUE,
    estado_proposito    ENUM('activo','inactivo') NOT NULL DEFAULT 'activo',
    created_at          TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE categoria_animal (
    id_categoria        INT AUTO_INCREMENT PRIMARY KEY,
    id_especie           INT NOT NULL,
    nombre_categoria     VARCHAR(50) NOT NULL,
    edad_min_meses       INT NOT NULL DEFAULT 0,
    edad_max_meses       INT NULL,
    sexo_aplicable        ENUM('macho','hembra','ambos') NOT NULL DEFAULT 'ambos',
    estado_categoria      ENUM('activo','inactivo') NOT NULL DEFAULT 'activo',
    created_at            TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_categoria_especie FOREIGN KEY (id_especie) REFERENCES especie(id_especie)
) ENGINE=InnoDB;

CREATE TABLE animal (
    id_animal        INT AUTO_INCREMENT PRIMARY KEY,
    arete             VARCHAR(30) NULL UNIQUE, -- MODIFICADO: Permite NULL para caballos
    alias             VARCHAR(60) NULL,
    id_especie        INT NOT NULL,
    id_raza           INT NOT NULL,
    id_proposito      INT NOT NULL,
    id_categoria      INT NOT NULL,
    sexo              ENUM('macho','hembra') NOT NULL,
    fecha_nacimiento  DATE NOT NULL,
    peso_inicial      DECIMAL(8,2) NOT NULL,
    id_madre          INT NULL,
    id_padre          INT NULL,
    id_lote_actual    INT NULL,
    estado_actual     ENUM('activo','vendido','muerto','baja') NOT NULL DEFAULT 'activo',
    created_at        TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_animal_especie   FOREIGN KEY (id_especie)   REFERENCES especie(id_especie),
    CONSTRAINT fk_animal_raza      FOREIGN KEY (id_raza)      REFERENCES raza(id_raza),
    CONSTRAINT fk_animal_proposito FOREIGN KEY (id_proposito) REFERENCES proposito_productivo(id_proposito),
    CONSTRAINT fk_animal_categoria FOREIGN KEY (id_categoria) REFERENCES categoria_animal(id_categoria),
    CONSTRAINT fk_animal_madre     FOREIGN KEY (id_madre)     REFERENCES animal(id_animal),
    CONSTRAINT fk_animal_padre     FOREIGN KEY (id_padre)     REFERENCES animal(id_animal)
) ENGINE=InnoDB;

-- =====================================================================================
-- MÓDULO 3: LOTES OPERATIVOS Y TRAZABILIDAD
-- =====================================================================================

CREATE TABLE lote (
    id_lote         INT AUTO_INCREMENT PRIMARY KEY,
    nombre_lote     VARCHAR(60) NOT NULL UNIQUE,
    ubicacion       VARCHAR(150) NULL,
    capacidad       INT NULL,
    tipo_lote       ENUM('produccion','engorde','cria','cuarentena','venta') NOT NULL DEFAULT 'produccion',
    estado_lote     ENUM('activo','inactivo') NOT NULL DEFAULT 'activo',
    created_at      TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE animal_lote_historial (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    id_animal       INT NOT NULL,
    id_lote         INT NOT NULL,
    fecha_ingreso   DATE NOT NULL,
    fecha_salida    DATE NULL,
    motivo_salida   VARCHAR(150) NULL,
    id_empleado_registro INT NOT NULL,
    created_at      TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_historial_animal   FOREIGN KEY (id_animal) REFERENCES animal(id_animal),
    CONSTRAINT fk_historial_lote     FOREIGN KEY (id_lote)   REFERENCES lote(id_lote),
    CONSTRAINT fk_historial_empleado FOREIGN KEY (id_empleado_registro) REFERENCES empleado(id_empleado),
    INDEX idx_historial_animal_vigente (id_animal, fecha_salida)
) ENGINE=InnoDB;

ALTER TABLE animal
    ADD CONSTRAINT fk_animal_lote_actual FOREIGN KEY (id_lote_actual) REFERENCES lote(id_lote);

-- =====================================================================================
-- MÓDULO 4: INVENTARIO E INSUMOS
-- =====================================================================================

CREATE TABLE categoria_insumo (
    id_categoria_insumo    INT AUTO_INCREMENT PRIMARY KEY,
    nombre_categoria_insumo VARCHAR(50) NOT NULL UNIQUE,
    estado_categoria_insumo ENUM('activo','inactivo') NOT NULL DEFAULT 'activo',
    created_at             TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at             TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE unidad_medida (
    id_unidad_medida   INT AUTO_INCREMENT PRIMARY KEY,
    nombre_unidad       VARCHAR(40) NOT NULL UNIQUE,
    abreviatura          VARCHAR(10) NOT NULL,
    estado_unidad_medida ENUM('activo','inactivo') NOT NULL DEFAULT 'activo',
    created_at           TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE insumo (
    id_insumo             INT AUTO_INCREMENT PRIMARY KEY,
    nombre_insumo         VARCHAR(100) NOT NULL,
    id_categoria_insumo   INT NOT NULL,
    id_unidad_medida      INT NOT NULL,
    stock_actual          DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    stock_minimo          DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    costo_unitario_promedio DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    estado_insumo         ENUM('activo','inactivo') NOT NULL DEFAULT 'activo',
    created_at            TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_insumo_categoria FOREIGN KEY (id_categoria_insumo) REFERENCES categoria_insumo(id_categoria_insumo),
    CONSTRAINT fk_insumo_unidad    FOREIGN KEY (id_unidad_medida)    REFERENCES unidad_medida(id_unidad_medida)
) ENGINE=InnoDB;

CREATE TABLE movimiento_inventario (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    id_insumo           INT NOT NULL,
    tipo_movimiento     ENUM('entrada','salida','ajuste') NOT NULL,
    cantidad            DECIMAL(10,2) NOT NULL,
    costo_unitario      DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    fecha_movimiento    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    origen_modulo       ENUM('compra','alimentacion','sanidad','ajuste_manual','venta') NOT NULL,
    referencia_id       INT NULL,
    id_usuario          INT NOT NULL,
    observacion         VARCHAR(200) NULL,
    created_at          TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_movimiento_insumo  FOREIGN KEY (id_insumo)  REFERENCES insumo(id_insumo),
    CONSTRAINT fk_movimiento_usuario FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario)
) ENGINE=InnoDB;

-- =====================================================================================
-- MÓDULO 5: ALIMENTACIÓN (MAESTRO - DETALLE)
-- =====================================================================================

CREATE TABLE bitacora_alimentacion (
    id                    INT AUTO_INCREMENT PRIMARY KEY,
    fecha                 DATE NOT NULL,
    id_lote               INT NULL,
    id_empleado_responsable INT NOT NULL,
    observacion           VARCHAR(200) NULL,
    estado                ENUM('registrado','anulado') NOT NULL DEFAULT 'registrado',
    created_at            TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_bitacora_alim_lote     FOREIGN KEY (id_lote) REFERENCES lote(id_lote),
    CONSTRAINT fk_bitacora_alim_empleado FOREIGN KEY (id_empleado_responsable) REFERENCES empleado(id_empleado)
) ENGINE=InnoDB;

CREATE TABLE detalle_alimentacion (
    id                        INT AUTO_INCREMENT PRIMARY KEY,
    id_bitacora_alimentacion  INT NOT NULL,
    id_animal                 INT NOT NULL,
    id_insumo                 INT NOT NULL,
    cantidad_suministrada     DECIMAL(10,2) NOT NULL,
    created_at                TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at                TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_detalle_alim_bitacora FOREIGN KEY (id_bitacora_alimentacion) REFERENCES bitacora_alimentacion(id),
    CONSTRAINT fk_detalle_alim_animal   FOREIGN KEY (id_animal) REFERENCES animal(id_animal),
    CONSTRAINT fk_detalle_alim_insumo   FOREIGN KEY (id_insumo) REFERENCES insumo(id_insumo)
) ENGINE=InnoDB;

-- =====================================================================================
-- MÓDULO 6: SANIDAD (MAESTRO - DETALLE)
-- =====================================================================================

CREATE TABLE tipo_evento_sanitario (
    id_tipo_evento_sanitario   INT AUTO_INCREMENT PRIMARY KEY,
    nombre_evento               VARCHAR(60) NOT NULL UNIQUE,
    estado_tipo_evento          ENUM('activo','inactivo') NOT NULL DEFAULT 'activo',
    created_at                  TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at                  TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE bitacora_sanidad (
    id                        INT AUTO_INCREMENT PRIMARY KEY,
    fecha                     DATE NOT NULL,
    id_tipo_evento_sanitario  INT NOT NULL,
    id_empleado_responsable   INT NOT NULL,
    observacion_general       VARCHAR(200) NULL,
    estado                    ENUM('registrado','anulado') NOT NULL DEFAULT 'registrado',
    created_at                TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at                TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_bitacora_san_tipo     FOREIGN KEY (id_tipo_evento_sanitario) REFERENCES tipo_evento_sanitario(id_tipo_evento_sanitario),
    CONSTRAINT fk_bitacora_san_empleado FOREIGN KEY (id_empleado_responsable) REFERENCES empleado(id_empleado)
) ENGINE=InnoDB;

CREATE TABLE detalle_sanidad (
    id                    INT AUTO_INCREMENT PRIMARY KEY,
    id_bitacora_sanidad   INT NOT NULL,
    id_animal             INT NOT NULL,
    id_insumo             INT NULL,
    dosis_aplicada        DECIMAL(10,2) NULL,
    proxima_aplicacion    DATE NULL,
    observacion           VARCHAR(200) NULL,
    created_at            TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_detalle_san_bitacora FOREIGN KEY (id_bitacora_sanidad) REFERENCES bitacora_sanidad(id),
    CONSTRAINT fk_detalle_san_animal   FOREIGN KEY (id_animal) REFERENCES animal(id_animal),
    CONSTRAINT fk_detalle_san_insumo   FOREIGN KEY (id_insumo) REFERENCES insumo(id_insumo)
) ENGINE=InnoDB;

-- =====================================================================================
-- MÓDULO 7: PRODUCCIÓN LECHERA Y CORTES DE PAGO
-- =====================================================================================

CREATE TABLE corte_pago_leche (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    fecha_inicio        DATE NOT NULL,
    fecha_fin           DATE NOT NULL,
    precio_por_litro    DECIMAL(8,2) NOT NULL,
    total_litros        DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    total_pagar         DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    estado_corte        ENUM('abierto','cerrado','anulado') NOT NULL DEFAULT 'abierto',
    id_usuario_genero   INT NOT NULL,
    created_at          TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_corte_usuario FOREIGN KEY (id_usuario_genero) REFERENCES usuario(id_usuario),
    UNIQUE KEY uq_corte_rango (fecha_inicio, fecha_fin)
) ENGINE=InnoDB;

CREATE TABLE entrega_leche (
    id                      INT AUTO_INCREMENT PRIMARY KEY,
    fecha                   DATE NOT NULL,
    id_lote                 INT NOT NULL,
    turno                   ENUM('manana','tarde') NOT NULL,
    litros_totales          DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    id_empleado_responsable INT NOT NULL,
    id_corte_pago_leche     INT NULL,
    estado                  ENUM('registrado','anulado') NOT NULL DEFAULT 'registrado',
    created_at              TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at              TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_entrega_lote     FOREIGN KEY (id_lote) REFERENCES lote(id_lote),
    CONSTRAINT fk_entrega_empleado FOREIGN KEY (id_empleado_responsable) REFERENCES empleado(id_empleado),
    CONSTRAINT fk_entrega_corte    FOREIGN KEY (id_corte_pago_leche) REFERENCES corte_pago_leche(id),
    UNIQUE KEY uq_entrega_dia (fecha, id_lote, turno)
) ENGINE=InnoDB;

CREATE TABLE detalle_entrega_leche (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    id_entrega_leche    INT NOT NULL,
    id_animal           INT NOT NULL,
    litros_producidos   DECIMAL(8,2) NOT NULL,
    created_at          TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_detalle_entrega_maestro FOREIGN KEY (id_entrega_leche) REFERENCES entrega_leche(id),
    CONSTRAINT fk_detalle_entrega_animal  FOREIGN KEY (id_animal) REFERENCES animal(id_animal)
) ENGINE=InnoDB;

-- =====================================================================================
-- MÓDULO 8: COMERCIALIZACIÓN Y VENTAS
-- =====================================================================================

CREATE TABLE cliente (
    id_cliente      INT AUTO_INCREMENT PRIMARY KEY,
    nombre_cliente  VARCHAR(120) NOT NULL,
    dni_rtn         VARCHAR(20)  NULL,
    telefono        VARCHAR(20)  NULL,
    direccion       VARCHAR(200) NULL,
    estado_cliente  ENUM('activo','inactivo') NOT NULL DEFAULT 'activo',
    created_at      TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE tipo_venta (
    id_tipo_venta   INT AUTO_INCREMENT PRIMARY KEY,
    nombre_tipo_venta VARCHAR(40) NOT NULL UNIQUE,
    estado_tipo_venta ENUM('activo','inactivo') NOT NULL DEFAULT 'activo',
    created_at        TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE venta (
    id                      INT AUTO_INCREMENT PRIMARY KEY,
    fecha_venta             DATE NOT NULL,
    id_cliente              INT NOT NULL,
    id_tipo_venta           INT NOT NULL,
    id_empleado_responsable INT NOT NULL,
    precio_por_libra        DECIMAL(8,2) NULL,
    precio_global           DECIMAL(10,2) NULL,
    peso_total              DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    total_venta             DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    estado_venta            ENUM('registrado','anulado') NOT NULL DEFAULT 'registrado',
    created_at              TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at              TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_venta_cliente  FOREIGN KEY (id_cliente) REFERENCES cliente(id_cliente),
    CONSTRAINT fk_venta_tipo     FOREIGN KEY (id_tipo_venta) REFERENCES tipo_venta(id_tipo_venta),
    CONSTRAINT fk_venta_empleado FOREIGN KEY (id_empleado_responsable) REFERENCES empleado(id_empleado)
) ENGINE=InnoDB;

CREATE TABLE detalle_venta (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    id_venta        INT NOT NULL,
    id_animal       INT NOT NULL UNIQUE,
    peso_animal     DECIMAL(8,2) NOT NULL,
    precio_aplicado DECIMAL(10,2) NOT NULL,
    subtotal        DECIMAL(12,2) NOT NULL,
    created_at      TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_detalle_venta_maestro FOREIGN KEY (id_venta) REFERENCES venta(id),
    CONSTRAINT fk_detalle_venta_animal  FOREIGN KEY (id_animal) REFERENCES animal(id_animal)
) ENGINE=InnoDB;

SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================================================
-- TRIGGERS (Mantienen la integridad y automatizan inventarios)
-- =====================================================================================
DELIMITER $$

CREATE TRIGGER trg_animal_lote_before_insert
BEFORE INSERT ON animal_lote_historial
FOR EACH ROW
BEGIN
    UPDATE animal_lote_historial
       SET fecha_salida = NEW.fecha_ingreso,
           motivo_salida = COALESCE(motivo_salida, 'Transferencia de lote')
     WHERE id_animal = NEW.id_animal
       AND fecha_salida IS NULL;
END$$

CREATE TRIGGER trg_animal_lote_after_insert
AFTER INSERT ON animal_lote_historial
FOR EACH ROW
BEGIN
    UPDATE animal SET id_lote_actual = NEW.id_lote WHERE id_animal = NEW.id_animal;
END$$

CREATE TRIGGER trg_detalle_alimentacion_after_insert
AFTER INSERT ON detalle_alimentacion
FOR EACH ROW
BEGIN
    UPDATE insumo SET stock_actual = stock_actual - NEW.cantidad_suministrada WHERE id_insumo = NEW.id_insumo;
    INSERT INTO movimiento_inventario
        (id_insumo, tipo_movimiento, cantidad, costo_unitario, origen_modulo, referencia_id, id_usuario, observacion)
    SELECT NEW.id_insumo, 'salida', NEW.cantidad_suministrada, i.costo_unitario_promedio,
           'alimentacion', NEW.id,
           (SELECT ba.id_empleado_responsable FROM bitacora_alimentacion ba WHERE ba.id = NEW.id_bitacora_alimentacion),
           'Salida automática por bitácora de alimentación'
      FROM insumo i WHERE i.id_insumo = NEW.id_insumo;
END$$

CREATE TRIGGER trg_detalle_sanidad_after_insert
AFTER INSERT ON detalle_sanidad
FOR EACH ROW
BEGIN
    IF NEW.id_insumo IS NOT NULL THEN
        UPDATE insumo SET stock_actual = stock_actual - IFNULL(NEW.dosis_aplicada, 0) WHERE id_insumo = NEW.id_insumo;
        INSERT INTO movimiento_inventario
            (id_insumo, tipo_movimiento, cantidad, costo_unitario, origen_modulo, referencia_id, id_usuario, observacion)
        SELECT NEW.id_insumo, 'salida', IFNULL(NEW.dosis_aplicada, 0), i.costo_unitario_promedio,
               'sanidad', NEW.id,
               (SELECT bs.id_empleado_responsable FROM bitacora_sanidad bs WHERE bs.id = NEW.id_bitacora_sanidad),
               'Salida automática por bitácora de sanidad'
          FROM insumo i WHERE i.id_insumo = NEW.id_insumo;
    END IF;
END$$

CREATE TRIGGER trg_detalle_entrega_leche_after_insert
AFTER INSERT ON detalle_entrega_leche
FOR EACH ROW
BEGIN
    UPDATE entrega_leche
       SET litros_totales = (SELECT COALESCE(SUM(litros_producidos), 0) FROM detalle_entrega_leche WHERE id_entrega_leche = NEW.id_entrega_leche)
     WHERE id = NEW.id_entrega_leche;
END$$

CREATE TRIGGER trg_detalle_venta_after_insert
AFTER INSERT ON detalle_venta
FOR EACH ROW
BEGIN
    UPDATE animal SET estado_actual = 'vendido' WHERE id_animal = NEW.id_animal;
    UPDATE animal_lote_historial SET fecha_salida = (SELECT fecha_venta FROM venta WHERE id = NEW.id_venta), motivo_salida = 'Venta' WHERE id_animal = NEW.id_animal AND fecha_salida IS NULL;
    UPDATE venta v JOIN (SELECT id_venta, SUM(peso_animal) AS peso, SUM(subtotal) AS total FROM detalle_venta WHERE id_venta = NEW.id_venta) t ON t.id_venta = v.id
       SET v.peso_total = t.peso, v.total_venta = t.total WHERE v.id = NEW.id_venta;
END$$

CREATE TRIGGER trg_corte_pago_leche_before_update
BEFORE UPDATE ON corte_pago_leche
FOR EACH ROW
BEGIN
    IF NEW.estado_corte = 'cerrado' AND OLD.estado_corte = 'abierto' THEN
        UPDATE entrega_leche SET id_corte_pago_leche = NEW.id WHERE fecha BETWEEN NEW.fecha_inicio AND NEW.fecha_fin AND id_corte_pago_leche IS NULL AND estado = 'registrado';
        SET NEW.total_litros = (SELECT COALESCE(SUM(litros_totales), 0) FROM entrega_leche WHERE id_corte_pago_leche = NEW.id);
        SET NEW.total_pagar = NEW.total_litros * NEW.precio_por_litro;
    END IF;
END$$

DELIMITER ;

-- =====================================================================================
-- PROCEDIMIENTOS ALMACENADOS (CRUD Y TRANSACCIONALES)
-- =====================================================================================
DELIMITER $$

-- CRUD: Insertar Animal
CREATE PROCEDURE sp_insertar_animal (
    IN p_arete VARCHAR(30),
    IN p_alias VARCHAR(60),
    IN p_id_especie INT,
    IN p_id_raza INT,
    IN p_id_proposito INT,
    IN p_id_categoria INT,
    IN p_sexo ENUM('macho','hembra'),
    IN p_fecha_nacimiento DATE,
    IN p_peso_inicial DECIMAL(8,2),
    IN p_id_madre INT,
    IN p_id_padre INT
)
BEGIN
    INSERT INTO animal (arete, alias, id_especie, id_raza, id_proposito, id_categoria, sexo, fecha_nacimiento, peso_inicial, id_madre, id_padre)
    VALUES (p_arete, p_alias, p_id_especie, p_id_raza, p_id_proposito, p_id_categoria, p_sexo, p_fecha_nacimiento, p_peso_inicial, p_id_madre, p_id_padre);
END$$

-- CRUD: Actualizar Animal
CREATE PROCEDURE sp_actualizar_animal (
    IN p_id_animal INT,
    IN p_arete VARCHAR(30),
    IN p_alias VARCHAR(60),
    IN p_id_categoria INT,
    IN p_peso_inicial DECIMAL(8,2)
)
BEGIN
    UPDATE animal
    SET arete = p_arete,
        alias = p_alias,
        id_categoria = p_id_categoria,
        peso_inicial = p_peso_inicial
    WHERE id_animal = p_id_animal;
END$$

-- CRUD: Baja/Soft-Delete de Animal
CREATE PROCEDURE sp_baja_animal (
    IN p_id_animal INT,
    IN p_motivo VARCHAR(100) -- Ej: 'muerto', 'baja'
)
BEGIN
    UPDATE animal
    SET estado_actual = p_motivo
    WHERE id_animal = p_id_animal;
END$$

-- TRANSACCIONAL: Generar y Cerrar Corte de Leche (Cumple regla de negocio semanal)
CREATE PROCEDURE sp_generar_corte_leche (
    IN p_fecha_inicio DATE,
    IN p_fecha_fin DATE,
    IN p_precio_litro DECIMAL(8,2),
    IN p_id_usuario INT
)
BEGIN
    DECLARE v_id_corte INT;
    
    START TRANSACTION;
    
    -- 1. Crear el registro maestro del corte en estado abierto
    INSERT INTO corte_pago_leche (fecha_inicio, fecha_fin, precio_por_litro, id_usuario_genero, estado_corte)
    VALUES (p_fecha_inicio, p_fecha_fin, p_precio_litro, p_id_usuario, 'abierto');
    
    SET v_id_corte = LAST_INSERT_ID();
    
    -- 2. El trigger 'trg_corte_pago_leche_before_update' se encargará de agrupar 
    -- las entregas pendientes dentro de este rango y hacer la matemática al cerrarlo.
    UPDATE corte_pago_leche
    SET estado_corte = 'cerrado'
    WHERE id = v_id_corte;
    
    COMMIT;
END$$

-- CRUD: Insertar Insumo
CREATE PROCEDURE sp_insertar_insumo (
    IN p_nombre_insumo VARCHAR(100),
    IN p_id_categoria_insumo INT,
    IN p_id_unidad_medida INT,
    IN p_stock_actual DECIMAL(10,2),
    IN p_stock_minimo DECIMAL(10,2),
    IN p_costo_unitario_promedio DECIMAL(10,2),
    IN p_estado_insumo ENUM('activo', 'inactivo')
)
BEGIN
    INSERT INTO insumo (
        nombre_insumo, id_categoria_insumo, id_unidad_medida, 
        stock_actual, stock_minimo, costo_unitario_promedio, estado_insumo
    )
    VALUES (
        p_nombre_insumo, p_id_categoria_insumo, p_id_unidad_medida, 
        p_stock_actual, p_stock_minimo, p_costo_unitario_promedio, p_estado_insumo
    );
END$$

-- CRUD: Actualizar Insumo
CREATE PROCEDURE sp_actualizar_insumo (
    IN p_id_insumo INT,
    IN p_nombre_insumo VARCHAR(100),
    IN p_id_categoria_insumo INT,
    IN p_id_unidad_medida INT,
    IN p_stock_actual DECIMAL(10,2),
    IN p_stock_minimo DECIMAL(10,2),
    IN p_costo_unitario_promedio DECIMAL(10,2),
    IN p_estado_insumo ENUM('activo', 'inactivo')
)
BEGIN
    UPDATE insumo
    SET nombre_insumo = p_nombre_insumo,
        id_categoria_insumo = p_id_categoria_insumo,
        id_unidad_medida = p_id_unidad_medida,
        stock_actual = p_stock_actual,
        stock_minimo = p_stock_minimo,
        costo_unitario_promedio = p_costo_unitario_promedio,
        estado_insumo = p_estado_insumo
    WHERE id_insumo = p_id_insumo;
END$$

-- CRUD: Baja/Desactivar Insumo
CREATE PROCEDURE sp_baja_insumo (
    IN p_id_insumo INT
)
BEGIN
    UPDATE insumo
    SET estado_insumo = 'inactivo'
    WHERE id_insumo = p_id_insumo;
END$$

-- TRANSACCIONAL: Registrar Movimiento de Inventario
CREATE PROCEDURE sp_registrar_movimiento_inventario (
    IN p_id_insumo INT,
    IN p_tipo_movimiento ENUM('entrada','salida','ajuste'),
    IN p_cantidad DECIMAL(10,2),
    IN p_costo_unitario DECIMAL(10,2),
    IN p_fecha_movimiento DATETIME,
    IN p_origen_modulo ENUM('compra','alimentacion','sanidad','ajuste_manual','venta'),
    IN p_referencia_id INT,
    IN p_id_usuario INT,
    IN p_observacion VARCHAR(200)
)
BEGIN
    START TRANSACTION;
    
    -- 1. Insertar el movimiento en la bitácora
    INSERT INTO movimiento_inventario (
        id_insumo, tipo_movimiento, cantidad, costo_unitario, 
        fecha_movimiento, origen_modulo, referencia_id, id_usuario, observacion
    ) VALUES (
        p_id_insumo, p_tipo_movimiento, p_cantidad, p_costo_unitario, 
        COALESCE(p_fecha_movimiento, CURRENT_TIMESTAMP), p_origen_modulo, p_referencia_id, p_id_usuario, p_observacion
    );
    
    -- 2. Actualizar el stock del insumo y el costo promedio si es una entrada
    -- (Solo actualizamos si no viene de alimentación o sanidad, que ya tienen triggers)
    IF p_origen_modulo IN ('compra', 'ajuste_manual', 'venta') THEN
        IF p_tipo_movimiento = 'entrada' THEN
            UPDATE insumo 
            SET costo_unitario_promedio = CASE 
                    WHEN (stock_actual + p_cantidad) > 0 THEN ((stock_actual * costo_unitario_promedio) + (p_cantidad * p_costo_unitario)) / (stock_actual + p_cantidad)
                    ELSE p_costo_unitario
                END,
                stock_actual = stock_actual + p_cantidad
            WHERE id_insumo = p_id_insumo;
        ELSEIF p_tipo_movimiento = 'salida' THEN
            UPDATE insumo 
            SET stock_actual = stock_actual - p_cantidad
            WHERE id_insumo = p_id_insumo;
        ELSEIF p_tipo_movimiento = 'ajuste' THEN
            -- En caso de ajuste manual, p_cantidad es el incremento/decremento neto
            UPDATE insumo 
            SET stock_actual = stock_actual + p_cantidad
            WHERE id_insumo = p_id_insumo;
        END IF;
    END IF;
    
    COMMIT;
END$$

DELIMITER ;

-- =====================================================================================
-- ÍNDICES ADICIONALES Y VISTAS (Pegar al final del script principal)
-- =====================================================================================
CREATE INDEX idx_animal_estado        ON animal(estado_actual);
CREATE INDEX idx_animal_categoria     ON animal(id_categoria);
CREATE INDEX idx_detalle_alim_animal  ON detalle_alimentacion(id_animal);
CREATE INDEX idx_detalle_san_animal   ON detalle_sanidad(id_animal);
CREATE INDEX idx_entrega_leche_fecha  ON entrega_leche(fecha);
CREATE INDEX idx_venta_fecha          ON venta(fecha_venta);

CREATE VIEW vista_animal_actual AS
SELECT
    a.id_animal, a.arete, a.alias, e.nombre_especie, r.nombre_raza,
    p.nombre_proposito, c.nombre_categoria, a.sexo, a.fecha_nacimiento,
    a.estado_actual, l.nombre_lote AS lote_actual
FROM animal a
JOIN especie e            ON e.id_especie = a.id_especie
JOIN raza r                ON r.id_raza = a.id_raza
JOIN proposito_productivo p ON p.id_proposito = a.id_proposito
JOIN categoria_animal c    ON c.id_categoria = a.id_categoria
LEFT JOIN lote l           ON l.id_lote = a.id_lote_actual;