-- =====================================================================
--  EvoFit - Base de datos completa
--  Crea todas las tablas que usa el backend y las llena con
--  ejercicios, recetas y catálogos. Ya no se necesitan APIs externas.
--
--  Cómo usarla:
--    * phpMyAdmin / alwaysdata: entra a tu base y usa "Importar" con este archivo.
--    * MySQL Workbench: File > Open SQL Script > Ejecutar (rayo).
--    * Consola: mysql -u USUARIO -p NOMBRE_BD < evofit.sql
--
--  Usuario de prueba:  demo@evofit.com  /  Evofit123
-- =====================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS usuario_rutina_progreso, ejercicio_asignado, rutina_entrenamiento,
  usuario_rutina_preferencia, plan_alimenticio, usuario_dieta, perfil_usuario,
  usuario_alergia, comida_alergia, comida, ejercicio, members,
  alergia, tipo_comida, tipo_ejercicio, grupo_muscular, objetivo, dieta, genero;

SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------------- Catálogos
CREATE TABLE genero (
  id_genero INT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO genero VALUES (1,'Hombre'),(2,'Mujer'),(3,'Otro / Todos');

CREATE TABLE dieta (
  id_dieta INT PRIMARY KEY,
  nombre VARCHAR(40) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO dieta VALUES (1,'Vegano'),(2,'Vegetariano'),(3,'Omnívoro'),(4,'Sin restricciones');

CREATE TABLE objetivo (
  id_objetivo INT PRIMARY KEY,
  nombre VARCHAR(40) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO objetivo VALUES (1,'Perder peso'),(2,'Ganar masa muscular'),(3,'Mantener condición');

CREATE TABLE grupo_muscular (
  id_grupo INT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO grupo_muscular VALUES (1,'Piernas'),(2,'Brazos'),(3,'Hombros'),(4,'Espalda'),(5,'Pecho'),(6,'Abdomen');

CREATE TABLE tipo_ejercicio (
  id_tipo_ejercicio INT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO tipo_ejercicio VALUES (1,'Cardio'),(2,'Pesas'),(3,'Mixto'),(4,'Funcional');

CREATE TABLE tipo_comida (
  id_tipo_comida INT PRIMARY KEY,
  nombre VARCHAR(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO tipo_comida VALUES (1,'Desayuno'),(2,'Comida'),(3,'Cena');

CREATE TABLE alergia (
  id_alergia INT PRIMARY KEY,
  clave VARCHAR(30) NOT NULL UNIQUE,
  nombre VARCHAR(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO alergia VALUES
  (1,'lactosa','Intolerancia a la lactosa'),
  (2,'gluten','Intolerancia al gluten'),
  (3,'frutos_secos','Alergia a frutos secos'),
  (4,'mariscos','Alergia a pescados y mariscos');

-- ---------------------------------------------------------------- Usuarios
CREATE TABLE members (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  nuevo TINYINT(1) NOT NULL DEFAULT 0,
  reset_token VARCHAR(100) NULL,
  reset_token_expiration DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE perfil_usuario (
  id_perfil INT AUTO_INCREMENT PRIMARY KEY,
  id_member INT NOT NULL,
  edad INT,
  peso DECIMAL(5,2),
  altura DECIMAL(5,2),
  cuenta_activa TINYINT(1) DEFAULT 1,
  id_genero INT,
  FOREIGN KEY (id_member) REFERENCES members(id) ON DELETE CASCADE,
  FOREIGN KEY (id_genero) REFERENCES genero(id_genero)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE usuario_dieta (
  id_usuario_dieta INT AUTO_INCREMENT PRIMARY KEY,
  id_member INT NOT NULL,
  id_dieta INT NOT NULL,
  fecha DATETIME NOT NULL,
  FOREIGN KEY (id_member) REFERENCES members(id) ON DELETE CASCADE,
  FOREIGN KEY (id_dieta) REFERENCES dieta(id_dieta)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE plan_alimenticio (
  id_plan INT AUTO_INCREMENT PRIMARY KEY,
  id_member INT NOT NULL,
  id_objetivo INT NOT NULL,
  fecha_generacion DATETIME NOT NULL,
  FOREIGN KEY (id_member) REFERENCES members(id) ON DELETE CASCADE,
  FOREIGN KEY (id_objetivo) REFERENCES objetivo(id_objetivo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE usuario_alergia (
  id_member INT NOT NULL,
  id_alergia INT NOT NULL,
  PRIMARY KEY (id_member, id_alergia),
  FOREIGN KEY (id_member) REFERENCES members(id) ON DELETE CASCADE,
  FOREIGN KEY (id_alergia) REFERENCES alergia(id_alergia)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------- Rutinas
CREATE TABLE ejercicio (
  id_ejercicio INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  descripcion TEXT,
  series INT,
  repeticiones INT,
  duracion VARCHAR(20),
  nivel VARCHAR(20),
  instrucciones TEXT,
  errores_comunes TEXT,
  id_grupo INT NOT NULL,
  id_tipo_ejercicio INT NOT NULL,
  id_genero INT NOT NULL DEFAULT 3,
  FOREIGN KEY (id_grupo) REFERENCES grupo_muscular(id_grupo),
  FOREIGN KEY (id_tipo_ejercicio) REFERENCES tipo_ejercicio(id_tipo_ejercicio),
  FOREIGN KEY (id_genero) REFERENCES genero(id_genero)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE usuario_rutina_preferencia (
  id_preferencia INT AUTO_INCREMENT PRIMARY KEY,
  id_member INT NOT NULL,
  frecuencia_entreno INT,
  duracion_entreno INT,
  tipo_ejercicio INT,
  alergia VARCHAR(50),
  fecha DATETIME NOT NULL,
  FOREIGN KEY (id_member) REFERENCES members(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE rutina_entrenamiento (
  id_rutina INT AUTO_INCREMENT PRIMARY KEY,
  id_member INT NOT NULL,
  id_grupo INT NULL,
  fecha_generacion DATETIME NOT NULL,
  FOREIGN KEY (id_member) REFERENCES members(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE ejercicio_asignado (
  id_asignado INT AUTO_INCREMENT PRIMARY KEY,
  id_rutina INT NOT NULL,
  id_ejercicio INT NOT NULL,
  completado TINYINT(1) DEFAULT 0,
  FOREIGN KEY (id_rutina) REFERENCES rutina_entrenamiento(id_rutina) ON DELETE CASCADE,
  FOREIGN KEY (id_ejercicio) REFERENCES ejercicio(id_ejercicio)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE usuario_rutina_progreso (
  id_progreso INT AUTO_INCREMENT PRIMARY KEY,
  id_member INT NOT NULL,
  id_rutina INT NOT NULL,
  id_grupo INT,
  fecha DATETIME NOT NULL,
  completada TINYINT(1) DEFAULT 0,
  dia INT NULL,
  FOREIGN KEY (id_member) REFERENCES members(id) ON DELETE CASCADE,
  FOREIGN KEY (id_rutina) REFERENCES rutina_entrenamiento(id_rutina) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------- Recetas
CREATE TABLE comida (
  id_comida INT AUTO_INCREMENT PRIMARY KEY,
  nombre_plato VARCHAR(120) NOT NULL,
  ingredientes TEXT,
  instrucciones TEXT,
  imagen VARCHAR(100),
  calorias INT,
  id_tipo_comida INT NOT NULL,
  apto_vegano TINYINT(1) NOT NULL DEFAULT 0,
  apto_vegetariano TINYINT(1) NOT NULL DEFAULT 0,
  FOREIGN KEY (id_tipo_comida) REFERENCES tipo_comida(id_tipo_comida)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE comida_alergia (
  id_comida INT NOT NULL,
  id_alergia INT NOT NULL,
  PRIMARY KEY (id_comida, id_alergia),
  FOREIGN KEY (id_comida) REFERENCES comida(id_comida) ON DELETE CASCADE,
  FOREIGN KEY (id_alergia) REFERENCES alergia(id_alergia)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------- Datos: ejercicios
INSERT INTO ejercicio (nombre, descripcion, series, repeticiones, duracion, nivel, instrucciones, errores_comunes, id_grupo, id_tipo_ejercicio, id_genero) VALUES
  ('Sentadilla con barra', 'Ejercicio base para cuádriceps, glúteos e isquiotibiales', 4, 10, '8 min', 'Intermedio', 'Coloca la barra sobre los trapecios. Separa los pies al ancho de hombros. Baja como si te sentaras hasta 90 grados. Sube empujando con los talones', 'Despegar los talones del piso. Redondear la espalda. Dejar que las rodillas se vayan hacia adentro', 1, 2, 3),
  ('Prensa de piernas', 'Trabaja cuádriceps y glúteos con la espalda apoyada', 4, 12, '7 min', 'Fácil', 'Siéntate con la espalda pegada al respaldo. Coloca los pies al centro de la plataforma. Baja controlando hasta 90 grados. Empuja sin bloquear las rodillas', 'Bloquear las rodillas arriba. Despegar la cadera del asiento. Bajar demasiado rápido', 1, 2, 3),
  ('Peso muerto rumano', 'Enfocado en isquiotibiales y glúteos', 4, 10, '8 min', 'Intermedio', 'Sostén la barra frente a tus muslos. Inclina el torso llevando la cadera hacia atrás. Baja la barra pegada a las piernas. Regresa apretando glúteos', 'Doblar demasiado las rodillas. Curvar la espalda baja. Alejar la barra del cuerpo', 1, 2, 3),
  ('Zancadas con mancuernas', 'Fortalece piernas y mejora el equilibrio', 3, 12, '7 min', 'Intermedio', 'Toma una mancuerna en cada mano. Da un paso largo al frente. Baja hasta que ambas rodillas formen 90 grados. Regresa y alterna pierna', 'Pasos muy cortos. Inclinar el torso al frente. Golpear la rodilla contra el piso', 1, 2, 3),
  ('Extensión de cuádriceps', 'Aislamiento del cuádriceps en máquina', 3, 15, '6 min', 'Fácil', 'Ajusta el rodillo sobre los tobillos. Extiende las piernas hasta arriba. Aprieta un segundo. Baja lento', 'Usar impulso. Levantar la cadera del asiento. Bajar sin control', 1, 2, 3),
  ('Curl femoral acostado', 'Aislamiento de isquiotibiales', 3, 12, '6 min', 'Fácil', 'Acuéstate boca abajo en la máquina. Coloca el rodillo arriba de los talones. Flexiona las rodillas hacia los glúteos. Regresa lento', 'Levantar la cadera. Hacer el movimiento a medias. Usar demasiado peso', 1, 2, 3),
  ('Hip thrust', 'El mejor ejercicio para glúteo', 4, 12, '8 min', 'Intermedio', 'Apoya la espalda alta en una banca. Coloca la barra sobre la cadera. Empuja la cadera hacia arriba hasta alinear el torso. Baja controlado', 'Arquear la espalda baja. Empujar con las puntas. No apretar el glúteo arriba', 1, 2, 3),
  ('Elevación de talones', 'Trabaja pantorrillas', 4, 15, '5 min', 'Fácil', 'Párate en un escalón con los talones fuera. Sube lo más alto posible. Sostén un segundo. Baja hasta estirar', 'Rebotar abajo. Hacer el rango corto. Doblar las rodillas', 1, 2, 3),
  ('Saltos de cuerda', 'Cardio que también fortalece pantorrillas', 4, 0, '8 min', 'Fácil', 'Sujeta la cuerda a la altura de la cadera. Salta sobre las puntas de los pies. Mantén los codos pegados. Haz rondas de 1 minuto', 'Saltar muy alto. Mover los brazos en lugar de las muñecas. Caer con los talones', 1, 1, 3),
  ('Bicicleta fija', 'Cardio de bajo impacto para piernas', 1, 0, '15 min', 'Fácil', 'Ajusta el asiento a la altura de la cadera. Pedalea a ritmo moderado. Cada 3 minutos aumenta la resistencia 1 minuto. Termina 2 minutos suave', 'Asiento muy bajo. Encorvar la espalda. Resistencia nula todo el tiempo', 1, 1, 3),
  ('Sentadilla con salto', 'Ejercicio pliométrico para potencia', 4, 12, '6 min', 'Difícil', 'Haz una sentadilla normal. Explota hacia arriba saltando. Cae suave flexionando rodillas. Encadena la siguiente repetición', 'Caer con piernas rígidas. Rodillas hacia adentro. No bajar lo suficiente', 1, 4, 3),
  ('Sentadilla búlgara', 'Trabajo unilateral de pierna y glúteo', 3, 10, '8 min', 'Difícil', 'Apoya el empeine trasero en una banca. Baja con la pierna delantera. Mantén el torso recto. Sube empujando con el talón', 'Pie delantero muy cerca de la banca. Perder el equilibrio por ir rápido. Inclinar el torso de más', 1, 4, 3),
  ('Step ups al cajón', 'Fortalece piernas y coordinación', 3, 12, '7 min', 'Intermedio', 'Párate frente a un cajón o banca. Sube un pie y empuja con él. Junta el otro pie arriba. Baja controlando y alterna', 'Impulsarse con la pierna de abajo. Cajón demasiado alto. Bajar dejándose caer', 1, 4, 3),
  ('Curl de bíceps con barra', 'Ejercicio básico de bíceps', 4, 10, '6 min', 'Fácil', 'Toma la barra con agarre al ancho de hombros. Mantén los codos pegados al cuerpo. Sube la barra flexionando los codos. Baja lento', 'Balancear el cuerpo. Separar los codos. Bajar muy rápido', 2, 2, 3),
  ('Curl martillo', 'Trabaja bíceps y antebrazo', 3, 12, '6 min', 'Fácil', 'Toma las mancuernas con palmas mirándose. Sube sin girar las muñecas. Aprieta arriba. Baja controlado', 'Mover los hombros. Usar impulso. Girar las muñecas', 2, 2, 3),
  ('Curl concentrado', 'Aislamiento de bíceps', 3, 12, '6 min', 'Intermedio', 'Siéntate y apoya el codo en la parte interna del muslo. Sube la mancuerna hacia el hombro. Aprieta un segundo. Baja completo', 'Despegar el codo de la pierna. Rango incompleto. Mover el torso', 2, 2, 3),
  ('Fondos en banca', 'Tríceps con peso corporal', 3, 12, '6 min', 'Intermedio', 'Apoya las manos en el borde de una banca. Estira las piernas al frente. Baja flexionando los codos a 90 grados. Sube estirando los brazos', 'Abrir los codos. Bajar de más y lastimar el hombro. Alejar la espalda de la banca', 2, 4, 3),
  ('Extensión de tríceps en polea', 'Aislamiento de tríceps', 4, 12, '6 min', 'Fácil', 'Toma la cuerda o barra de la polea alta. Pega los codos al cuerpo. Empuja hacia abajo hasta estirar. Regresa controlado', 'Mover los codos. Inclinarse demasiado. Usar el peso del cuerpo', 2, 2, 3),
  ('Press francés con barra Z', 'Tríceps acostado en banca', 3, 10, '7 min', 'Intermedio', 'Acuéstate y sostén la barra arriba del pecho. Baja la barra hacia la frente doblando los codos. Mantén los codos fijos. Sube estirando', 'Abrir los codos. Mover los hombros. Bajar sin control', 2, 2, 3),
  ('Patada de tríceps', 'Aislamiento de tríceps con mancuerna', 3, 12, '6 min', 'Fácil', 'Inclina el torso apoyando una mano en la banca. Pega el codo al costado. Estira el brazo hacia atrás. Regresa a 90 grados', 'Bajar el codo. Balancear la mancuerna. Espalda redondeada', 2, 2, 3),
  ('Curl con cuerda en polea', 'Bíceps con tensión constante', 3, 15, '5 min', 'Fácil', 'Toma la cuerda de la polea baja. Codos pegados. Sube hasta el pecho. Baja lento', 'Inclinarse hacia atrás. Separar los codos. Soltar el peso de golpe', 2, 2, 3),
  ('Lagartijas diamante', 'Tríceps y pecho con peso corporal', 3, 10, '5 min', 'Difícil', 'Forma un diamante con las manos debajo del pecho. Mantén el cuerpo recto. Baja hasta casi tocar las manos. Empuja hacia arriba', 'Hundir la cadera. Abrir los codos. Rango corto', 2, 4, 3),
  ('Boxeo de sombra', 'Cardio que trabaja brazos y hombros', 4, 0, '8 min', 'Fácil', 'Ponte en guardia con los puños arriba. Lanza golpes rectos y ganchos alternando. Muévete sobre las puntas. Haz rondas de 2 minutos', 'Bajar la guardia. Estirar los codos por completo. Contener la respiración', 2, 1, 3),
  ('Battle ropes', 'Cardio intenso de brazos', 4, 0, '6 min', 'Intermedio', 'Toma una cuerda en cada mano. Semiflexiona las rodillas. Haz ondas alternando los brazos. Trabaja 30 segundos y descansa 30', 'Espalda encorvada. Hacer ondas pequeñas. Piernas rectas', 2, 1, 3),
  ('Press militar con mancuernas', 'Ejercicio principal de hombro', 4, 10, '7 min', 'Intermedio', 'Siéntate con la espalda recta. Sube las mancuernas a la altura de las orejas. Empuja hacia arriba sin chocarlas. Baja controlado', 'Arquear la espalda. Bajar muy poco. Usar demasiado peso', 3, 2, 3),
  ('Elevaciones laterales', 'Deltoide lateral para hombros anchos', 4, 12, '6 min', 'Fácil', 'Párate con una mancuerna en cada mano. Codos ligeramente flexionados. Sube los brazos a los lados hasta la altura del hombro. Baja lento', 'Subir más arriba del hombro. Balancear el cuerpo. Encoger los trapecios', 3, 2, 3),
  ('Elevaciones frontales', 'Deltoide frontal', 3, 12, '6 min', 'Fácil', 'Sostén las mancuernas frente a los muslos. Sube un brazo al frente hasta el hombro. Baja y alterna', 'Usar impulso. Inclinar el torso. Subir demasiado', 3, 2, 3),
  ('Pájaros con mancuernas', 'Deltoide posterior', 3, 12, '6 min', 'Intermedio', 'Inclina el torso casi paralelo al piso. Deja colgar las mancuernas. Abre los brazos a los lados. Aprieta las escápulas y baja', 'Levantar el torso. Doblar mucho los codos. Ir rápido', 3, 2, 3),
  ('Face pull en polea', 'Hombro posterior y postura', 3, 15, '6 min', 'Fácil', 'Coloca la cuerda a la altura de la cara. Jala hacia tu frente separando las manos. Codos altos. Regresa lento', 'Codos abajo. Jalar con la espalda baja. Peso excesivo', 3, 2, 3),
  ('Press Arnold', 'Variante que trabaja todo el hombro', 3, 10, '7 min', 'Difícil', 'Inicia con mancuernas frente a la cara y palmas hacia ti. Gira las palmas al frente mientras subes. Estira los brazos arriba. Regresa invirtiendo el giro', 'Girar sin control. Arquear la espalda. Rango incompleto', 3, 2, 3),
  ('Remo al mentón', 'Hombro lateral y trapecio', 3, 12, '6 min', 'Intermedio', 'Sostén la barra con agarre medio. Sube la barra pegada al cuerpo hasta el pecho. Codos por encima de las manos. Baja controlado', 'Agarre muy cerrado. Subir hasta la barbilla. Balancearse', 3, 2, 3),
  ('Encogimientos con mancuernas', 'Trapecio', 3, 15, '5 min', 'Fácil', 'Sostén mancuernas pesadas a los lados. Sube los hombros hacia las orejas. Sostén un segundo. Baja', 'Girar los hombros. Doblar los codos. Rango corto', 3, 2, 3),
  ('Pike push ups', 'Hombro con peso corporal', 3, 10, '6 min', 'Difícil', 'Forma una V invertida con la cadera arriba. Baja la cabeza hacia el piso doblando los codos. Empuja hasta estirar los brazos', 'Cadera baja. Abrir los codos de más. Golpear la cabeza', 3, 4, 3),
  ('Círculos de brazos', 'Calentamiento y resistencia de hombro', 3, 20, '4 min', 'Fácil', 'Estira los brazos a los lados. Haz círculos pequeños al frente. Después hacia atrás. Aumenta el tamaño poco a poco', 'Bajar los brazos. Encoger los hombros. Hacerlos muy rápido', 3, 4, 3),
  ('Jumping jacks', 'Cardio general que activa hombros', 4, 30, '6 min', 'Fácil', 'Párate con pies juntos. Salta abriendo piernas y subiendo brazos. Regresa a la posición inicial. Mantén ritmo constante', 'Caer con los talones. Brazos a medias. Encorvar la espalda', 3, 1, 3),
  ('Jalón al pecho', 'Dorsales con máquina', 4, 12, '7 min', 'Fácil', 'Siéntate y sujeta la barra con agarre abierto. Inclínate un poco atrás. Jala la barra hacia el pecho. Regresa estirando los brazos', 'Jalar detrás de la nuca. Balancearse. Encoger los hombros', 4, 2, 3),
  ('Remo con barra', 'Grosor de espalda', 4, 10, '8 min', 'Intermedio', 'Inclina el torso a 45 grados. Sostén la barra con brazos estirados. Jala la barra hacia el ombligo. Baja controlado', 'Redondear la espalda. Levantar el torso. Usar impulso', 4, 2, 3),
  ('Remo con mancuerna a una mano', 'Dorsal unilateral', 3, 12, '7 min', 'Fácil', 'Apoya rodilla y mano en una banca. Sostén la mancuerna con el otro brazo. Jala hacia la cadera. Baja estirando', 'Girar el torso. Jalar con el bíceps. Rango corto', 4, 2, 3),
  ('Remo sentado en polea', 'Espalda media', 3, 12, '7 min', 'Fácil', 'Siéntate con las rodillas ligeramente flexionadas. Jala el agarre hacia el abdomen. Junta las escápulas. Regresa lento', 'Mover el torso hacia atrás. Encoger hombros. Soltar el peso', 4, 2, 3),
  ('Dominadas asistidas', 'Dorsales y bíceps', 3, 8, '7 min', 'Intermedio', 'Coloca las rodillas en la plataforma de asistencia. Sujeta la barra con agarre abierto. Sube hasta pasar la barbilla. Baja completo', 'Medio rango. Balancear las piernas. Bajar de golpe', 4, 2, 3),
  ('Peso muerto convencional', 'Ejercicio global de cadena posterior', 4, 6, '9 min', 'Difícil', 'Coloca la barra sobre la mitad del pie. Toma la barra con la espalda recta. Empuja el piso y sube la barra pegada a las piernas. Baja controlado', 'Redondear la espalda. Alejar la barra. Hiperextender arriba', 4, 2, 3),
  ('Pullover en polea', 'Aislamiento de dorsal', 3, 12, '6 min', 'Intermedio', 'Párate frente a la polea alta. Brazos casi estirados. Lleva la barra hacia los muslos en arco. Regresa lento', 'Doblar los codos. Mover la cadera. Ir rápido', 4, 2, 3),
  ('Superman', 'Espalda baja con peso corporal', 3, 15, '5 min', 'Fácil', 'Acuéstate boca abajo con brazos al frente. Levanta brazos y piernas al mismo tiempo. Sostén 2 segundos. Baja lento', 'Levantar la cabeza de más. Ir rápido. Contener la respiración', 4, 4, 3),
  ('Remo invertido', 'Espalda con peso corporal', 3, 10, '6 min', 'Intermedio', 'Colócate debajo de una barra baja. Cuelga con el cuerpo recto. Jala el pecho hacia la barra. Baja controlado', 'Hundir la cadera. Jalar solo con los brazos. Rango corto', 4, 4, 3),
  ('Hiperextensiones', 'Fortalece la zona lumbar', 3, 15, '5 min', 'Fácil', 'Ajusta el banco a la altura de la cadera. Baja el torso con la espalda recta. Sube hasta alinear con las piernas', 'Subir de más. Usar impulso. Curvar la espalda', 4, 2, 3),
  ('Remo en máquina de remo', 'Cardio que trabaja toda la espalda', 1, 0, '12 min', 'Intermedio', 'Sujeta el agarre con los pies fijos. Empuja con las piernas primero. Después jala con la espalda y brazos. Regresa en orden inverso', 'Jalar solo con brazos. Encorvar la espalda. Ritmo sin control', 4, 1, 3),
  ('Press de banca con barra', 'Ejercicio principal de pecho', 4, 10, '8 min', 'Intermedio', 'Acuéstate con los ojos bajo la barra. Toma la barra un poco más abierto que los hombros. Baja al pecho medio. Empuja hacia arriba', 'Rebotar la barra en el pecho. Levantar la cadera. Abrir los codos a 90 grados', 5, 2, 3),
  ('Press inclinado con mancuernas', 'Pecho superior', 4, 10, '8 min', 'Intermedio', 'Inclina la banca a 30 grados. Sube las mancuernas sobre el pecho. Baja a los lados del pecho. Empuja juntándolas arriba', 'Banca muy inclinada. Bajar poco. Chocar las mancuernas', 5, 2, 3),
  ('Aperturas con mancuernas', 'Aislamiento de pecho', 3, 12, '6 min', 'Fácil', 'Acuéstate con mancuernas arriba del pecho. Codos ligeramente flexionados. Abre los brazos en arco. Regresa apretando el pecho', 'Estirar por completo los codos. Bajar demasiado. Usar mucho peso', 5, 2, 3),
  ('Cruce de poleas', 'Pecho con tensión constante', 3, 12, '6 min', 'Intermedio', 'Toma las poleas altas. Da un paso al frente. Junta las manos frente a tu cadera. Regresa controlado', 'Mover el torso. Doblar mucho los codos. Soltar el peso', 5, 2, 3),
  ('Press en máquina de pecho', 'Pecho guiado para principiantes', 3, 12, '6 min', 'Fácil', 'Ajusta el asiento a la altura del pecho. Empuja los agarres al frente. No bloquees los codos. Regresa lento', 'Asiento mal ajustado. Despegar la espalda. Bloquear los codos', 5, 2, 3),
  ('Pec deck', 'Aislamiento de pecho en máquina', 3, 15, '5 min', 'Fácil', 'Siéntate con la espalda apoyada. Coloca los antebrazos en los cojines. Junta los brazos al frente. Abre controlado', 'Despegar la espalda. Ir rápido. Encoger hombros', 5, 2, 3),
  ('Lagartijas', 'Pecho con peso corporal', 4, 12, '6 min', 'Fácil', 'Apoya las manos un poco más abiertas que los hombros. Cuerpo recto de cabeza a pies. Baja hasta casi tocar el piso. Empuja', 'Hundir la cadera. Cabeza caída. Rango corto', 5, 4, 3),
  ('Lagartijas inclinadas', 'Versión más fácil para principiantes', 3, 12, '5 min', 'Fácil', 'Apoya las manos en una banca. Mantén el cuerpo recto. Baja el pecho a la banca. Empuja', 'Cadera alta. Codos muy abiertos. Bajar a medias', 5, 4, 3),
  ('Fondos en paralelas', 'Pecho inferior y tríceps', 3, 8, '6 min', 'Difícil', 'Sujétate de las paralelas con brazos estirados. Inclina el torso al frente. Baja hasta 90 grados de codo. Sube', 'Bajar de más. Balancear las piernas. Torso vertical si buscas pecho', 5, 4, 3),
  ('Burpees', 'Cardio de cuerpo completo con énfasis en pecho', 4, 10, '7 min', 'Difícil', 'Desde parado baja a cuclillas. Lleva los pies atrás y haz una lagartija. Regresa los pies. Salta con brazos arriba', 'Hundir la cadera en la lagartija. Caer duro. Perder la técnica por ir rápido', 5, 1, 3),
  ('Mountain climbers', 'Cardio en posición de plancha', 4, 30, '5 min', 'Intermedio', 'Colócate en plancha alta. Lleva una rodilla al pecho. Alterna rápido las piernas. Mantén la cadera baja', 'Cadera arriba. Manos adelantadas. Rebotar', 5, 1, 3),
  ('Plancha', 'Estabilidad del core', 3, 0, '5 min', 'Fácil', 'Apoya antebrazos y puntas de los pies. Cuerpo recto de cabeza a talones. Aprieta abdomen y glúteos. Sostén 40 segundos', 'Cadera muy alta o muy baja. Contener la respiración. Mirar al frente', 6, 4, 3),
  ('Crunch abdominal', 'Recto abdominal', 3, 20, '5 min', 'Fácil', 'Acuéstate con rodillas flexionadas. Manos detrás de la cabeza sin jalar. Sube los hombros del piso. Baja lento', 'Jalar el cuello. Subir de más. Ir rápido', 6, 2, 3),
  ('Elevación de piernas', 'Abdomen bajo', 3, 15, '5 min', 'Intermedio', 'Acuéstate boca arriba con manos bajo la cadera. Sube las piernas rectas hasta 90 grados. Baja sin tocar el piso', 'Arquear la espalda baja. Usar impulso. Doblar las rodillas', 6, 4, 3),
  ('Bicicleta abdominal', 'Oblicuos y recto abdominal', 3, 20, '5 min', 'Intermedio', 'Acuéstate con manos detrás de la cabeza. Lleva el codo a la rodilla contraria. Alterna estirando la otra pierna', 'Jalar el cuello. Ir muy rápido. No girar el torso', 6, 4, 3),
  ('Russian twist', 'Oblicuos', 3, 20, '5 min', 'Intermedio', 'Siéntate con rodillas flexionadas y torso inclinado. Sostén un disco o mancuerna. Gira el torso de lado a lado', 'Encorvar la espalda. Mover solo los brazos. Perder el equilibrio', 6, 2, 3),
  ('Plancha lateral', 'Oblicuos y estabilidad', 3, 0, '5 min', 'Intermedio', 'Apoya un antebrazo y el costado del pie. Sube la cadera hasta alinear el cuerpo. Sostén 30 segundos por lado', 'Dejar caer la cadera. Girar el torso. Hombro fuera del codo', 6, 4, 3),
  ('Crunch en polea', 'Abdomen con carga', 3, 15, '5 min', 'Intermedio', 'Arrodíllate frente a la polea alta con la cuerda. Lleva los codos hacia las rodillas encogiendo el abdomen. Regresa lento', 'Jalar con los brazos. Sentarse sobre los talones. Mover la cadera', 6, 2, 3),
  ('Rueda abdominal', 'Core completo', 3, 10, '5 min', 'Difícil', 'Arrodíllate sosteniendo la rueda. Rueda al frente con abdomen apretado. Llega lo más lejos sin arquear. Regresa', 'Arquear la espalda. Ir demasiado lejos al inicio. Regresar con la cadera', 6, 2, 3),
  ('Dead bug', 'Control del core para principiantes', 3, 12, '5 min', 'Fácil', 'Acuéstate con brazos arriba y rodillas a 90 grados. Estira un brazo y la pierna contraria. Regresa y alterna', 'Despegar la espalda baja. Ir rápido. Contener la respiración', 6, 4, 3),
  ('Escaladores cruzados', 'Cardio para oblicuos', 3, 30, '5 min', 'Intermedio', 'Colócate en plancha alta. Lleva la rodilla hacia el codo contrario. Alterna rápido', 'Cadera alta. Hombros por detrás de las manos. Perder el ritmo', 6, 1, 3),
  ('Caminata inclinada en caminadora', 'Cardio de bajo impacto que activa el core', 1, 0, '15 min', 'Fácil', 'Pon la caminadora con inclinación de 8 a 12. Camina a paso firme sin sujetarte. Mantén el abdomen activo', 'Agarrarse de los barandales. Encorvarse. Velocidad demasiado alta', 6, 1, 3);

-- ---------------------------------------------------------------- Datos: recetas
-- Las imágenes están en la carpeta uploads/ del backend
INSERT INTO comida (id_comida, nombre_plato, ingredientes, instrucciones, imagen, calorias, id_tipo_comida, apto_vegano, apto_vegetariano) VALUES
  (1, 'Smoothie de frutos rojos', '1 taza de frutos rojos congelados,1 plátano,1 taza de yogur natural,1 cucharadita de miel,Hielo al gusto', 'Coloca todos los ingredientes en la licuadora. Licúa hasta que quede cremoso. Sirve de inmediato', '2.jpg', 280, 1, 0, 1),
  (2, 'Smoothie de mango y plátano', '1 taza de mango en cubos,1 plátano,1 taza de leche de avena,1 cucharada de linaza', 'Pela y corta la fruta. Licúa todo con la leche de avena. Agrega hielo si lo quieres más frío', '8.jpg', 260, 1, 1, 1),
  (3, 'Licuado de fresa con avena', '1 taza de fresas,1/2 taza de avena,1 taza de leche descremada,1 cucharadita de miel', 'Remoja la avena 5 minutos en la leche. Agrega las fresas y la miel. Licúa hasta integrar', '15.jpg', 300, 1, 0, 1),
  (4, 'Ensalada de frutas', '1 taza de papaya,1 taza de melón,1/2 taza de fresas,1/2 taza de piña,Jugo de 1 limón,Chía al gusto', 'Lava y corta la fruta en cubos. Mezcla en un tazón con el jugo de limón. Espolvorea chía y sirve', '19.jpg', 210, 1, 1, 1),
  (5, 'Jugo verde', '1 nopal,1 taza de espinaca,1 manzana verde,1/2 pepino,Jugo de 1 limón,1 taza de agua', 'Lava y corta todos los ingredientes. Licúa con el agua. Cuela si lo prefieres y sirve frío', '25.jpg', 140, 1, 1, 1),
  (6, 'Smoothie de mango con yogur', '1 taza de mango,3/4 de taza de yogur griego,1/2 taza de leche,1 cucharadita de vainilla', 'Coloca todo en la licuadora. Licúa hasta que quede espeso. Sirve en vaso frío', '33.jpg', 290, 1, 0, 1),
  (7, 'Licuado de chocolate y avena', '1 taza de leche,1/3 de taza de avena,1 cucharada de cacao en polvo,1 plátano,1 cucharada de crema de cacahuate', 'Remoja la avena en la leche unos minutos. Agrega el resto de ingredientes. Licúa y sirve', '40.jpg', 380, 1, 0, 1),
  (8, 'Avena con plátano y canela', '1/2 taza de avena,1 taza de leche de avena,1 plátano,Canela al gusto,1 cucharadita de miel de agave', 'Cocina la avena con la leche a fuego bajo 5 minutos. Sirve y decora con rodajas de plátano. Espolvorea canela y agrega el agave', '41.jpg', 320, 1, 1, 1),
  (9, 'Pudín de chía con mango', '3 cucharadas de chía,3/4 de taza de leche de coco,1/2 taza de mango,Moras azules al gusto', 'Mezcla la chía con la leche de coco. Refrigera toda la noche. Sirve con mango licuado y moras encima', '42.jpg', 290, 1, 1, 1),
  (10, 'Bowl de yogur con granola y fresas', '1 taza de yogur griego,1/3 de taza de granola,1/2 taza de fresas,1 cucharadita de miel', 'Sirve el yogur en un tazón. Agrega la granola y las fresas en rebanadas. Termina con un hilo de miel', '43.jpg', 330, 1, 0, 1),
  (11, 'Tortilla de huevo con espinaca', '2 huevos,1 taza de espinaca,2 jitomates cherry,Sal y pimienta,1 cucharadita de aceite de oliva', 'Bate los huevos con sal y pimienta. Saltea la espinaca en el aceite. Agrega el huevo y cocina por ambos lados. Sirve con jitomates', '44.jpg', 250, 1, 0, 1),
  (12, 'Pan tostado con aguacate y huevo', '2 rebanadas de pan integral,1/2 aguacate,2 huevos,Sal,Pimienta,Hojuelas de chile', 'Tuesta el pan. Machaca el aguacate con sal y úntalo. Cuece los huevos y colócalos encima. Agrega pimienta y chile al gusto', '45.jpg', 380, 1, 0, 1),
  (13, 'Omelette de verduras', '3 claras y 1 huevo,1/4 de pimiento rojo,1/2 taza de espinaca,1/4 de cebolla,Sal', 'Pica las verduras y saltéalas. Bate el huevo con las claras y sal. Vierte sobre las verduras y dobla el omelette', '46.jpg', 220, 1, 0, 1),
  (14, 'Pan con requesón y pepino', '2 rebanadas de pan integral,4 cucharadas de requesón,1/2 pepino,Eneldo,Pimienta', 'Tuesta el pan. Unta el requesón. Coloca rebanadas finas de pepino y espolvorea eneldo y pimienta', '47.jpg', 270, 1, 0, 1),
  (15, 'Huevos revueltos con espinaca', '2 huevos,1 taza de espinaca,1 cucharadita de aceite de oliva,Sal y pimienta', 'Calienta el aceite y saltea la espinaca. Agrega los huevos batidos. Mueve a fuego bajo hasta que cuajen', '48.jpg', 230, 1, 0, 1),
  (16, 'Hot cakes de avena y manzana', '1 taza de avena molida,1 huevo,1/2 taza de leche,1 manzana,Canela,1 cucharadita de polvo para hornear', 'Mezcla avena, huevo, leche, canela y polvo para hornear. Cocina pequeñas porciones en un sartén antiadherente. Sirve con manzana salteada con canela', '49.jpg', 360, 1, 0, 1),
  (17, 'Smoothie verde de espinaca', '1 taza de espinaca,1 plátano,1/2 taza de piña,1 taza de agua de coco', 'Lava la espinaca. Licúa todo hasta que quede liso. Sirve frío', '59.jpg', 190, 1, 1, 1),
  (18, 'Wrap de pollo con verduras', '1 tortilla de harina integral,120 g de pechuga de pollo,Lechuga,Jitomate,Zanahoria rallada,1 cucharada de yogur natural', 'Cocina el pollo a la plancha y córtalo en tiras. Coloca las verduras sobre la tortilla. Agrega el pollo y el yogur. Enrolla y parte a la mitad', '3.jpg', 420, 2, 0, 0),
  (19, 'Pollo teriyaki con brócoli', '150 g de pechuga de pollo,1 taza de brócoli,2 cucharadas de salsa teriyaki baja en sodio,Ajonjolí,1/2 taza de arroz', 'Corta el pollo en cubos y dóralo. Agrega la salsa teriyaki y cocina 5 minutos. Cuece el brócoli al vapor. Sirve con arroz y ajonjolí', '4.jpg', 480, 2, 0, 0),
  (20, 'Bowl de quinoa con hummus', '1 taza de quinoa cocida,3 cucharadas de hummus,Pimiento rojo,Pepino,Cebolla morada,Aceitunas', 'Cuece la quinoa y deja enfriar. Corta las verduras. Arma el bowl con la quinoa como base. Agrega el hummus al centro', '5.jpg', 450, 2, 1, 1),
  (21, 'Pasta con verduras salteadas', '80 g de pasta integral,Calabacita,Pimiento,Jitomate cherry,Ajo,1 cucharada de aceite de oliva,Albahaca', 'Cuece la pasta al dente. Saltea el ajo y las verduras en el aceite. Mezcla con la pasta. Termina con albahaca fresca', '6.jpg', 430, 2, 1, 1),
  (22, 'Bowl de camote y brócoli con feta', '1 camote,1 taza de brócoli,30 g de queso feta,Garbanzos,Aceite de oliva,Pimentón', 'Corta el camote en cubos y hornea 25 minutos con aceite y pimentón. Hornea el brócoli los últimos 10 minutos. Sirve con garbanzos y feta desmoronado', '9.jpg', 460, 2, 0, 1),
  (23, 'Pechuga con arroz integral', '150 g de pechuga de pollo,3/4 de taza de arroz integral,Ajo en polvo,Limón,Sal y pimienta', 'Sazona la pechuga con ajo, sal y pimienta. Cocínala a la plancha 6 minutos por lado. Cuece el arroz. Sirve con limón', '12.jpg', 450, 2, 0, 0),
  (24, 'Ensalada César con pollo', 'Lechuga romana,120 g de pollo a la plancha,Crutones integrales,Queso parmesano,2 cucharadas de aderezo César ligero', 'Lava y corta la lechuga. Corta el pollo en tiras. Mezcla con el aderezo. Agrega crutones y parmesano', '14.jpg', 410, 2, 0, 0),
  (25, 'Curry de garbanzo con arroz', '1 taza de garbanzos cocidos,1/2 taza de leche de coco,Jitomate,Cebolla,1 cucharadita de curry,1/2 taza de arroz', 'Sofríe la cebolla y el jitomate. Agrega el curry y los garbanzos. Vierte la leche de coco y cocina 10 minutos. Sirve con arroz', '16.jpg', 500, 2, 1, 1),
  (26, 'Tacos de pescado', '150 g de filete de pescado blanco,3 tortillas de maíz,Col morada,Pico de gallo,Yogur con limón', 'Sazona el pescado y cocínalo a la plancha. Calienta las tortillas. Arma los tacos con col y pico de gallo. Agrega la salsa de yogur', '17.jpg', 440, 2, 0, 0),
  (27, 'Hamburguesa de pollo con aguacate', '1 pan integral para hamburguesa,1 carne de pollo molido,1/4 de aguacate,Lechuga,Jitomate', 'Forma la carne y cocínala a la plancha. Tuesta el pan. Arma con lechuga, jitomate y aguacate', '21.jpg', 520, 2, 0, 0),
  (28, 'Buddha bowl de garbanzo', '1/2 taza de garbanzos,Champiñones,Espinaca,Zanahoria,1/2 taza de arroz integral,Salsa de tahini', 'Saltea los champiñones. Hornea los garbanzos con especias 15 minutos. Arma el bowl con arroz, espinaca y zanahoria. Baña con tahini', '26.jpg', 480, 2, 1, 1),
  (29, 'Rollitos de pollo rellenos de espinaca', '2 pechugas aplanadas,1 taza de espinaca,30 g de queso panela,Sal y pimienta,Lechuga para acompañar', 'Rellena las pechugas con espinaca y panela. Enróllalas y sujeta con palillos. Hornea a 200 grados 25 minutos. Sirve con ensalada', '28.jpg', 430, 2, 0, 0),
  (30, 'Pasta con camarones y brócoli', '80 g de pasta integral,120 g de camarones,1 taza de brócoli,Ajo,Queso parmesano', 'Cuece la pasta y el brócoli. Saltea el ajo y los camarones 4 minutos. Mezcla todo. Espolvorea parmesano', '30.jpg', 510, 2, 0, 0),
  (31, 'Chili de frijol rojo', '1 taza de frijol rojo cocido,Jitomate,Cebolla,Pimiento,Comino,Chile en polvo', 'Sofríe cebolla y pimiento. Agrega jitomate, frijoles y especias. Cocina 15 minutos a fuego medio', '31.jpg', 400, 2, 1, 1),
  (32, 'Pollo al ajillo con arroz', '150 g de pollo en cubos,4 dientes de ajo,1 chile guajillo,1/2 taza de arroz blanco,Aceite de oliva', 'Dora el ajo y el chile en el aceite. Agrega el pollo y cocina hasta dorar. Sirve con arroz', '32.jpg', 490, 2, 0, 0),
  (33, 'Ensalada de pollo con quinoa', '120 g de pollo a la plancha,1/2 taza de quinoa,Espinaca,Brócoli,Zanahoria,Limón', 'Cuece la quinoa. Corta el pollo y las verduras. Mezcla todo con limón y sal', '34.jpg', 430, 2, 0, 0),
  (34, 'Res salteada con brócoli', '150 g de bistec de res en tiras,1 taza de brócoli,Pimiento rojo,Salsa de soya baja en sodio,Jengibre', 'Saltea la carne a fuego alto 3 minutos. Agrega las verduras y el jengibre. Añade la soya y cocina 3 minutos más', '35.jpg', 470, 2, 0, 0),
  (35, 'Arroz con pollo', '150 g de pollo,1/2 taza de arroz,Chícharos,Zanahoria,Pimiento,Caldo de pollo', 'Dora el pollo en trozos. Agrega el arroz y las verduras. Vierte el caldo y cocina tapado 20 minutos', '38.jpg', 520, 2, 0, 0),
  (36, 'Tofu salteado con verduras', '150 g de tofu firme,Champiñones,Pimiento,Ejotes,Salsa de soya,Ajo', 'Corta el tofu en cubos y dóralo. Agrega las verduras y el ajo. Sazona con soya y saltea 5 minutos', '50.jpg', 380, 2, 1, 1),
  (37, 'Ensalada de garbanzo', '1 taza de garbanzos,Jitomate,Pepino,Cebolla morada,Cilantro,Limón,Aceite de oliva', 'Escurre los garbanzos. Pica las verduras. Mezcla todo con limón y aceite', '51.jpg', 390, 2, 1, 1),
  (38, 'Bowl de lentejas con aguacate', '1 taza de lentejas cocidas,1/2 aguacate,Jitomate cherry,Espinaca,Arroz integral', 'Calienta las lentejas con sal y comino. Arma el bowl con arroz y espinaca. Agrega aguacate y jitomate', '52.jpg', 460, 2, 1, 1),
  (39, 'Pechuga de pavo con camote', '150 g de pechuga de pavo,1 camote,Espárragos,Aceite de oliva,Romero', 'Hornea el camote y haz puré. Cocina el pavo a la plancha con romero. Saltea los espárragos y sirve todo junto', '54.jpg', 450, 2, 0, 0),
  (40, 'Pollo con quinoa y verduras', '150 g de pechuga de pollo,1/2 taza de quinoa,Calabacita,Elote,Limón', 'Cocina el pollo a la plancha y rebánalo. Cuece la quinoa con la calabacita y el elote. Sirve con limón', '56.jpg', 470, 2, 0, 0),
  (41, 'Bowl de salmón con quinoa', '120 g de salmón,1/2 taza de quinoa,Aguacate,Pepino,Ajonjolí', 'Hornea el salmón 12 minutos. Cuece la quinoa. Arma el bowl con aguacate y pepino. Espolvorea ajonjolí', '57.jpg', 520, 2, 0, 0),
  (42, 'Wraps de hummus y verduras', '2 tortillas integrales,4 cucharadas de hummus,Lechuga,Pimiento,Pepino,Zanahoria', 'Unta el hummus en las tortillas. Agrega las verduras en tiras. Enrolla y corta en mitades', '60.jpg', 400, 2, 1, 1),
  (43, 'Ensalada de betabel y arúgula', '2 tazas de arúgula,1 betabel cocido,2 cucharadas de nuez,Vinagre balsámico,Aceite de oliva', 'Corta el betabel en cubos. Mezcla con la arúgula. Agrega la nuez y aliña con vinagre y aceite', '1.jpg', 250, 3, 1, 1),
  (44, 'Pechuga a la plancha con calabacitas', '150 g de pechuga de pollo,2 calabacitas,Jitomate cherry,Ajo,Orégano', 'Sazona la pechuga con ajo y orégano. Cocina a la plancha. Asa las calabacitas y los jitomates. Sirve juntos', '7.jpg', 330, 3, 0, 0),
  (45, 'Sopa de lentejas', '1 taza de lentejas,Zanahoria,Apio,Cebolla,Jitomate,Caldo de verduras', 'Sofríe las verduras picadas. Agrega las lentejas y el caldo. Cocina 30 minutos a fuego bajo', '10.jpg', 320, 3, 1, 1),
  (46, 'Ensalada de quinoa y aguacate', '1/2 taza de quinoa,1/2 aguacate,Jitomate cherry,Pepino,Limón,Cilantro', 'Cuece la quinoa y deja enfriar. Corta las verduras y el aguacate. Mezcla todo con limón y sal', '11.jpg', 340, 3, 1, 1),
  (47, 'Pizza integral de espinaca', '1 base de pizza integral,Salsa de jitomate,Espinaca,Jitomate,50 g de queso mozzarella', 'Unta la salsa sobre la base. Agrega espinaca, jitomate y queso. Hornea a 220 grados 12 minutos', '13.jpg', 420, 3, 0, 1),
  (48, 'Arroz frito con verduras', '3/4 de taza de arroz cocido,1 huevo,Chícharos,Zanahoria,Cebollín,Salsa de soya', 'Saltea las verduras en un wok. Agrega el arroz y la soya. Haz espacio y revuelve el huevo. Mezcla todo', '18.jpg', 380, 3, 0, 1),
  (49, 'Salmón a la parrilla con limón', '150 g de salmón,Limón,Romero,Sal y pimienta,Ensalada verde', 'Sazona el salmón con sal, pimienta y romero. Ásalo 4 minutos por lado. Sirve con limón y ensalada', '20.jpg', 380, 3, 0, 0),
  (50, 'Frijoles negros con espinaca', '1 taza de frijol negro cocido,1 taza de espinaca,Cebolla,Ajo,Comino', 'Sofríe la cebolla y el ajo. Agrega los frijoles y el comino. Incorpora la espinaca al final', '22.jpg', 300, 3, 1, 1),
  (51, 'Ensalada de col morada y zanahoria', '2 tazas de col morada,1 zanahoria,Cilantro,Limón,Ajonjolí,Aceite de oliva', 'Rebana la col y ralla la zanahoria. Mezcla con cilantro. Aliña con limón y aceite y espolvorea ajonjolí', '23.jpg', 180, 3, 1, 1),
  (52, 'Tostadas de pollo deshebrado', '3 tostadas horneadas,120 g de pollo deshebrado,Lechuga,Jitomate,Salsa verde', 'Calienta el pollo con la salsa. Coloca sobre las tostadas. Agrega lechuga y jitomate', '24.jpg', 360, 3, 0, 0),
  (53, 'Sopa minestrone', 'Calabacita,Zanahoria,Apio,Frijol blanco,Jitomate,30 g de pasta corta,Caldo de verduras', 'Sofríe las verduras. Agrega el caldo y el jitomate. Añade la pasta y los frijoles y cocina 15 minutos', '27.jpg', 300, 3, 1, 1),
  (54, 'Wrap de pollo con aguacate', '1 tortilla integral,100 g de pollo,1/4 de aguacate,Pimiento,Lechuga', 'Cocina el pollo en tiras. Arma el wrap con aguacate, pimiento y lechuga. Enrolla y corta', '29.jpg', 390, 3, 0, 0),
  (55, 'Ensalada caprese', '2 jitomates,80 g de queso mozzarella fresco,Albahaca,Aceite de oliva,Vinagre balsámico', 'Rebana el jitomate y el queso. Intercala con hojas de albahaca. Aliña con aceite y balsámico', '36.jpg', 310, 3, 0, 1),
  (56, 'Crema de calabaza', '2 tazas de calabaza de castilla,Cebolla,Ajo,Caldo de verduras,Semillas de calabaza', 'Cocina la calabaza con cebolla y ajo en el caldo. Licúa hasta que quede cremosa. Sirve con semillas', '37.jpg', 230, 3, 1, 1),
  (57, 'Pasta al pesto con calabacita', '80 g de pasta integral,2 cucharadas de pesto,1 calabacita,Queso parmesano', 'Cuece la pasta. Saltea la calabacita en tiras. Mezcla con el pesto y espolvorea parmesano', '39.jpg', 440, 3, 0, 1),
  (58, 'Tostadas de atún', '3 tostadas horneadas,1 lata de atún en agua,Jitomate,Cebolla,Cilantro,Limón', 'Escurre el atún. Mezcla con jitomate, cebolla, cilantro y limón. Sirve sobre las tostadas', '53.jpg', 330, 3, 0, 0),
  (59, 'Tacos de lechuga con carne molida', '150 g de carne molida magra,Hojas de lechuga,Jitomate,Aguacate,Salsa', 'Cocina la carne con sal y comino. Sirve sobre hojas de lechuga. Agrega jitomate, aguacate y salsa', '55.jpg', 350, 3, 0, 0),
  (60, 'Caldo de verduras con huevo', 'Caldo de verduras,Zanahoria,Calabacita,Ejotes,1 huevo cocido,Cilantro', 'Hierve las verduras en el caldo 15 minutos. Sirve con el huevo partido a la mitad. Agrega cilantro', '58.jpg', 240, 3, 0, 1);

INSERT INTO comida_alergia (id_comida, id_alergia) VALUES (1,1),(3,1),(3,2),(6,1),(7,1),(7,2),(7,3),(8,2),(10,1),(10,2),(10,3),(12,2),(14,1),(14,2),(16,1),(16,2),(18,1),(18,2),(19,2),(21,2),(22,1),(24,1),(24,2),(26,1),(26,4),(27,2),(29,1),(30,1),(30,2),(30,4),(34,2),(36,2),(41,4),(42,2),(43,3),(47,1),(47,2),(48,2),(49,4),(53,2),(54,2),(55,1),(57,1),(57,2),(57,3),(58,4);

-- ---------------------------------------------------------------- Usuario de prueba
INSERT INTO members (name, email, password) VALUES ('Usuario Demo', 'demo@evofit.com', '$2a$10$9MtDTZlfKzFk2g/vBUezBex/PWWiIkm3.I.en0HU0BWApCs1axX.G');
