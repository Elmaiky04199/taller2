const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../front')));

// Base de datos
const db = new sqlite3.Database('./database/colegio.db', (err) => {
    if (err) {
        console.error('Error al conectar con la base de datos:', err);
    } else {
        console.log('Conectado a la base de datos SQLite');
        initDatabase();
    }
});

function initDatabase() {
    const schema = `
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

        INSERT OR IGNORE INTO areas (nombre) VALUES 
        ('Tecnología'),
        ('RH'),
        ('Académico'),
        ('Administrativo');
    `;
    
    db.exec(schema, (err) => {
        if (err) {
            console.error('Error al inicializar la base de datos:', err);
        } else {
            console.log('Base de datos inicializada correctamente');
        }
    });
}

// Rutas para Áreas
app.get('/api/areas', (req, res) => {
    db.all('SELECT * FROM areas', (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.get('/api/areas/:id', (req, res) => {
    const { id } = req.params;
    db.get('SELECT * FROM areas WHERE id = ?', [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (row) {
            res.json(row);
        } else {
            res.status(404).json({ error: 'Área no encontrada' });
        }
    });
});

app.post('/api/areas', (req, res) => {
    const { nombre } = req.body;
    db.run('INSERT INTO areas (nombre) VALUES (?)', [nombre], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ id: this.lastID, nombre });
    });
});

app.put('/api/areas/:id', (req, res) => {
    const { id } = req.params;
    const { nombre } = req.body;
    db.run('UPDATE areas SET nombre = ? WHERE id = ?', [nombre, id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Área actualizada', changes: this.changes });
    });
});

app.delete('/api/areas/:id', (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM areas WHERE id = ?', [id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Área eliminada', changes: this.changes });
    });
});

// Rutas para Oficinas
app.get('/api/oficinas', (req, res) => {
    const query = `
        SELECT o.*, a.nombre as area_nombre 
        FROM oficinas o 
        LEFT JOIN areas a ON o.area_id = a.id
    `;
    db.all(query, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.get('/api/oficinas/:codigo', (req, res) => {
    const { codigo } = req.params;
    const query = `
        SELECT o.*, a.nombre as area_nombre 
        FROM oficinas o 
        LEFT JOIN areas a ON o.area_id = a.id
        WHERE o.codigo = ?
    `;
    db.get(query, [codigo], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (row) {
            res.json(row);
        } else {
            res.status(404).json({ error: 'Oficina no encontrada' });
        }
    });
});

app.post('/api/oficinas', (req, res) => {
    const { codigo, area_id } = req.body;
    db.run('INSERT INTO oficinas (codigo, area_id) VALUES (?, ?)', [codigo, area_id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ codigo, area_id });
    });
});

app.put('/api/oficinas/:codigo', (req, res) => {
    const { codigo } = req.params;
    const { area_id } = req.body;
    db.run('UPDATE oficinas SET area_id = ? WHERE codigo = ?', [area_id, codigo], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Oficina actualizada', changes: this.changes });
    });
});

app.delete('/api/oficinas/:codigo', (req, res) => {
    const { codigo } = req.params;
    db.run('DELETE FROM oficinas WHERE codigo = ?', [codigo], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Oficina eliminada', changes: this.changes });
    });
});

// Rutas para Empleados
app.get('/api/empleados', (req, res) => {
    const query = `
        SELECT e.*, a.nombre as area_nombre, o.codigo as oficina_codigo
        FROM empleados e
        LEFT JOIN areas a ON e.area_id = a.id
        LEFT JOIN oficinas o ON e.oficina_codigo = o.codigo
    `;
    db.all(query, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.get('/api/empleados/:id', (req, res) => {
    const { id } = req.params;
    const query = `
        SELECT e.*, a.nombre as area_nombre, o.codigo as oficina_codigo
        FROM empleados e
        LEFT JOIN areas a ON e.area_id = a.id
        LEFT JOIN oficinas o ON e.oficina_codigo = o.codigo
        WHERE e.id = ?
    `;
    db.get(query, [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (row) {
            res.json(row);
        } else {
            res.status(404).json({ error: 'Empleado no encontrado' });
        }
    });
});

app.post('/api/empleados', (req, res) => {
    const { documento, nombre, tipo, tipo_profesor, area_id, oficina_codigo } = req.body;
    db.run('INSERT INTO empleados (documento, nombre, tipo, tipo_profesor, area_id, oficina_codigo) VALUES (?, ?, ?, ?, ?, ?)',
        [documento, nombre, tipo, tipo_profesor, area_id, oficina_codigo], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ id: this.lastID, documento, nombre, tipo, tipo_profesor, area_id, oficina_codigo });
    });
});

app.put('/api/empleados/:id', (req, res) => {
    const { id } = req.params;
    const { documento, nombre, tipo, tipo_profesor, area_id, oficina_codigo } = req.body;
    db.run('UPDATE empleados SET documento = ?, nombre = ?, tipo = ?, tipo_profesor = ?, area_id = ?, oficina_codigo = ? WHERE id = ?',
        [documento, nombre, tipo, tipo_profesor, area_id, oficina_codigo, id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Empleado actualizado', changes: this.changes });
    });
});

app.delete('/api/empleados/:id', (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM empleados WHERE id = ?', [id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Empleado eliminado', changes: this.changes });
    });
});

// Ruta para el reporte de áreas y empleados
app.get('/api/reporte/areas-empleados', (req, res) => {
    const query = `
        SELECT a.nombre as area, COUNT(e.id) as cantidad_empleados,
               GROUP_CONCAT(e.nombre, ', ') as empleados
        FROM areas a
        LEFT JOIN empleados e ON a.id = e.area_id
        GROUP BY a.id
    `;
    
    db.all(query, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Ruta para servir el archivo principal
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../front/index.html'));
});

// Manejar rutas no encontradas
app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});