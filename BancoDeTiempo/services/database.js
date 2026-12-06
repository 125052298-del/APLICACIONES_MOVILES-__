import * as Crypto from 'expo-crypto';
import { ADMIN_ROLE, USER_ROLE } from '../utils/roles';

const DATABASE_VERSION = 12;

export async function initializeDatabase(db) {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const version = await db.getFirstAsync('PRAGMA user_version');
  if ((version?.user_version ?? 0) >= DATABASE_VERSION) return;

  await db.withTransactionAsync(async () => {
    await db.execAsync(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL COLLATE NOCASE UNIQUE,
      password_salt TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'USUARIO',
      active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
      available INTEGER NOT NULL DEFAULT 5 CHECK (available >= 0),
      reserved INTEGER NOT NULL DEFAULT 0 CHECK (reserved >= 0),
      total_earned INTEGER NOT NULL DEFAULT 0 CHECK (total_earned >= 0),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      category_id INTEGER NOT NULL REFERENCES categories(id),
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      hours INTEGER NOT NULL CHECK (hours BETWEEN 1 AND 24),
      modality TEXT NOT NULL CHECK (modality IN ('En Línea', 'Presencial')),
      location TEXT,
      availability_days TEXT,
      availability_hours TEXT,
      spots INTEGER NOT NULL DEFAULT 1 CHECK (spots >= 0),
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      buyer_id INTEGER NOT NULL REFERENCES users(id),
      tutor_id INTEGER NOT NULL REFERENCES users(id),
      service_id INTEGER NOT NULL REFERENCES services(id),
      status TEXT NOT NULL DEFAULT 'Pendiente'
        CHECK (status IN ('Pendiente', 'En Proceso', 'Completada', 'Rechazada')),
      hours INTEGER NOT NULL CHECK (hours > 0),
      proposed_at TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS local_session (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      seed_key TEXT UNIQUE,
      category_id INTEGER NOT NULL REFERENCES categories(id),
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      instructor TEXT NOT NULL,
      image_url TEXT,
      duration_hours INTEGER NOT NULL CHECK (duration_hours BETWEEN 1 AND 100),
      level TEXT NOT NULL,
      modality TEXT NOT NULL CHECK (modality IN ('En Línea', 'Presencial')),
      active INTEGER NOT NULL DEFAULT 1,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS course_favorites (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (user_id, course_id)
    );

    CREATE TABLE IF NOT EXISTS course_comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      author_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      body TEXT NOT NULL CHECK (length(trim(body)) BETWEEN 1 AND 1000),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS course_ratings (
      course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (course_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      request_id INTEGER NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
      sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      body TEXT NOT NULL CHECK (length(trim(body)) BETWEEN 1 AND 1000),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS service_reviews (
      request_id INTEGER PRIMARY KEY REFERENCES requests(id) ON DELETE CASCADE,
      reviewer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      tutor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      body TEXT NOT NULL CHECK (length(trim(body)) BETWEEN 1 AND 1000),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS user_skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL COLLATE NOCASE,
      level TEXT NOT NULL CHECK (level IN ('Principiante', 'Intermedio', 'Avanzado')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (user_id, name)
    );

    CREATE INDEX IF NOT EXISTS services_category_active ON services(category_id, active, spots);
    CREATE INDEX IF NOT EXISTS requests_buyer_created ON requests(buyer_id, created_at);
    CREATE INDEX IF NOT EXISTS requests_tutor_created ON requests(tutor_id, created_at);
    CREATE INDEX IF NOT EXISTS courses_category_active ON courses(category_id, active);
    CREATE INDEX IF NOT EXISTS favorites_user_created ON course_favorites(user_id, created_at);
    CREATE INDEX IF NOT EXISTS comments_course_created ON course_comments(course_id, created_at);
    CREATE INDEX IF NOT EXISTS ratings_course ON course_ratings(course_id);
    CREATE INDEX IF NOT EXISTS messages_request_created ON chat_messages(request_id, created_at);
    CREATE INDEX IF NOT EXISTS reviews_tutor_created ON service_reviews(tutor_id, created_at);
    CREATE UNIQUE INDEX IF NOT EXISTS one_local_admin
      ON users(role) WHERE role = 'ADMIN';
    `);

    const courseColumns = await db.getAllAsync('PRAGMA table_info(courses)');
    const userColumns = await db.getAllAsync('PRAGMA table_info(users)');
    const requestColumns = await db.getAllAsync('PRAGMA table_info(requests)');
    const serviceColumns = await db.getAllAsync('PRAGMA table_info(services)');
    if (!userColumns.some((column) => column.name === 'active')) {
      await db.execAsync(
        'ALTER TABLE users ADD COLUMN active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))',
      );
    }
    if (!courseColumns.some((column) => column.name === 'image_url')) {
      await db.execAsync('ALTER TABLE courses ADD COLUMN image_url TEXT');
    }
    if (!courseColumns.some((column) => column.name === 'created_by')) {
      await db.execAsync(
        'ALTER TABLE courses ADD COLUMN created_by INTEGER REFERENCES users(id) ON DELETE SET NULL',
      );
    }
    if (!requestColumns.some((column) => column.name === 'proposed_at')) {
      await db.execAsync('ALTER TABLE requests ADD COLUMN proposed_at TEXT');
    }
    if (!serviceColumns.some((column) => column.name === 'availability_days')) {
      await db.execAsync('ALTER TABLE services ADD COLUMN availability_days TEXT');
    }
    if (!serviceColumns.some((column) => column.name === 'availability_hours')) {
      await db.execAsync('ALTER TABLE services ADD COLUMN availability_hours TEXT');
    }

    const categories = [
      'Idiomas',
      'Tecnología',
      'Asesorías',
      'Reparaciones',
      'Diseño',
      'Finanzas',
      'Emprendimiento',
      'Bienestar',
      'Cocina',
    ];
    for (const name of categories) {
      await db.runAsync('INSERT OR IGNORE INTO categories (name) VALUES (?)', name);
    }

    const sampleCourses = [
      {
        key: 'python-desde-cero',
        category: 'Tecnología',
        title: 'Python desde cero',
        description: 'Aprende variables, condicionales y ciclos creando tus primeros programas.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80',
        hours: 4,
        level: 'Principiante',
      },
      {
        key: 'excel-finanzas',
        category: 'Finanzas',
        title: 'Excel práctico para tus finanzas',
        description: 'Organiza gastos, crea presupuestos y conoce las fórmulas esenciales.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80',
        hours: 3,
        level: 'Principiante',
      },
      {
        key: 'ingles-conversacion',
        category: 'Idiomas',
        title: 'Inglés para conversar',
        description: 'Practica frases cotidianas, pronunciación y conversaciones breves.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=1200&q=80',
        hours: 5,
        level: 'Básico',
      },
      {
        key: 'presentaciones-efectivas',
        category: 'Diseño',
        title: 'Presentaciones visuales efectivas',
        description: 'Diseña diapositivas claras con jerarquía, color y recursos visuales.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1545235617-9465d2a55698?auto=format&fit=crop&w=1200&q=80',
        hours: 2,
        level: 'Principiante',
      },
      {
        key: 'idea-a-emprendimiento',
        category: 'Emprendimiento',
        title: 'De una idea a un plan de negocio',
        description: 'Define un problema, una propuesta de valor y los primeros pasos para probarla.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1200&q=80',
        hours: 4,
        level: 'Básico',
      },
      {
        key: 'organizacion-del-tiempo',
        category: 'Bienestar',
        title: 'Organización del tiempo y hábitos',
        description: 'Prioriza tareas y construye rutinas de estudio sostenibles.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1200&q=80',
        hours: 2,
        level: 'Todos los niveles',
      },
      {
        key: 'javascript-desde-cero',
        category: 'Tecnología',
        title: 'JavaScript desde cero',
        description: 'Conoce variables, funciones y eventos con ejercicios para crear páginas interactivas.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
        hours: 5,
        level: 'Principiante',
      },
      {
        key: 'canva-redes-sociales',
        category: 'Diseño',
        title: 'Diseño para redes con Canva',
        description: 'Crea publicaciones claras con plantillas, tipografía y paletas de color.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1545235617-9465d2a55698?auto=format&fit=crop&w=1200&q=80',
        hours: 3,
        level: 'Principiante',
      },
      {
        key: 'fotografia-movil',
        category: 'Diseño',
        title: 'Fotografía con tu teléfono',
        description: 'Practica encuadre, luz natural y composición usando la cámara de tu móvil.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80',
        hours: 2,
        level: 'Principiante',
      },
      {
        key: 'frances-para-viajar',
        category: 'Idiomas',
        title: 'Francés básico para viajar',
        description: 'Aprende saludos y expresiones útiles para transporte, comida y hospedaje.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80',
        hours: 4,
        level: 'Principiante',
      },
      {
        key: 'presupuesto-personal',
        category: 'Finanzas',
        title: 'Presupuesto personal paso a paso',
        description: 'Organiza ingresos y gastos y establece metas de ahorro alcanzables.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80',
        hours: 3,
        level: 'Básico',
      },
      {
        key: 'marketing-negocio',
        category: 'Emprendimiento',
        title: 'Marketing digital para pequeños negocios',
        description: 'Define a quién quieres llegar y prepara un plan sencillo de contenido y promoción.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
        hours: 4,
        level: 'Básico',
      },
      {
        key: 'reparacion-bicicleta',
        category: 'Reparaciones',
        title: 'Mantenimiento básico de bicicletas',
        description: 'Revisa frenos, llantas y cadena, y aprende cuidados básicos para tus recorridos.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=1200&q=80',
        hours: 3,
        level: 'Principiante',
        modality: 'Presencial',
      },
      {
        key: 'comunicacion-efectiva',
        category: 'Asesorías',
        title: 'Comunicación efectiva en equipo',
        description: 'Practica escucha activa, retroalimentación clara y acuerdos de colaboración.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=80',
        hours: 2,
        level: 'Básico',
      },
      {
        key: 'bienestar-autocuidado',
        category: 'Bienestar',
        title: 'Hábitos de bienestar y autocuidado',
        description: 'Diseña una rutina realista de descanso, movimiento y pausas saludables.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1200&q=80',
        hours: 2,
        level: 'Todos los niveles',
      },
      {
        key: 'cocina-principiantes',
        category: 'Cocina',
        title: 'Cocina práctica para principiantes',
        description: 'Prepara platillos sencillos y conoce técnicas básicas para organizar ingredientes.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1200&q=80',
        hours: 3,
        level: 'Principiante',
        modality: 'Presencial',
      },
      {
        key: 'asesoria-algebra',
        category: 'Asesorías',
        title: 'Álgebra paso a paso',
        description: 'Resuelve ecuaciones y practica operaciones algebraicas con ejemplos guiados.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=1200&q=80',
        hours: 3,
        level: 'Básico',
      },
      {
        key: 'redaccion-academica',
        category: 'Asesorías',
        title: 'Redacción académica clara',
        description: 'Organiza argumentos, estructura párrafos y mejora la claridad de tus trabajos.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80',
        hours: 2,
        level: 'Intermedio',
      },
      {
        key: 'diseno-ui-ux',
        category: 'Diseño',
        title: 'Fundamentos de diseño UI y UX',
        description: 'Conoce jerarquía visual, consistencia y principios para diseñar interfaces fáciles de usar.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1545235617-9465d2a55698?auto=format&fit=crop&w=1200&q=80',
        hours: 4,
        level: 'Principiante',
      },
      {
        key: 'fotografia-producto',
        category: 'Diseño',
        title: 'Fotografía de producto con celular',
        description: 'Prepara fondos, aprovecha la luz y compón fotografías para mostrar tus productos.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80',
        hours: 3,
        level: 'Principiante',
      },
      {
        key: 'excel-tablas-dinamicas',
        category: 'Finanzas',
        title: 'Tablas dinámicas en Excel',
        description: 'Resume listas de datos y crea reportes sencillos con tablas dinámicas y filtros.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80',
        hours: 3,
        level: 'Intermedio',
      },
      {
        key: 'presupuesto-emprendedor',
        category: 'Finanzas',
        title: 'Costos y presupuesto para emprender',
        description: 'Calcula costos básicos, organiza gastos y estima un precio inicial para tu producto.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
        hours: 3,
        level: 'Básico',
      },
      {
        key: 'seguridad-digital',
        category: 'Tecnología',
        title: 'Seguridad digital cotidiana',
        description: 'Aprende hábitos para proteger tus cuentas, reconocer enlaces sospechosos y administrar contraseñas.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
        hours: 2,
        level: 'Principiante',
      },
      {
        key: 'html-css-basico',
        category: 'Tecnología',
        title: 'Tu primera página con HTML y CSS',
        description: 'Construye una página sencilla usando estructura HTML, estilos y diseño adaptable.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80',
        hours: 5,
        level: 'Principiante',
      },
      {
        key: 'ingles-entrevista',
        category: 'Idiomas',
        title: 'Inglés para entrevistas de trabajo',
        description: 'Practica presentaciones breves, preguntas frecuentes y vocabulario profesional.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=1200&q=80',
        hours: 3,
        level: 'Intermedio',
      },
      {
        key: 'cocina-preparacion-semanal',
        category: 'Cocina',
        title: 'Organización de comidas semanales',
        description: 'Planea un menú práctico, organiza ingredientes y prepara recetas sencillas para la semana.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1200&q=80',
        hours: 3,
        level: 'Básico',
      },
      {
        key: 'arreglos-basicos-ropa',
        category: 'Reparaciones',
        title: 'Arreglos básicos de ropa',
        description: 'Practica costuras sencillas, reemplazo de botones y reparación de dobladillos.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=1200&q=80',
        hours: 2,
        level: 'Principiante',
        modality: 'Presencial',
      },
      {
        key: 'habitos-estudio',
        category: 'Bienestar',
        title: 'Hábitos y técnicas de estudio',
        description: 'Prueba técnicas de repaso, planificación y pausas para organizar mejor tus sesiones de estudio.',
        instructor: 'Comunidad Banco de Tiempo',
        imageUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1200&q=80',
        hours: 2,
        level: 'Principiante',
      },
    ];

    for (const course of sampleCourses) {
      const category = await db.getFirstAsync(
        'SELECT id FROM categories WHERE name = ?',
        course.category,
      );
      await db.runAsync(
        `INSERT OR IGNORE INTO courses
          (seed_key, category_id, title, description, instructor, image_url, duration_hours, level, modality)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        course.key,
        category.id,
        course.title,
        course.description,
        course.instructor,
        course.imageUrl,
        course.hours,
        course.level,
        course.modality ?? 'En Línea',
      );
      await db.runAsync(
        `UPDATE courses SET image_url = ?
        WHERE seed_key = ? AND (image_url IS NULL OR image_url = '')`,
        course.imageUrl,
        course.key,
      );
    }

    await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
  });
}

async function hashPassword(password, salt) {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${salt}:${password}`,
  );
}

function publicUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    available: row.available,
    reserved: row.reserved,
    totalEarned: row.total_earned,
  };
}

export async function registerUser(db, { name, email, password }) {
  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedName) throw new Error('Escribe tu nombre completo.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error('Escribe un correo electrónico válido.');
  }
  if (password.length < 8) throw new Error('La contraseña debe tener al menos 8 caracteres.');
  const salt = Crypto.randomUUID();
  const passwordHash = await hashPassword(password, salt);

  try {
    let userId;
    await db.withTransactionAsync(async () => {
      const result = await db.runAsync(
        'INSERT INTO users (name, email, password_salt, password_hash) VALUES (?, ?, ?, ?)',
        normalizedName,
        normalizedEmail,
        salt,
        passwordHash,
      );
      userId = result.lastInsertRowId;
      await db.runAsync(
        'INSERT OR REPLACE INTO local_session (id, user_id) VALUES (1, ?)',
        userId,
      );
    });
    return getUserById(db, userId);
  } catch (error) {
    if (error.message?.includes('UNIQUE constraint failed: users.email')) {
      throw new Error('Ya existe una cuenta con ese correo.');
    }
    throw error;
  }
}

export async function getAdminCount(db) {
  const row = await db.getFirstAsync(
    'SELECT COUNT(*) AS count FROM users WHERE role = ?',
    ADMIN_ROLE,
  );
  return row.count;
}

export async function createFirstAdmin(db, { name, email, password }) {
  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedName) throw new Error('Escribe el nombre del administrador.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error('Escribe un correo electrónico válido.');
  }
  if (password.length < 8) throw new Error('La contraseña debe tener al menos 8 caracteres.');

  const salt = Crypto.randomUUID();
  const passwordHash = await hashPassword(password, salt);

  try {
    let userId;
    await db.withTransactionAsync(async () => {
      if (await getAdminCount(db)) {
        throw new Error('El administrador inicial ya fue creado.');
      }
      const existingUser = await db.getFirstAsync(
        `SELECT id, role, active, password_salt, password_hash
        FROM users WHERE email = ? COLLATE NOCASE`,
        normalizedEmail,
      );
      if (existingUser) {
        if (existingUser.role !== USER_ROLE) {
          throw new Error('No se puede convertir esta cuenta en el administrador inicial.');
        }
        if (!existingUser.active) {
          throw new Error('Esta cuenta está suspendida. Contacta al administrador.');
        }
        if ((await hashPassword(password, existingUser.password_salt)) !== existingUser.password_hash) {
          throw new Error('Correo o contraseña incorrectos.');
        }
        await db.runAsync(
          'UPDATE users SET role = ? WHERE id = ? AND role = ?',
          ADMIN_ROLE,
          existingUser.id,
          USER_ROLE,
        );
        userId = existingUser.id;
      } else {
        const result = await db.runAsync(
          `INSERT INTO users (name, email, password_salt, password_hash, role)
          VALUES (?, ?, ?, ?, 'ADMIN')`,
          normalizedName,
          normalizedEmail,
          salt,
          passwordHash,
        );
        userId = result.lastInsertRowId;
      }
      await db.runAsync(
        'INSERT OR REPLACE INTO local_session (id, user_id) VALUES (1, ?)',
        userId,
      );
    });
    return getUserById(db, userId);
  } catch (error) {
    if (error.message?.includes('UNIQUE constraint failed: users.email')) {
      throw new Error('Ya existe una cuenta con ese correo.');
    }
    if (error.message?.includes('UNIQUE constraint failed: users.role')) {
      throw new Error('El administrador inicial ya fue creado.');
    }
    throw error;
  }
}

export async function loginUser(db, { email, password, expectedRole }) {
  if (expectedRole && expectedRole !== ADMIN_ROLE && expectedRole !== USER_ROLE) {
    throw new Error('Selecciona un tipo de acceso válido.');
  }
  const row = await db.getFirstAsync(
    'SELECT * FROM users WHERE email = ? COLLATE NOCASE',
    email.trim(),
  );
  if (!row || (await hashPassword(password, row.password_salt)) !== row.password_hash) {
    throw new Error('Correo o contraseña incorrectos.');
  }
  if (!row.active) throw new Error('Esta cuenta está suspendida. Contacta al administrador.');
  if (row.role !== ADMIN_ROLE && row.role !== USER_ROLE) {
    throw new Error('La cuenta no tiene un rol válido. Contacta al administrador.');
  }
  if (expectedRole && row.role !== expectedRole) {
    throw new Error(
      expectedRole === ADMIN_ROLE
        ? 'Esta cuenta es de usuario normal. Selecciona Usuario o registra el administrador inicial.'
        : 'Esta cuenta es administradora. Selecciona Administrador para continuar.',
    );
  }
  await db.runAsync(
    'INSERT OR REPLACE INTO local_session (id, user_id) VALUES (1, ?)',
    row.id,
  );
  return publicUser(row);
}

export async function getCurrentUser(db) {
  const row = await db.getFirstAsync(
    'SELECT users.* FROM local_session JOIN users ON users.id = local_session.user_id WHERE local_session.id = 1 AND users.active = 1',
  );
  if (!row) await db.runAsync('DELETE FROM local_session WHERE id = 1');
  return publicUser(row);
}

async function getUserById(db, id) {
  const row = await db.getFirstAsync('SELECT * FROM users WHERE id = ?', id);
  return publicUser(row);
}

export async function logoutUser(db) {
  await db.runAsync('DELETE FROM local_session WHERE id = 1');
}

export async function getCategories(db) {
  return db.getAllAsync('SELECT id, name FROM categories ORDER BY name');
}

async function assertCurrentUser(db, userId, expectedRole = null) {
  if (!Number.isInteger(userId) || userId < 1) {
    throw new Error('Inicia sesión con la cuenta correspondiente para realizar esta acción.');
  }
  const user = await db.getFirstAsync(
    `SELECT users.id, users.role
    FROM local_session
    JOIN users ON users.id = local_session.user_id
    WHERE local_session.id = 1 AND users.id = ? AND users.active = 1`,
    userId,
  );
  if (!user) {
    throw new Error('La sesión actual no corresponde a la cuenta que realiza esta acción.');
  }
  if (expectedRole && user.role !== expectedRole) {
    throw new Error(
      expectedRole === ADMIN_ROLE
        ? 'Se requiere una cuenta administradora para realizar esta acción.'
        : 'Se requiere una cuenta de usuario para realizar esta acción.',
    );
  }
  return user;
}

async function assertAdministrator(db, userId) {
  await assertCurrentUser(db, userId, ADMIN_ROLE);
}

async function assertRegularUser(db, userId) {
  await assertCurrentUser(db, userId, USER_ROLE);
}

export async function getUsersForAdmin(db, adminId) {
  await assertAdministrator(db, adminId);
  return db.getAllAsync(
    `SELECT id, name, email, role, active, available, reserved, total_earned AS totalEarned,
      created_at AS createdAt
    FROM users
    ORDER BY role, name COLLATE NOCASE`,
  ).then((rows) => rows.map((row) => ({ ...row, active: Boolean(row.active) })));
}

export async function setUserActive(db, adminId, userId, active) {
  if (!Number.isInteger(userId) || userId < 1) {
    throw new Error('Selecciona una cuenta válida.');
  }
  if (typeof active !== 'boolean') throw new Error('Selecciona un estado válido.');
  await assertAdministrator(db, adminId);
  if (userId === adminId) throw new Error('No puedes cambiar el estado de tu propia cuenta.');

  const result = await db.runAsync(
    'UPDATE users SET active = ? WHERE id = ? AND role = ?',
    active ? 1 : 0,
    userId,
    USER_ROLE,
  );
  if (result.changes === 0) {
    throw new Error('No se encontró una cuenta de usuario que puedas administrar.');
  }
}

export async function updateProfile(db, userId, { name, email, currentPassword, newPassword }) {
  const normalizedName = typeof name === 'string' ? name.trim() : '';
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!normalizedName) throw new Error('Escribe tu nombre completo.');
  if (normalizedName.length > 100) throw new Error('El nombre no puede superar 100 caracteres.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error('Escribe un correo electrónico válido.');
  }
  await assertCurrentUser(db, userId);
  const account = await db.getFirstAsync(
    'SELECT password_salt, password_hash FROM users WHERE id = ?',
    userId,
  );
  let salt = account.password_salt;
  let passwordHash = account.password_hash;
  if (Boolean(currentPassword) !== Boolean(newPassword)) {
    throw new Error('Para cambiar la contraseña, completa la contraseña actual y la nueva.');
  }
  if (newPassword) {
    if ((await hashPassword(currentPassword, salt)) !== passwordHash) {
      throw new Error('La contraseña actual es incorrecta.');
    }
    if (newPassword.length < 8) {
      throw new Error('La nueva contraseña debe tener al menos 8 caracteres.');
    }
    salt = Crypto.randomUUID();
    passwordHash = await hashPassword(newPassword, salt);
  }
  try {
    await db.runAsync(
      `UPDATE users
      SET name = ?, email = ?, password_salt = ?, password_hash = ?
      WHERE id = ?`,
      normalizedName,
      normalizedEmail,
      salt,
      passwordHash,
      userId,
    );
  } catch (error) {
    if (error.message?.includes('UNIQUE constraint failed: users.email')) {
      throw new Error('Ya existe una cuenta con ese correo.');
    }
    throw error;
  }
  return getUserById(db, userId);
}

export async function getWalletData(db, userId) {
  await assertRegularUser(db, userId);
  const balance = await db.getFirstAsync(
    `SELECT available, reserved, total_earned AS totalEarned
    FROM users WHERE id = ?`,
    userId,
  );
  const rows = await db.getAllAsync(
    `SELECT r.id, r.status, r.hours, s.title AS serviceTitle,
      r.buyer_id = ? AS isBuyer,
      CASE WHEN r.buyer_id = ? THEN tutor.name ELSE buyer.name END AS counterpart,
      strftime('%Y-%m-%dT%H:%M:%fZ', r.created_at) AS createdAt
    FROM requests r
    JOIN services s ON s.id = r.service_id
    JOIN users buyer ON buyer.id = r.buyer_id
    JOIN users tutor ON tutor.id = r.tutor_id
    WHERE r.buyer_id = ? OR r.tutor_id = ?
    ORDER BY r.created_at DESC, r.id DESC`,
    userId,
    userId,
    userId,
    userId,
  );
  const transactions = rows.map((row) => {
    if (row.isBuyer) {
      if (row.status === 'Pendiente' || row.status === 'En Proceso') {
        return { ...row, amount: -row.hours, type: 'reserved', label: 'Créditos en reserva' };
      }
      if (row.status === 'Completada') {
        return { ...row, amount: -row.hours, type: 'spent', label: 'Intercambio completado' };
      }
      return { ...row, amount: 0, type: 'released', label: 'Créditos liberados por rechazo' };
    }
    if (row.status === 'Completada') {
      return { ...row, amount: row.hours, type: 'earned', label: 'Créditos recibidos' };
    }
    if (row.status === 'Rechazada') {
      return { ...row, amount: 0, type: 'released', label: 'Solicitud rechazada' };
    }
    return {
      ...row,
      amount: 0,
      type: 'pending',
      label: row.status === 'Pendiente' ? 'Solicitud recibida' : 'Sesión en curso',
    };
  });
  return { balance, transactions };
}

export async function getNotifications(db, userId) {
  await assertRegularUser(db, userId);
  const rows = await db.getAllAsync(
    `SELECT r.id, r.status, r.hours, s.title AS serviceTitle,
      CASE WHEN r.tutor_id = ? THEN buyer.name ELSE tutor.name END AS counterpart,
      CASE WHEN r.tutor_id = ? THEN 1 ELSE 0 END AS isReceiver,
      strftime('%Y-%m-%dT%H:%M:%fZ', r.created_at) AS createdAt
    FROM requests r
    JOIN services s ON s.id = r.service_id
    JOIN users buyer ON buyer.id = r.buyer_id
    JOIN users tutor ON tutor.id = r.tutor_id
    WHERE r.buyer_id = ? OR r.tutor_id = ?
    ORDER BY r.created_at DESC, r.id DESC`,
    userId,
    userId,
    userId,
    userId,
  );
  return rows.map((row) => ({
    ...row,
    isReceiver: Boolean(row.isReceiver),
    title: row.isReceiver && row.status === 'Pendiente'
      ? 'Nueva solicitud recibida'
      : row.status === 'En Proceso'
        ? 'Intercambio en curso'
        : row.status === 'Completada'
          ? 'Intercambio completado'
          : row.status === 'Rechazada'
            ? 'Solicitud rechazada'
            : 'Solicitud enviada',
  }));
}

export async function getAdminMetrics(db, adminId) {
  await assertAdministrator(db, adminId);
  const summary = await db.getFirstAsync(
    `SELECT
      (SELECT COUNT(*) FROM users WHERE role = 'USUARIO' AND active = 1) AS activeUsers,
      (SELECT COUNT(*) FROM services WHERE active = 1) AS activeServices,
      (SELECT COUNT(*) FROM courses WHERE active = 1) AS activeCourses,
      (SELECT COUNT(*) FROM requests) AS totalRequests,
      (SELECT COUNT(*) FROM requests WHERE status = 'Completada') AS completedRequests,
      (SELECT COALESCE(SUM(hours), 0) FROM requests WHERE status = 'Completada') AS exchangedHours`,
  );
  const demand = await db.getAllAsync(
    `SELECT categories.name AS category, COUNT(requests.id) AS requestCount
    FROM categories
    LEFT JOIN services ON services.category_id = categories.id
    LEFT JOIN requests ON requests.service_id = services.id
    GROUP BY categories.id, categories.name
    ORDER BY requestCount DESC, categories.name`,
  );
  return { summary, demand };
}

export async function getAdminReport(db, adminId, module, fromDate, toDate) {
  await assertAdministrator(db, adminId);
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  if (!datePattern.test(fromDate) || !datePattern.test(toDate)) {
    throw new Error('Selecciona fechas con formato AAAA-MM-DD.');
  }
  function isValidDate(value) {
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year &&
      date.getMonth() + 1 === month &&
      date.getDate() === day;
  }
  if (
    !isValidDate(fromDate) ||
    !isValidDate(toDate) ||
    fromDate > toDate
  ) {
    throw new Error('El rango de fechas no es válido.');
  }

  if (module === 'Intercambios') {
    return db.getAllAsync(
      `SELECT r.id AS folio, s.title AS servicio, buyer.name AS solicitante,
        tutor.name AS tutor, r.status AS estado, r.hours AS horas,
        r.created_at AS fecha
      FROM requests r
      JOIN services s ON s.id = r.service_id
      JOIN users buyer ON buyer.id = r.buyer_id
      JOIN users tutor ON tutor.id = r.tutor_id
      WHERE date(r.created_at) BETWEEN date(?) AND date(?)
      ORDER BY r.created_at DESC, r.id DESC`,
      fromDate,
      toDate,
    );
  }
  if (module === 'Usuarios') {
    return db.getAllAsync(
      `SELECT id, name AS nombre, email AS correo, role AS rol,
        active AS activo, available AS disponibles, reserved AS reservados,
        total_earned AS ganados, created_at AS fecha
      FROM users
      WHERE date(created_at) BETWEEN date(?) AND date(?)
      ORDER BY created_at DESC, id DESC`,
      fromDate,
      toDate,
    );
  }
  if (module === 'Créditos') {
    return db.getAllAsync(
      `SELECT r.id AS folio, s.title AS servicio, buyer.name AS solicitante,
        tutor.name AS tutor, r.status AS estado, r.hours AS horas,
        CASE WHEN r.status = 'Completada' THEN -r.hours
          WHEN r.status IN ('Pendiente', 'En Proceso') THEN -r.hours
          ELSE 0 END AS efectoSolicitante,
        CASE WHEN r.status = 'Completada' THEN r.hours ELSE 0 END AS efectoTutor,
        r.created_at AS fecha
      FROM requests r
      JOIN services s ON s.id = r.service_id
      JOIN users buyer ON buyer.id = r.buyer_id
      JOIN users tutor ON tutor.id = r.tutor_id
      WHERE date(r.created_at) BETWEEN date(?) AND date(?)
      ORDER BY r.created_at DESC, r.id DESC`,
      fromDate,
      toDate,
    );
  }
  throw new Error('Selecciona un módulo válido para el reporte.');
}

export async function addCategory(db, adminId, name) {
  const normalizedName = name.trim();
  if (!normalizedName) throw new Error('Escribe el nombre de la categoría.');
  if (normalizedName.length > 40) throw new Error('La categoría no puede superar 40 caracteres.');
  await assertAdministrator(db, adminId);

  try {
    const existing = await db.getFirstAsync(
      'SELECT id FROM categories WHERE name = ? COLLATE NOCASE',
      normalizedName,
    );
    if (existing) throw new Error('Ya existe una categoría con ese nombre.');
    await db.runAsync('INSERT INTO categories (name) VALUES (?)', normalizedName);
  } catch (error) {
    if (error.message === 'Ya existe una categoría con ese nombre.') throw error;
    if (error.message?.includes('UNIQUE constraint failed: categories.name')) {
      throw new Error('Ya existe una categoría con ese nombre.');
    }
    throw error;
  }
}

export async function getCourseCategories(db) {
  return db.getAllAsync(
    `SELECT categories.id, categories.name, COUNT(courses.id) AS courseCount
    FROM categories
    LEFT JOIN courses ON courses.category_id = categories.id AND courses.active = 1
    GROUP BY categories.id, categories.name
    HAVING COUNT(courses.id) > 0
    ORDER BY categories.name`,
  );
}

export async function getCourses(db, userId = null, categoryId = null) {
  if (userId !== null) await assertCurrentUser(db, userId);
  let where = 'WHERE courses.active = 1';
  const params = [userId];
  if (Number.isInteger(categoryId)) {
    where += ' AND courses.category_id = ?';
    params.push(categoryId);
  }

  const rows = await db.getAllAsync(
    `SELECT courses.id, courses.title, courses.description, courses.instructor,
      courses.image_url AS imageUrl, courses.duration_hours AS durationHours,
      courses.level, courses.modality,
      courses.created_by AS createdBy, users.name AS createdByName,
      categories.id AS categoryId, categories.name AS category,
      COALESCE((
        SELECT ROUND(AVG(course_ratings.rating), 1)
        FROM course_ratings
        WHERE course_ratings.course_id = courses.id
      ), 0) AS averageRating,
      (
        SELECT COUNT(*) FROM course_ratings
        WHERE course_ratings.course_id = courses.id
      ) AS ratingCount,
      EXISTS (
        SELECT 1 FROM course_favorites
        WHERE course_favorites.course_id = courses.id
          AND course_favorites.user_id = ?
      ) AS isFavorite
    FROM courses
    JOIN categories ON categories.id = courses.category_id
    LEFT JOIN users ON users.id = courses.created_by
    ${where}
    ORDER BY courses.title`,
    ...params,
  );
  return rows.map((row) => ({ ...row, isFavorite: Boolean(row.isFavorite) }));
}

export async function getCourseById(db, courseId, userId = null) {
  if (userId !== null) await assertCurrentUser(db, userId);
  const row = await db.getFirstAsync(
    `SELECT courses.id, courses.title, courses.description, courses.instructor,
      courses.image_url AS imageUrl, courses.duration_hours AS durationHours,
      courses.level, courses.modality,
      categories.id AS categoryId, categories.name AS category,
      COALESCE((
        SELECT ROUND(AVG(course_ratings.rating), 1)
        FROM course_ratings
        WHERE course_ratings.course_id = courses.id
      ), 0) AS averageRating,
      (
        SELECT COUNT(*) FROM course_ratings
        WHERE course_ratings.course_id = courses.id
      ) AS ratingCount,
      (
        SELECT course_ratings.rating FROM course_ratings
        WHERE course_ratings.course_id = courses.id AND course_ratings.user_id = ?
      ) AS userRating,
      EXISTS (
        SELECT 1 FROM course_favorites
        WHERE course_favorites.course_id = courses.id
          AND course_favorites.user_id = ?
      ) AS isFavorite
    FROM courses
    JOIN categories ON categories.id = courses.category_id
    WHERE courses.id = ? AND courses.active = 1`,
    userId,
    userId,
    courseId,
  );
  return row ? { ...row, isFavorite: Boolean(row.isFavorite) } : null;
}

export async function getCourseComments(db, courseId) {
  if (!Number.isInteger(courseId) || courseId < 1) {
    throw new Error('Selecciona un curso válido.');
  }
  return db.getAllAsync(
    `SELECT course_comments.id, course_comments.body,
      course_comments.created_at AS createdAt, users.id AS authorId,
      users.name AS authorName
    FROM course_comments
    JOIN courses ON courses.id = course_comments.course_id AND courses.active = 1
    JOIN users ON users.id = course_comments.author_id AND users.active = 1
    WHERE course_comments.course_id = ?
    ORDER BY course_comments.created_at DESC, course_comments.id DESC`,
    courseId,
  );
}

export async function addCourseComment(db, userId, courseId, body) {
  if (!Number.isInteger(courseId) || courseId < 1) {
    throw new Error('Selecciona un curso válido.');
  }
  const comment = typeof body === 'string' ? body.trim() : '';
  if (!comment) throw new Error('Escribe un comentario antes de publicarlo.');
  if (comment.length > 1000) throw new Error('El comentario no puede superar 1000 caracteres.');
  await assertCurrentUser(db, userId);
  const course = await db.getFirstAsync(
    'SELECT id FROM courses WHERE id = ? AND active = 1',
    courseId,
  );
  if (!course) throw new Error('Este curso ya no está disponible.');

  await db.runAsync(
    'INSERT INTO course_comments (course_id, author_id, body) VALUES (?, ?, ?)',
    courseId,
    userId,
    comment,
  );
}

export async function rateCourse(db, userId, courseId, rating) {
  if (!Number.isInteger(courseId) || courseId < 1) {
    throw new Error('Selecciona un curso válido.');
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error('La calificación debe ser de 1 a 5 estrellas.');
  }
  await assertCurrentUser(db, userId);
  const course = await db.getFirstAsync(
    'SELECT id FROM courses WHERE id = ? AND active = 1',
    courseId,
  );
  if (!course) throw new Error('Este curso ya no está disponible.');

  await db.runAsync(
    `INSERT INTO course_ratings (course_id, user_id, rating)
    VALUES (?, ?, ?)
    ON CONFLICT(course_id, user_id) DO UPDATE SET
      rating = excluded.rating,
      updated_at = CURRENT_TIMESTAMP`,
    courseId,
    userId,
    rating,
  );
}

export async function getFavoriteCourses(db, userId) {
  await assertCurrentUser(db, userId);
  return db.getAllAsync(
    `SELECT courses.id, courses.title, courses.description, courses.instructor,
      courses.image_url AS imageUrl, courses.duration_hours AS durationHours,
      courses.level, courses.modality,
      categories.id AS categoryId, categories.name AS category, 1 AS isFavorite,
      COALESCE((
        SELECT ROUND(AVG(course_ratings.rating), 1)
        FROM course_ratings
        WHERE course_ratings.course_id = courses.id
      ), 0) AS averageRating,
      (
        SELECT COUNT(*) FROM course_ratings
        WHERE course_ratings.course_id = courses.id
      ) AS ratingCount
    FROM course_favorites
    JOIN courses ON courses.id = course_favorites.course_id AND courses.active = 1
    JOIN categories ON categories.id = courses.category_id
    WHERE course_favorites.user_id = ?
    ORDER BY course_favorites.created_at DESC`,
    userId,
  ).then((rows) => rows.map((row) => ({ ...row, isFavorite: true })));
}

export async function getOwnedCourses(db, userId) {
  await assertCurrentUser(db, userId);
  const rows = await db.getAllAsync(
    `SELECT courses.id, courses.title, courses.description, courses.instructor,
      courses.image_url AS imageUrl, courses.duration_hours AS durationHours,
      courses.level, courses.modality,
      categories.id AS categoryId, categories.name AS category,
      COALESCE((
        SELECT ROUND(AVG(course_ratings.rating), 1)
        FROM course_ratings
        WHERE course_ratings.course_id = courses.id
      ), 0) AS averageRating,
      (
        SELECT COUNT(*) FROM course_ratings
        WHERE course_ratings.course_id = courses.id
      ) AS ratingCount,
      EXISTS (
        SELECT 1 FROM course_favorites
        WHERE course_favorites.course_id = courses.id
          AND course_favorites.user_id = ?
      ) AS isFavorite
    FROM courses
    JOIN categories ON categories.id = courses.category_id
    WHERE courses.active = 1 AND courses.created_by = ?
    ORDER BY courses.created_at DESC, courses.id DESC`,
    userId,
    userId,
  );
  return rows.map((row) => ({ ...row, isFavorite: Boolean(row.isFavorite) }));
}

export async function toggleCourseFavorite(db, userId, courseId) {
  await assertCurrentUser(db, userId);
  let isFavorite;
  await db.withTransactionAsync(async () => {
    const favorite = await db.getFirstAsync(
      'SELECT 1 AS present FROM course_favorites WHERE user_id = ? AND course_id = ?',
      userId,
      courseId,
    );
    if (favorite) {
      await db.runAsync(
        'DELETE FROM course_favorites WHERE user_id = ? AND course_id = ?',
        userId,
        courseId,
      );
      isFavorite = false;
    } else {
      await db.runAsync(
        'INSERT INTO course_favorites (user_id, course_id) VALUES (?, ?)',
        userId,
        courseId,
      );
      isFavorite = true;
    }
  });
  return isFavorite;
}

async function insertCourse(db, userId, course, requiredRole) {
  const sessionUser = await assertCurrentUser(db, userId, requiredRole);
  const input = course && typeof course === 'object' ? course : {};
  const creator = await db.getFirstAsync(
    'SELECT name FROM users WHERE id = ? AND active = 1',
    sessionUser.id,
  );
  if (!creator) throw new Error('La cuenta ya no está disponible para publicar cursos.');
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const description = typeof input.description === 'string' ? input.description.trim() : '';
  const instructor = requiredRole === USER_ROLE
    ? creator.name
    : typeof input.instructor === 'string'
      ? input.instructor.trim()
      : '';
  const imageUrl = typeof input.imageUrl === 'string' ? input.imageUrl.trim() || null : null;
  if (!title || !description || !instructor) {
    throw new Error('Completa el título, la descripción y el instructor.');
  }
  if (title.length > 100) throw new Error('El título no puede superar 100 caracteres.');
  if (!Number.isInteger(input.categoryId)) throw new Error('Selecciona una categoría.');
  if (!Number.isInteger(input.durationHours) || input.durationHours < 1 || input.durationHours > 100) {
    throw new Error('La duración debe estar entre 1 y 100 horas.');
  }
  if (typeof input.level !== 'string' || !input.level.trim()) {
    throw new Error('Selecciona el nivel del curso.');
  }
  if (
    imageUrl &&
    !/^https:\/\/\S+$/i.test(imageUrl) &&
    !/^(file|content):\/\/\S+$/i.test(imageUrl) &&
    !/^blob:\S+$/i.test(imageUrl)
  ) {
    throw new Error('La imagen debe ser una dirección HTTPS válida o una foto seleccionada del dispositivo.');
  }
  if (!['En Línea', 'Presencial'].includes(input.modality)) {
    throw new Error('Selecciona una modalidad válida.');
  }
  const category = await db.getFirstAsync(
    'SELECT id FROM categories WHERE id = ?',
    input.categoryId,
  );
  if (!category) throw new Error('La categoría seleccionada ya no existe.');

  const normalizedTitle = title.normalize('NFC').replace(/\s+/g, ' ').toLowerCase();
  await db.withTransactionAsync(async () => {
    const existingCourses = await db.getAllAsync('SELECT title FROM courses');
    const duplicate = existingCourses.some(
      (existingCourse) =>
        existingCourse.title.normalize('NFC').replace(/\s+/g, ' ').toLowerCase() === normalizedTitle,
    );
    if (duplicate) throw new Error('Ya existe un curso con ese título.');

    await db.runAsync(
      `INSERT INTO courses
        (category_id, title, description, instructor, image_url, duration_hours, level, modality, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      input.categoryId,
      title,
      description,
      instructor,
      imageUrl,
      input.durationHours,
      input.level.trim(),
      input.modality,
      sessionUser.id,
    );
  });
}

export async function addCourse(db, adminId, course) {
  await insertCourse(db, adminId, course, ADMIN_ROLE);
}

export async function createUserCourse(db, userId, course) {
  await insertCourse(db, userId, course, USER_ROLE);
}

export async function deleteCourse(db, userId, courseId) {
  if (!Number.isInteger(courseId) || courseId < 1) {
    throw new Error('Selecciona un curso válido.');
  }
  await assertCurrentUser(db, userId);
  await db.withTransactionAsync(async () => {
    const result = await db.runAsync(
      'DELETE FROM courses WHERE id = ? AND created_by = ?',
      courseId,
      userId,
    );
    if (result.changes === 0) {
      throw new Error('Solo puedes eliminar cursos que publicaste.');
    }
  });
}

export async function adminDeleteCourse(db, adminId, courseId) {
  if (!Number.isInteger(courseId) || courseId < 1) {
    throw new Error('Selecciona un curso válido.');
  }
  await assertAdministrator(db, adminId);
  const result = await db.runAsync('DELETE FROM courses WHERE id = ?', courseId);
  if (result.changes === 0) throw new Error('No se encontró el curso seleccionado.');
}

export async function getServices(db) {
  return db.getAllAsync(
    `SELECT s.id, s.title, s.description, s.hours, s.modality,
      s.location, s.spots, u.name AS tutor, c.name AS category
    FROM services s
    JOIN users u ON u.id = s.owner_id
    JOIN categories c ON c.id = s.category_id
    WHERE s.active = 1 AND s.spots > 0
    ORDER BY s.created_at DESC, s.id DESC`,
  );
}

export async function getServiceById(db, serviceId) {
  if (!Number.isInteger(serviceId) || serviceId < 1) {
    throw new Error('Selecciona un servicio válido.');
  }
  return db.getFirstAsync(
    `SELECT s.id, s.owner_id AS ownerId, s.title, s.description, s.hours,
      s.modality, s.location, s.availability_days AS availabilityDays,
      s.availability_hours AS availabilityHours, s.spots,
      u.name AS tutor, c.name AS category,
      COALESCE(ROUND(AVG(service_reviews.rating), 1), 0) AS rating,
      COUNT(service_reviews.request_id) AS reviewCount
    FROM services s
    JOIN users u ON u.id = s.owner_id AND u.active = 1
    JOIN categories c ON c.id = s.category_id
    LEFT JOIN requests ON requests.service_id = s.id
    LEFT JOIN service_reviews ON service_reviews.request_id = requests.id
    WHERE s.id = ? AND s.active = 1
    GROUP BY s.id`,
    serviceId,
  );
}

export async function getServiceReviews(db, serviceId) {
  if (!Number.isInteger(serviceId) || serviceId < 1) {
    throw new Error('Selecciona un servicio válido.');
  }
  return db.getAllAsync(
    `SELECT service_reviews.rating, service_reviews.body,
      service_reviews.created_at AS createdAt, users.name AS reviewerName
    FROM service_reviews
    JOIN requests ON requests.id = service_reviews.request_id
    JOIN users ON users.id = service_reviews.reviewer_id AND users.active = 1
    WHERE requests.service_id = ?
    ORDER BY service_reviews.created_at DESC, service_reviews.request_id DESC`,
    serviceId,
  );
}

export async function addService(db, userId, service) {
  await assertRegularUser(db, userId);
  const title = service.title.trim();
  const description = service.description.trim();
  if (!title || !description) throw new Error('Completa el título y la descripción.');
  if (!Number.isInteger(service.categoryId)) throw new Error('Selecciona una categoría.');
  if (!Number.isInteger(service.hours) || service.hours < 1 || service.hours > 24) {
    throw new Error('La duración debe ser de 1 a 24 horas.');
  }
  if (!['En Línea', 'Presencial'].includes(service.modality)) {
    throw new Error('Selecciona una modalidad válida.');
  }
  const category = await db.getFirstAsync(
    'SELECT id FROM categories WHERE id = ?',
    service.categoryId,
  );
  if (!category) throw new Error('La categoría seleccionada ya no existe.');

  const result = await db.runAsync(
    `INSERT INTO services
      (owner_id, category_id, title, description, hours, modality, location)
    VALUES (?, ?, ?, ?, ?, ?, ?)`,
    userId,
    service.categoryId,
    title,
    description,
    service.hours,
    service.modality,
    service.location?.trim() || null,
  );
  return result.lastInsertRowId;
}

export async function getOwnedServices(db, userId) {
  await assertRegularUser(db, userId);
  return db.getAllAsync(
    `SELECT s.id, s.title, s.description, s.hours, s.modality, s.location,
      s.availability_days AS availabilityDays,
      s.availability_hours AS availabilityHours,
      c.name AS category, s.created_at AS createdAt
    FROM services s
    JOIN categories c ON c.id = s.category_id
    WHERE s.owner_id = ? AND s.active = 1
    ORDER BY s.created_at DESC, s.id DESC`,
    userId,
  );
}

export async function updateServiceAvailability(db, userId, serviceId, {
  days,
  hours,
  location,
}) {
  const validDays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  if (!Number.isInteger(serviceId) || serviceId < 1) {
    throw new Error('Selecciona una publicación válida.');
  }
  if (
    !Array.isArray(days) ||
    days.length === 0 ||
    days.some((day) => !validDays.includes(day)) ||
    new Set(days).size !== days.length
  ) {
    throw new Error('Selecciona al menos un día disponible.');
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d - ([01]\d|2[0-3]):[0-5]\d$/.test(hours)) {
    throw new Error('Indica un horario válido, por ejemplo 16:00 - 19:00.');
  }
  const [startTime, endTime] = hours.split(' - ').map((time) => {
    const [hour, minute] = time.split(':').map(Number);
    return hour * 60 + minute;
  });
  if (startTime >= endTime) throw new Error('La hora de término debe ser posterior al inicio.');
  const normalizedLocation = typeof location === 'string' ? location.trim() : '';
  if (normalizedLocation.length > 150) {
    throw new Error('La ubicación no puede superar 150 caracteres.');
  }
  await assertRegularUser(db, userId);
  const result = await db.runAsync(
    `UPDATE services
    SET availability_days = ?, availability_hours = ?, location = ?
    WHERE id = ? AND owner_id = ? AND active = 1`,
    days.join(','),
    hours,
    normalizedLocation || null,
    serviceId,
    userId,
  );
  if (result.changes === 0) {
    throw new Error('Solo puedes actualizar el horario de una publicación activa tuya.');
  }
}

export async function getUserSkills(db, userId) {
  await assertRegularUser(db, userId);
  return db.getAllAsync(
    `SELECT id, name, level, created_at AS createdAt
    FROM user_skills WHERE user_id = ?
    ORDER BY created_at DESC, id DESC`,
    userId,
  );
}

export async function addUserSkill(db, userId, name, level) {
  const skillName = typeof name === 'string' ? name.trim() : '';
  if (!skillName) throw new Error('Escribe el nombre de la habilidad.');
  if (skillName.length > 80) throw new Error('El nombre no puede superar 80 caracteres.');
  if (!['Principiante', 'Intermedio', 'Avanzado'].includes(level)) {
    throw new Error('Selecciona un nivel válido.');
  }
  await assertRegularUser(db, userId);
  try {
    await db.runAsync(
      'INSERT INTO user_skills (user_id, name, level) VALUES (?, ?, ?)',
      userId,
      skillName,
      level,
    );
  } catch (error) {
    if (error.message?.includes('UNIQUE constraint failed: user_skills.user_id, user_skills.name')) {
      throw new Error('Ya registraste esa habilidad.');
    }
    throw error;
  }
}

export async function deleteUserSkill(db, userId, skillId) {
  if (!Number.isInteger(skillId) || skillId < 1) {
    throw new Error('Selecciona una habilidad válida.');
  }
  await assertRegularUser(db, userId);
  const result = await db.runAsync(
    'DELETE FROM user_skills WHERE id = ? AND user_id = ?',
    skillId,
    userId,
  );
  if (result.changes === 0) throw new Error('No se encontró esa habilidad en tu perfil.');
}

export async function deleteService(db, userId, serviceId) {
  if (!Number.isInteger(serviceId) || serviceId < 1) {
    throw new Error('Selecciona una publicación válida.');
  }
  await assertRegularUser(db, userId);
  await db.withTransactionAsync(async () => {
    const service = await db.getFirstAsync(
      'SELECT id FROM services WHERE id = ? AND owner_id = ? AND active = 1',
      serviceId,
      userId,
    );
    if (!service) throw new Error('Solo puedes eliminar publicaciones tuyas que sigan activas.');

    const openRequests = await db.getFirstAsync(
      `SELECT COUNT(*) AS count FROM requests
      WHERE service_id = ? AND status IN ('Pendiente', 'En Proceso')`,
      serviceId,
    );
    if (openRequests.count > 0) {
      throw new Error('No puedes eliminar esta publicación mientras tenga intercambios pendientes o en proceso.');
    }

    await db.runAsync(
      'UPDATE services SET active = 0, spots = 0 WHERE id = ? AND owner_id = ?',
      serviceId,
      userId,
    );
  });
}

export async function createRequest(db, buyerId, serviceId, proposedAt, initialMessage = '') {
  if (!Number.isInteger(serviceId) || serviceId < 1) {
    throw new Error('Selecciona un servicio válido.');
  }
  if (proposedAt) {
    const dateParts = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(proposedAt);
    if (!dateParts) {
      throw new Error('La fecha y hora propuestas no tienen un formato válido.');
    }
    const [, year, month, day, hour, minute] = dateParts.map(Number);
    const proposedDate = new Date(proposedAt);
    if (
      Number.isNaN(proposedDate.getTime()) ||
      proposedDate.getFullYear() !== year ||
      proposedDate.getMonth() + 1 !== month ||
      proposedDate.getDate() !== day ||
      proposedDate.getHours() !== hour ||
      proposedDate.getMinutes() !== minute ||
      proposedDate.getTime() <= Date.now()
    ) {
      throw new Error('La fecha y hora propuestas deben ser válidas y futuras.');
    }
  }
  const message = typeof initialMessage === 'string' ? initialMessage.trim() : '';
  if (message.length > 1000) {
    throw new Error('El mensaje inicial no puede superar 1000 caracteres.');
  }
  await assertRegularUser(db, buyerId);
  await db.withTransactionAsync(async () => {
    const service = await db.getFirstAsync(
      'SELECT id, owner_id, hours, spots FROM services WHERE id = ? AND active = 1',
      serviceId,
    );
    if (!service || service.spots < 1) throw new Error('Este servicio ya no está disponible.');
    if (service.owner_id === buyerId) throw new Error('No puedes solicitar tu propio servicio.');

    const buyer = await db.getFirstAsync(
      'SELECT available FROM users WHERE id = ?',
      buyerId,
    );
    if (!buyer || buyer.available < service.hours) {
      throw new Error('No tienes suficientes créditos disponibles.');
    }

    await db.runAsync(
      'UPDATE users SET available = available - ?, reserved = reserved + ? WHERE id = ?',
      service.hours,
      service.hours,
      buyerId,
    );
    await db.runAsync('UPDATE services SET spots = spots - 1 WHERE id = ?', service.id);
    const result = await db.runAsync(
      `INSERT INTO requests
        (buyer_id, tutor_id, service_id, hours, status, proposed_at)
      VALUES (?, ?, ?, ?, 'Pendiente', ?)`,
      buyerId,
      service.owner_id,
      service.id,
      service.hours,
      proposedAt || null,
    );
    if (message) {
      await db.runAsync(
        'INSERT INTO chat_messages (request_id, sender_id, body) VALUES (?, ?, ?)',
        result.lastInsertRowId,
        buyerId,
        message,
      );
    }
  });
}

export async function getRequests(db, userId) {
  await assertRegularUser(db, userId);
  const rows = await db.getAllAsync(
    `SELECT r.id, r.status, r.hours,
      strftime('%Y-%m-%dT%H:%M:%fZ', r.created_at) AS sessionDate,
      r.proposed_at AS proposedAt,
      s.title AS serviceTitle,
      CASE WHEN r.tutor_id = ? THEN buyer.name ELSE tutor.name END AS counterpart,
      CASE WHEN r.tutor_id = ? THEN 1 ELSE 0 END AS isReceiver,
      EXISTS (
        SELECT 1 FROM service_reviews
        WHERE service_reviews.request_id = r.id
          AND service_reviews.reviewer_id = ?
      ) AS hasReview
    FROM requests r
    JOIN services s ON s.id = r.service_id
    JOIN users buyer ON buyer.id = r.buyer_id
    JOIN users tutor ON tutor.id = r.tutor_id
    WHERE r.buyer_id = ? OR r.tutor_id = ?
    ORDER BY r.created_at DESC, r.id DESC`,
    userId,
    userId,
    userId,
    userId,
    userId,
  );
  return rows.map((row) => ({
    ...row,
    isReceiver: Boolean(row.isReceiver),
    hasReview: Boolean(row.hasReview),
  }));
}

export async function updateRequest(db, userId, requestId, nextStatus) {
  await assertRegularUser(db, userId);
  await db.withTransactionAsync(async () => {
    const request = await db.getFirstAsync(
      'SELECT id, buyer_id, tutor_id, service_id, hours, status FROM requests WHERE id = ?',
      requestId,
    );
    if (!request) throw new Error('No se encontró el intercambio.');
    if (request.buyer_id !== userId && request.tutor_id !== userId) {
      throw new Error('No tienes permiso para modificar este intercambio.');
    }

    if (request.status === 'Pendiente') {
      if (request.tutor_id !== userId) {
        throw new Error('Solo quien ofrece el servicio puede responder la solicitud.');
      }
      if (nextStatus === 'En Proceso') {
        await db.runAsync("UPDATE requests SET status = 'En Proceso' WHERE id = ?", requestId);
        return;
      }
      if (nextStatus === 'Rechazada') {
        await db.runAsync("UPDATE requests SET status = 'Rechazada' WHERE id = ?", requestId);
        await db.runAsync(
          'UPDATE users SET available = available + ?, reserved = reserved - ? WHERE id = ?',
          request.hours,
          request.hours,
          request.buyer_id,
        );
        await db.runAsync(
          'UPDATE services SET spots = spots + 1 WHERE id = ?',
          request.service_id,
        );
        return;
      }
      throw new Error('Primero acepta la solicitud antes de completarla.');
    }

    if (request.status === 'En Proceso' && nextStatus === 'Completada') {
      if (request.tutor_id !== userId) {
        throw new Error('Solo quien imparte el servicio puede confirmarlo como completado.');
      }
      await db.runAsync("UPDATE requests SET status = 'Completada' WHERE id = ?", requestId);
      await db.runAsync(
        'UPDATE users SET reserved = reserved - ? WHERE id = ?',
        request.hours,
        request.buyer_id,
      );
      await db.runAsync(
        'UPDATE users SET available = available + ?, total_earned = total_earned + ? WHERE id = ?',
        request.hours,
        request.hours,
        request.tutor_id,
      );
      return;
    }

    throw new Error('El intercambio ya no está en un estado modificable.');
  });
}

export async function getChatForRequest(db, userId, requestId) {
  if (!Number.isInteger(requestId) || requestId < 1) {
    throw new Error('Selecciona un intercambio válido.');
  }
  await assertRegularUser(db, userId);
  const request = await db.getFirstAsync(
    `SELECT r.id, r.status, s.title AS serviceTitle,
      CASE WHEN r.buyer_id = ? THEN tutor.name ELSE buyer.name END AS counterpart
    FROM requests r
    JOIN services s ON s.id = r.service_id
    JOIN users buyer ON buyer.id = r.buyer_id
    JOIN users tutor ON tutor.id = r.tutor_id
    WHERE r.id = ? AND (r.buyer_id = ? OR r.tutor_id = ?)`,
    userId,
    requestId,
    userId,
    userId,
  );
  if (!request) throw new Error('No tienes acceso a este intercambio.');
  if (request.status === 'Rechazada') {
    throw new Error('No se puede abrir el chat de un intercambio rechazado.');
  }
  const messages = await db.getAllAsync(
    `SELECT chat_messages.id, chat_messages.sender_id AS senderId,
      users.name AS senderName, chat_messages.body,
      chat_messages.created_at AS createdAt
    FROM chat_messages
    JOIN users ON users.id = chat_messages.sender_id
    WHERE chat_messages.request_id = ?
    ORDER BY chat_messages.created_at, chat_messages.id`,
    requestId,
  );
  return { request, messages };
}

export async function sendChatMessage(db, userId, requestId, body) {
  if (!Number.isInteger(requestId) || requestId < 1) {
    throw new Error('Selecciona un intercambio válido.');
  }
  const message = typeof body === 'string' ? body.trim() : '';
  if (!message) throw new Error('Escribe un mensaje antes de enviarlo.');
  if (message.length > 1000) throw new Error('El mensaje no puede superar 1000 caracteres.');
  await assertRegularUser(db, userId);
  const request = await db.getFirstAsync(
    `SELECT id, status FROM requests
    WHERE id = ? AND (buyer_id = ? OR tutor_id = ?)`,
    requestId,
    userId,
    userId,
  );
  if (!request) throw new Error('No tienes acceso a este intercambio.');
  if (request.status === 'Rechazada') {
    throw new Error('No se puede enviar mensajes en un intercambio rechazado.');
  }
  await db.runAsync(
    'INSERT INTO chat_messages (request_id, sender_id, body) VALUES (?, ?, ?)',
    requestId,
    userId,
    message,
  );
}

export async function getRequestReview(db, userId, requestId) {
  if (!Number.isInteger(requestId) || requestId < 1) {
    throw new Error('Selecciona un intercambio válido.');
  }
  await assertRegularUser(db, userId);
  const review = await db.getFirstAsync(
    `SELECT r.id AS requestId, s.title AS serviceTitle, tutor.name AS tutorName,
      service_reviews.rating, service_reviews.body
    FROM requests r
    JOIN services s ON s.id = r.service_id
    JOIN users tutor ON tutor.id = r.tutor_id
    LEFT JOIN service_reviews
      ON service_reviews.request_id = r.id AND service_reviews.reviewer_id = r.buyer_id
    WHERE r.id = ? AND r.buyer_id = ? AND r.status = 'Completada'`,
    requestId,
    userId,
  );
  if (!review) {
    throw new Error('Solo puedes calificar un intercambio completado que solicitaste.');
  }
  return review;
}

export async function saveRequestReview(db, userId, requestId, rating, body) {
  if (!Number.isInteger(requestId) || requestId < 1) {
    throw new Error('Selecciona un intercambio válido.');
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error('La calificación debe ser de 1 a 5 estrellas.');
  }
  const review = typeof body === 'string' ? body.trim() : '';
  if (!review) throw new Error('Escribe un comentario sobre el servicio.');
  if (review.length > 1000) throw new Error('La reseña no puede superar 1000 caracteres.');
  await assertRegularUser(db, userId);
  const request = await db.getFirstAsync(
    `SELECT id, tutor_id FROM requests
    WHERE id = ? AND buyer_id = ? AND status = 'Completada'`,
    requestId,
    userId,
  );
  if (!request) {
    throw new Error('Solo puedes calificar un intercambio completado que solicitaste.');
  }
  await db.runAsync(
    `INSERT INTO service_reviews
      (request_id, reviewer_id, tutor_id, rating, body)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(request_id) DO UPDATE SET
      rating = excluded.rating,
      body = excluded.body,
      updated_at = CURRENT_TIMESTAMP`,
    requestId,
    userId,
    request.tutor_id,
    rating,
    review,
  );
}
