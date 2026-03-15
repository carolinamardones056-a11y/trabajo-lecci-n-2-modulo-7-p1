

const express = require('express');
const { Pool } = require('pg');


const app = express();
const port = 3000;


app.use(express.json());


app.use(express.static('public'));



const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'db_nodejs', 
    password: '112233', 
    port: 5432,
});


const inicializarTabla = async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS clientes (
              rut    VARCHAR(20) PRIMARY KEY,
              nombre VARCHAR(100) NOT NULL,
              edad   INT NOT NULL
            );
        `);
        console.log("✅ Tabla 'clientes' verificada o creada con éxito.");
    } catch (error) {
        console.error("❌ Error al crear la tabla en PostgreSQL. Verifica tus credenciales.", error);
    }
};


inicializarTabla();







app.get('/clientes', async (req, res) => {
    try {
        const result = await pool.query('SELECT rut, nombre, edad FROM clientes ORDER BY nombre ASC');
        
        res.status(200).json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Hubo un error al obtener los clientes de la base de datos.' });
    }
});


app.post('/clientes', async (req, res) => {
    
    const { rut, nombre, edad } = req.body;
    
    
    if (!rut || !nombre || edad === undefined) {
        return res.status(400).json({ error: 'Faltan datos requeridos (rut, nombre, edad).' });
    }

    
    if (isNaN(edad)) {
        return res.status(400).json({ error: 'La edad debe ser un número válido.' });
    }

    try {
        
        const consulta = 'INSERT INTO clientes (rut, nombre, edad) VALUES ($1, $2, $3) RETURNING *';
        const valores = [rut, nombre, Number(edad)];
        
        const result = await pool.query(consulta, valores);
        
        res.status(201).json(result.rows[0]);

    } catch (error) {
        
        if (error.code === '23505') {
            return res.status(409).json({ error: 'Conflicto: El RUT ya existe en nuestros registros.' });
        }
        res.status(500).json({ error: 'Error interno al intentar crear el cliente.' });
    }
});


app.put('/clientes/:rut', async (req, res) => {
    
    const { rut } = req.params;
    
    const { nombre } = req.body;

    if (!nombre) {
         return res.status(400).json({ error: 'Debes proporcionar un nuevo nombre para actualizar.' });
    }

    try {
        
        const consulta = 'UPDATE clientes SET nombre = $1 WHERE rut = $2 RETURNING *';
        const valores = [nombre, rut];
        
        const result = await pool.query(consulta, valores);

        
        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Cliente no encontrado (El RUT no existe).' });
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Error interno al intentar modificar el cliente.' });
    }
});


app.delete('/clientes/:rut', async (req, res) => {
    const { rut } = req.params;

    try {
        
        const consulta = 'DELETE FROM clientes WHERE rut = $1 RETURNING *';
        const valores = [rut];
        
        const result = await pool.query(consulta, valores);

        
        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Cliente no encontrado (El RUT no existe).' });
        }

        
        res.status(200).json({ mensaje: 'Cliente eliminado exitosamente.' });
    } catch (error) {
         res.status(500).json({ error: 'Error interno al intentar eliminar el cliente.' });
    }
});



app.listen(port, () => {
    console.log(`🚀 Servidor ejecutándose en: http://localhost:${port}`);
    console.log(`Abre tu navegador y entra a: http://localhost:${port} para ver la interfaz.`);
});
