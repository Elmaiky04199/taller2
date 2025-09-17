CREATE TABLE IF NOT EXISTS areas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS oficinas (
    codigo TEXT PRIMARY KEY,
    area_id INTEGER,
    FOREIGN KEY (area_id) REFERENCES areas (id)
);

CREATE TABLE IF NOT EXISTS empleados (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    documento TEXT NOT NULL UNIQUE,
    nombre TEXT NOT NULL,
    tipo TEXT NOT NULL CHECK (tipo IN ('profesor', 'administrativo')),
    tipo_profesor TEXT CHECK (tipo_profesor IN ('Planta', 'Contratista')),
    area_id INTEGER,
    oficina_codigo TEXT,
    FOREIGN KEY (area_id) REFERENCES areas (id),
    FOREIGN KEY (oficina_codigo) REFERENCES oficinas (codigo)
);