const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();
const jwt = require('jsonwebtoken');
const app = express();
const bcrypt = require('bcryptjs');

app.use(cors());
app.use(express.json()); 

// Configuración de la Base de Datos
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// Prueba de conexión
pool.connect((err, client, release) => {
  if (err) {
    return console.error('Error adquiriendo cliente', err.stack);
  }
  console.log('Conexión exitosa a PostgreSQL');
});

// Ruta de prueba
app.get('/', (req, res) => {
  res.send('¡Hola! El servidor de la Cooperativa está funcionando ');
});

// Ruta para probar viendo cultivos
app.get('/cultivos', async (req, res) => {
    try {
        const resultado = await pool.query('SELECT * FROM cultivos');
        res.json(resultado.rows);
    } catch (error) {
        console.error(error);
        res.status(500).send('Error en el servidor');
    }
});






// RUTA DE LOGIN

app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const result = await pool.query('SELECT * FROM usuarios WHERE username = $1', [username]);
        
        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Usuario no encontrado' });
        }

        const user = result.rows[0];
        const validPassword = (user.password_hash === password) || (user.password_hash === password); // Ajusta si usas bcrypt

        if (!validPassword) {
            return res.status(401).json({ error: 'Contraseña incorrecta' });
        }

        // --- AQUÍ ESTABA EL PROBLEMA ---
        // Debemos incluir 'rol' en el token para que el sistema sepa quién eres
        const token = jwt.sign(
            { 
                username: user.username, 
                rol: user.rol  // <--- ¡ESTO ES LO IMPORTANTE!
            }, 
            process.env.JWT_SECRET, 
            { expiresIn: '1h' }
        );

        // Enviamos también el rol al frontend para que sepa qué mostrar
        res.json({ token, usuario: user.username, rol: user.rol });

    } catch (error) {
        console.error(error);
        res.status(500).send('Error en el servidor');
    }
});



function verificarToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; 

    if (!token) {
        return res.status(403).json({ message: 'No hay token, permiso denegado' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ message: 'Token inválido o expirado' });
        }
        req.user = user; 
        next(); 
    });
}



// REGISTRAR VENTA
app.post('/ventas', verificarToken, async (req, res) => {
    if (req.user.rol !== 'VENDEDOR' && req.user.rol !== 'ADMIN') {
        return res.status(403).json({ message: 'No tienes permisos para vender' });
    }

    const { id_cliente, items } = req.body; 

    const client = await pool.connect();

    try {
        await client.query('BEGIN'); 

        // Crear la cabecera de venta
        const ventaRes = await client.query(
            'INSERT INTO ventas (id_cliente, usuario_vendedor) VALUES ($1, $2) RETURNING id_venta',
            [id_cliente, req.user.username] 
        );
        const idVenta = ventaRes.rows[0].id_venta;

        // Aquí saltarán tus TRIGGERS de inventario
        for (const item of items) {
            await client.query(
                'INSERT INTO detalle_ventas (id_venta, id_cultivo, cantidad_kg, precio_unitario) VALUES ($1, $2, $3, $4)',
                [idVenta, item.id_cultivo, item.cantidad, item.precio]
            );
        }

        await client.query('COMMIT');
        res.json({ message: 'Venta registrada con éxito', id_venta: idVenta });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error(error);
        res.status(500).json({ error: error.message }); 
    } finally {
        client.release();
    }
});



// RUTA: VER INVENTARIO
app.get('/inventario', verificarToken, async (req, res) => {
    try {
        // Hacemos un JOIN para traer el nombre del cultivo y su stock
        const consulta = `
            SELECT i.id_inventario, c.nombre, c.variedad, i.stock_kg, i.fecha_actualizacion 
            FROM inventario i
            JOIN cultivos c ON i.id_cultivo = c.id_cultivo
            ORDER BY c.nombre ASC
        `;
        const resultado = await pool.query(consulta);
        res.json(resultado.rows);
    } catch (error) {
        console.error(error);
        res.status(500).send('Error al obtener inventario');
    }
});


// RUTA: OBTENER CLIENTES (Para la lista desplegable)
app.get('/clientes', verificarToken, async (req, res) => {
    try {
        const resultado = await pool.query('SELECT * FROM clientes ORDER BY nombre_razon_social ASC');
        res.json(resultado.rows);
    } catch (error) {
        console.error(error);
        res.status(500).send('Error al obtener clientes');
    }
});


// RUTA MEJORADA: CREAR CULTIVO + STOCK INICIAL
app.post('/cultivos', verificarToken, async (req, res) => {
    const { nombre, variedad, stock_inicial } = req.body;
    
    const client = await pool.connect(); // Usamos cliente para transacción

    try {
        await client.query('BEGIN'); // Iniciamos operación doble

        // 1. Insertamos el nombre en CULTIVOS y pedimos que nos devuelva el ID nuevo
        const resCultivo = await client.query(
            'INSERT INTO cultivos (nombre, variedad) VALUES ($1, $2) RETURNING id_cultivo',
            [nombre, variedad]
        );
        const nuevoId = resCultivo.rows[0].id_cultivo;

        // 2. Insertamos los kilos en INVENTARIO usando ese ID nuevo
        // Si no pusieron stock, ponemos 0
        const stock = stock_inicial ? parseFloat(stock_inicial) : 0;
        
        await client.query(
            'INSERT INTO inventario (id_cultivo, stock_kg, fecha_actualizacion) VALUES ($1, $2, NOW())',
            [nuevoId, stock]
        );

        await client.query('COMMIT'); // Guardamos todo
        res.json({ message: 'Producto y stock inicial creados con éxito' });

    } catch (error) {
        await client.query('ROLLBACK'); // Si algo falla, borramos todo (nada a medias)
        console.error(error);
        res.status(500).send('Error al crear cultivo');
    } finally {
        client.release();
    }
});


