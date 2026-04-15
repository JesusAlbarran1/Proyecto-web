const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const os = require('os'); // <-- Importamos esto para buscar la IP

const app = express();
const PORT = 8000;
const HOST = '0.0.0.0'; 

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// --- Base de Datos ---
const db = new sqlite3.Database('./database.db', (err) => {
    if (err) console.error(err.message);
    else {
        console.log("Conectado a SQLite.");
        db.run(`CREATE TABLE IF NOT EXISTS inventory (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            puesto TEXT, equipo TEXT, bien TEXT, modelo TEXT, serial TEXT,
            marca TEXT, ip TEXT, mac TEXT, disco TEXT, ram TEXT, responsable TEXT
        )`);
    }
});

// --- Rutas API ---
app.get('/api/inventory', (req, res) => {
    db.all("SELECT * FROM inventory ORDER BY id DESC", [], (err, rows) => {
        if (err) return res.status(500).json({ "error": err.message });
        res.json(rows);
    });
});

app.post('/api/inventory', (req, res) => {
    const data = req.body;
    const sql = `INSERT INTO inventory (puesto, equipo, bien, modelo, serial, marca, ip, mac, disco, ram, responsable) VALUES (?,?,?,?,?,?,?,?,?,?,?)`;
    const params = [data.puesto, data.equipo, data.bien, data.modelo, data.serial, data.marca, data.ip, data.mac, data.disco, data.ram, data.responsable];
    db.run(sql, params, function(err) {
        if (err) return res.status(400).json({ "error": err.message });
        res.status(201).json({ "id": this.lastID });
    });
});

app.delete('/api/inventory/:id', (req, res) => {
    db.run(`DELETE FROM inventory WHERE id = ?`, req.params.id, function(err) {
        if (err) return res.status(400).json({ "error": err.message });
        res.json({ "message": "eliminado", "changes": this.changes });
    });
});

// --- Función para obtener la IP real ---
function getLocalIp() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return 'localhost';
}

// --- Iniciar Servidor ---
app.listen(PORT, HOST, () => {
    const myIp = getLocalIp();
    console.log(`\n✅ ¡Servidor LISTO!`);
    console.log(`   ----------------------------------------`);
    console.log(`   💻 En esta PC:    http://localhost:${PORT}`);
    console.log(`   fq En otras PCs:  http://${myIp}:${PORT}`); // <-- Ahora sí te dará el link correcto
    console.log(`   ----------------------------------------\n`);
});