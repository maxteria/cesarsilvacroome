CREATE TABLE mensajes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  creado_en TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('queja', 'propuesta', 'cuidar')),
  tema TEXT,
  texto TEXT NOT NULL,
  nombre TEXT,
  telefono TEXT,
  estado TEXT NOT NULL DEFAULT 'nuevo' CHECK (estado IN ('nuevo', 'leido', 'respondido', 'archivado')),
  respuesta_privada TEXT
);
CREATE INDEX mensajes_estado ON mensajes (estado, id DESC);

-- Lo que se ve en la web. El planteo es un resumen escrito por el equipo, nunca el mensaje original.
CREATE TABLE respuestas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mensaje_id INTEGER REFERENCES mensajes (id) ON DELETE SET NULL,
  creado_en TEXT NOT NULL,
  tema TEXT,
  planteo TEXT NOT NULL,
  respuesta TEXT NOT NULL,
  sumada INTEGER NOT NULL DEFAULT 0,
  publicada INTEGER NOT NULL DEFAULT 1
);
