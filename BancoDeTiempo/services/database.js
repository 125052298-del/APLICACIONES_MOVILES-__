import * as Crypto from 'expo-crypto';
import { ADMIN_ROLE, USER_ROLE } from '../utils/roles';

const DATABASE_VERSION = 5;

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

    CREATE INDEX IF NOT EXISTS services_category_active ON services(category_id, active, spots);
    CREATE INDEX IF NOT EXISTS requests_buyer_created ON requests(buyer_id, created_at);
    CREATE INDEX IF NOT EXISTS requests_tutor_created ON requests(tutor_id, created_at);
    CREATE INDEX IF NOT EXISTS courses_category_active ON courses(category_id, active);
    CREATE INDEX IF NOT EXISTS favorites_user_created ON course_favorites(user_id, created_at);
    CREATE UNIQUE INDEX IF NOT EXISTS one_local_admin
      ON users(role) WHERE role = 'ADMIN';
    `);

    const courseColumns = await db.getAllAsync('PRAGMA table_info(courses)');
    if (!courseColumns.some((column) => column.name === 'image_url')) {
      await db.execAsync('ALTER TABLE courses ADD COLUMN image_url TEXT');
    }
    if (!courseColumns.some((column) => column.name === 'created_by')) {
      await db.execAsync(
        'ALTER TABLE courses ADD COLUMN created_by INTEGER REFERENCES users(id) ON DELETE SET NULL',
      );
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
  const salt = Crypto.randomUUID();
  const passwordHash = await hashPassword(password, salt);

  try {
    let userId;
    await db.withTransactionAsync(async () => {
      const result = await db.runAsync(
        'INSERT INTO users (name, email, password_salt, password_hash) VALUES (?, ?, ?, ?)',
        name.trim(),
        email.trim().toLowerCase(),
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
      const result = await db.runAsync(
        `INSERT INTO users (name, email, password_salt, password_hash, role)
        VALUES (?, ?, ?, ?, 'ADMIN')`,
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
    if (error.message?.includes('UNIQUE constraint failed: users.role')) {
      throw new Error('El administrador inicial ya fue creado.');
    }
    throw error;
  }
}

export async function loginUser(db, { email, password, expectedRole }) {
  if (expectedRole !== ADMIN_ROLE && expectedRole !== USER_ROLE) {
    throw new Error('Selecciona el tipo de cuenta para iniciar sesión.');
  }
  const row = await db.getFirstAsync(
    'SELECT * FROM users WHERE email = ? COLLATE NOCASE',
    email.trim(),
  );
  if (!row || (await hashPassword(password, row.password_salt)) !== row.password_hash) {
    throw new Error('Correo o contraseña incorrectos.');
  }
  if (expectedRole && row.role !== expectedRole) {
    throw new Error(
      expectedRole === ADMIN_ROLE
        ? 'Estas credenciales no pertenecen a una cuenta administradora.'
        : 'Estas credenciales no pertenecen a una cuenta de usuario.',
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
    'SELECT users.* FROM local_session JOIN users ON users.id = local_session.user_id WHERE local_session.id = 1',
  );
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
    WHERE local_session.id = 1 AND users.id = ?`,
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
      EXISTS (
        SELECT 1 FROM course_favorites
        WHERE course_favorites.course_id = courses.id
          AND course_favorites.user_id = ?
      ) AS isFavorite
    FROM courses
    JOIN categories ON categories.id = courses.category_id
    WHERE courses.id = ? AND courses.active = 1`,
    userId,
    courseId,
  );
  return row ? { ...row, isFavorite: Boolean(row.isFavorite) } : null;
}

export async function getFavoriteCourses(db, userId) {
  await assertCurrentUser(db, userId);
  return db.getAllAsync(
    `SELECT courses.id, courses.title, courses.description, courses.instructor,
      courses.image_url AS imageUrl, courses.duration_hours AS durationHours,
      courses.level, courses.modality,
      categories.id AS categoryId, categories.name AS category, 1 AS isFavorite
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

export async function addCourse(db, adminId, course) {
  const title = course.title.trim();
  const description = course.description.trim();
  const instructor = course.instructor.trim();
  const imageUrl = course.imageUrl?.trim() || null;
  if (!title || !description || !instructor) {
    throw new Error('Completa el título, la descripción y el instructor.');
  }
  if (title.length > 100) throw new Error('El título no puede superar 100 caracteres.');
  if (!Number.isInteger(course.categoryId)) throw new Error('Selecciona una categoría.');
  if (!Number.isInteger(course.durationHours) || course.durationHours < 1 || course.durationHours > 100) {
    throw new Error('La duración debe estar entre 1 y 100 horas.');
  }
  if (!course.level?.trim()) throw new Error('Selecciona el nivel del curso.');
  if (
    imageUrl &&
    !/^https:\/\/\S+$/i.test(imageUrl) &&
    !/^(file|content):\/\/\S+$/i.test(imageUrl) &&
    !/^blob:\S+$/i.test(imageUrl)
  ) {
    throw new Error('La imagen debe ser una dirección HTTPS válida o una foto seleccionada del dispositivo.');
  }
  if (!['En Línea', 'Presencial'].includes(course.modality)) {
    throw new Error('Selecciona una modalidad válida.');
  }
  await assertAdministrator(db, adminId);
  const category = await db.getFirstAsync(
    'SELECT id FROM categories WHERE id = ?',
    course.categoryId,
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
      course.categoryId,
      title,
      description,
      instructor,
      imageUrl,
      course.durationHours,
      course.level.trim(),
      course.modality,
      adminId,
    );
  });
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

  await db.runAsync(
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
}

export async function createRequest(db, buyerId, serviceId) {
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
    await db.runAsync(
      "INSERT INTO requests (buyer_id, tutor_id, service_id, hours, status) VALUES (?, ?, ?, ?, 'Pendiente')",
      buyerId,
      service.owner_id,
      service.id,
      service.hours,
    );
  });
}

export async function getRequests(db, userId) {
  await assertRegularUser(db, userId);
  const rows = await db.getAllAsync(
    `SELECT r.id, r.status, r.hours,
      strftime('%Y-%m-%dT%H:%M:%fZ', r.created_at) AS sessionDate,
      s.title AS serviceTitle,
      CASE WHEN r.tutor_id = ? THEN buyer.name ELSE tutor.name END AS counterpart,
      CASE WHEN r.tutor_id = ? THEN 1 ELSE 0 END AS isReceiver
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
  return rows.map((row) => ({ ...row, isReceiver: Boolean(row.isReceiver) }));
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
