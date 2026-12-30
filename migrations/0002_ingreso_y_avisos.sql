-- Quién entra al panel. Se carga desde la consola de D1: los emails no van en el repositorio.
CREATE TABLE accesos (
  email TEXT PRIMARY KEY CHECK (email = lower(email)),
  avisos INTEGER NOT NULL DEFAULT 1
);

-- El código solo sirve en el navegador que lo pidió: se guarda el hash de ambos datos juntos.
CREATE TABLE codigos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL REFERENCES accesos (email) ON DELETE CASCADE,
  navegador TEXT NOT NULL,
  codigo TEXT NOT NULL,
  creado_en INTEGER NOT NULL,
  intentos INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX codigos_email ON codigos (email, creado_en);

CREATE TABLE sesiones (
  token TEXT PRIMARY KEY,
  email TEXT NOT NULL REFERENCES accesos (email) ON DELETE CASCADE,
  vence_en INTEGER NOT NULL
);

ALTER TABLE mensajes ADD COLUMN avisado INTEGER NOT NULL DEFAULT 0;