app.put('/inventario/:id', verificarToken, async (req, res) => {
    const { id } = req.params; // El ID del inventario
    const { nuevo_stock } = req.body; // Los nuevos kilos

    try {
        await pool.query(
            'UPDATE inventario SET stock_kg = $1, fecha_actualizacion = NOW() WHERE id_inventario = $2',
            [nuevo_stock, id]
        );
        res.json({ message: 'Stock actualizado' });
    } catch (error) {
        console.error(error);
        res.status(500).send('Error al actualizar');
    }
});

// ----------------------------------------------------
// RUTA: ELIMINAR DE INVENTARIO
// ----------------------------------------------------
app.delete('/inventario/:id', verificarToken, async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM inventario WHERE id_inventario = $1', [id]);
        res.json({ message: 'Producto eliminado del inventario' });
    } catch (error) {
        console.error(error);
        res.status(500).send('Error al eliminar');
    }
});


// RUTA: HISTORIAL DE VENTAS (Reporte)
app.get('/ventas-historial', verificarToken, async (req, res) => {
    try {
        const consulta = `
            SELECT v.id_venta, v.fecha_venta, c.nombre_razon_social as cliente, 
                   cu.nombre as producto, dv.cantidad_kg, dv.precio_unitario, dv.subtotal
            FROM ventas v
            JOIN clientes c ON v.id_cliente = c.id_cliente
            JOIN detalle_ventas dv ON v.id_venta = dv.id_venta
            JOIN cultivos cu ON dv.id_cultivo = cu.id_cultivo
            ORDER BY v.fecha_venta DESC
        `;
        const resultado = await pool.query(consulta);
        res.json(resultado.rows);
    } catch (error) {
        console.error(error);
        res.status(500).send('Error en historial');
    }
});


app.post('/clientes', verificarToken, async (req, res) => {
    const { nombre_razon_social, tipo_cliente, telefono } = req.body;
    
    try {
        await pool.query(
            'INSERT INTO clientes (nombre_razon_social, tipo_cliente, telefono) VALUES ($1, $2, $3)',
            [nombre_razon_social, tipo_cliente, telefono]
        );
        res.json({ message: 'Cliente registrado con éxito' });
    } catch (error) {
        console.error(error);
        res.status(500).send('Error al registrar cliente');
    }
});
// RUTA: VER AUDITORÍA (Usando tu tabla auditoria_log)
app.get('/auditoria', verificarToken, async (req, res) => {
    try {
        // Traemos el log ordenado por fecha
        const resultado = await pool.query('SELECT * FROM auditoria_log ORDER BY fecha_hora DESC');
        res.json(resultado.rows);
    } catch (error) {
        console.error(error);
        res.status(500).send('Error al obtener auditoría');
    }
});


// RUTA: REGISTRAR NUEVO USUARIO
app.post('/register', verificarToken, async (req, res) => {
    const { username, password, rol } = req.body;
    
    // --- CORRECCIÓN DE SEGURIDAD ---
    // 1. Obtenemos el rol del token
    // 2. Lo convertimos a MAYÚSCULAS (.toUpperCase()) para que no importe si dice 'admin' o 'ADMIN'
    const rolUsuario = req.user.rol ? req.user.rol.toUpperCase() : '';

    console.log("Rol detectado:", rolUsuario); // Esto aparecerá en la terminal negra para que depures

    if (rolUsuario !== 'ADMIN') {
        return res.status(403).json({ message: 'Acceso denegado: Solo el ADMIN puede crear usuarios' });
    }

    try {
        // Por compatibilidad con tu sistema actual, guardamos la contraseña directa.
        // (Más adelante implementaremos bcrypt correctamente en el Login)
        await pool.query(
            'INSERT INTO usuarios (username, password_hash, rol) VALUES ($1, $2, $3)',
            [username, password, rol] 
        );
        res.json({ message: 'Usuario creado con éxito' });

    } catch (error) {
        console.error(error);
        res.status(500).send('Error al crear usuario. Puede que el nombre ya exista.');
    }
});


app.put('/inventario/:id', verificarToken, async (req, res) => {
    const { id } = req.params;
    const { nuevo_stock } = req.body;
    const usuario_que_edita = req.user.username; // <--- OBTENEMOS EL NOMBRE (ej: 'juan')

    try {
        // Al actualizar, también guardamos quién lo hizo en 'ultimo_usuario'
        await pool.query(
            'UPDATE inventario SET stock_kg = $1, fecha_actualizacion = NOW(), ultimo_usuario = $2 WHERE id_inventario = $3',
            [nuevo_stock, usuario_que_edita, id]
        );
        
        // (Nota: Ya no necesitas hacer el INSERT manual en auditoria_log aquí, 
        // porque el TRIGGER lo hará automáticamente leyendo 'ultimo_usuario')

        res.json({ message: 'Stock actualizado' });
    } catch (error) {
        console.error(error);
        res.status(500).send('Error al actualizar');
    }
});
// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});