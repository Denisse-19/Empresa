//require('dotenv').config();
const sql = require('mssql');
const jwt = require('jsonwebtoken');
const http = require('http');
const url = require('url');
const PORT = 3000;
const dbConfig = require('./dbConfig.cjs');
const dbConfigUW = require('./dbConfigUW.cjs');
const bcrypt = require('bcryptjs');
const { poolUsuariosPromise, poolCompanyPromise } = require('./dbPools.cjs');
const JWT_SECRET = 'portal_dashboard_company26';

// Servidor HTTP nativo
const server = http.createServer(async (req, res) => {
    // Habilitar CORS para que Vue pueda llamar
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    // Responder preflight OPTIONS
    if (req.method === 'OPTIONS') {
        res.writeHead(204, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization'
        });
        res.end();
        return;
    }

    res.setHeader('Content-Type', 'application/json');

    //==============================PRODUCCION==================================
    //Programa de Mezclado
    if (req.url === '/api/get_programaM' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const { fecha_ini, fecha_fin } = JSON.parse(body);
                const pool = await poolCompanyPromise;
                const result = await pool.request()
                    .input("fecha_ini", sql.Date, fecha_ini)
                    .input("fecha_fin", sql.Date, fecha_fin)
                    .execute("sp_get_ProgramaMezcladoD");
                res.writeHead(200);
                res.end(JSON.stringify(result.recordset));
            } catch (err) {
                console.error("Error SQL:", err);
                res.writeHead(500);
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    //Programa de Vulcanizado
    if (req.url === '/api/get_programaV' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const { fecha_ini, fecha_fin } = JSON.parse(body);
                const pool = await poolCompanyPromise;
                const result = await pool.request()
                    .input("fecha_ini", sql.Date, fecha_ini)
                    .input("fecha_fin", sql.Date, fecha_fin)
                    .execute("sp_getProgramaVulcanizado");
                res.writeHead(200);
                res.end(JSON.stringify(result.recordset));
            } catch (err) {
                console.error("Error SQL:", err);
                res.writeHead(500);
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    //Lineas Programadas Vulcanizado
    if (req.url === '/api/getLineasProgramadas' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const { fecha_fin } = JSON.parse(body);
                let pool = await poolCompanyPromise;
                const result2 = await pool.request()
                    .input("fecha_fin", sql.Date, fecha_fin)
                    .execute("sp_getLineasProgramadas");
                res.writeHead(200);
                res.end(JSON.stringify(result2.recordset));
            } catch (err) {
                console.error("Error SQL:", err);
                res.writeHead(500);
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    //Lineas Programadas Mezclado
    if (req.url === '/api/getLineasProgramadasM' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const { fecha_fin } = JSON.parse(body);
                let pool = await poolCompanyPromise;
                const result2 = await pool.request()
                    .input("fecha_fin", sql.Date, fecha_fin)
                    .execute("sp_getLineasProgramadasM");
                res.writeHead(200);
                res.end(JSON.stringify(result2.recordset));
            } catch (err) {
                console.error("Error SQL:", err);
                res.writeHead(500);
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    //Lineas con moldes en uso
    if (req.url === '/api/getLineasenUSO' && req.method === 'POST') {
        let pool = await poolCompanyPromise;
        try {
            const result2 = await pool.request().execute("sp_lineasMoldesenuso");
            res.writeHead(200);
            res.end(JSON.stringify(result2.recordset));
        } catch (err) {
            res.writeHead(500);
            res.end(JSON.stringify({ error: err.message }));
        }
        return;
    }

    //Moldes en uso Filtrado por linea
    if (req.url === '/api/getMoldesenUSO' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const { linea } = JSON.parse(body);
                let pool = await poolCompanyPromise;
                const result2 = await pool.request()
                    .input("linea", sql.VarChar(10), linea)
                    .execute("sp_moldesenuso");
                res.writeHead(200);
                res.end(JSON.stringify(result2.recordset));
            } catch (err) {
                res.writeHead(500);
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    //Moldes filtrados por día y turno
    if (req.url === '/api/getMoldesDiaTurno' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const { fecha_ini, fecha_fin, dia, turno } = JSON.parse(body);
                let pool = await poolCompanyPromise;
                const result2 = await pool.request()
                    .input("fecha_ini", sql.Date, fecha_ini)
                    .input("fecha_fin", sql.Date, fecha_fin)
                    .input("dia", sql.VarChar(1), dia)
                    .input("turno", sql.VarChar(1), turno)
                    .execute("sp_produccionSuelaDiaCap");
                res.writeHead(200);
                res.end(JSON.stringify(result2.recordset));
            } catch (err) {
                res.writeHead(500);
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    //==============================VENTAS==================================
    if (req.url === '/api/getVentasSemanales' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const { fecha_ini, fecha_fin } = JSON.parse(body);
                let pool = await poolCompanyPromise;
                const result2 = await pool.request()
                    .input('fecha_ini', fecha_ini)
                    .input('fecha_fin', fecha_fin)
                    .execute("sp_getVentasxSemanaF");
                res.writeHead(200);
                res.end(JSON.stringify(result2.recordset));
            } catch (err) {
                res.writeHead(500);
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    //Pedidos Todos
    if (req.url === '/api/get_pedidos' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const { fecha_ini, cve_cli } = JSON.parse(body);
                let pool = await poolCompanyPromise;
                const result2 = await pool.request()
                    .input("fecha_fin", sql.Date, fecha_ini)
                    .input("cve_cli", sql.VarChar(10), cve_cli)
                    .execute("sp_detallePedidosxCliente");
                res.writeHead(200);
                res.end(JSON.stringify(result2.recordset));
            } catch (err) {
                res.writeHead(500);
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    //Pedidos NAC
    if (req.url === '/api/get_pedidosNAC' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const { fecha_ini, cve_cli } = JSON.parse(body);
                let pool = await poolCompanyPromise;
                const result2 = await pool.request()
                    .input("fecha_fin", sql.Date, fecha_ini)
                    .input("cve_cli", sql.VarChar(10), cve_cli)
                    .execute("sp_saldodePedidosNAC");
                res.writeHead(200);
                res.end(JSON.stringify(result2.recordset));
            } catch (err) {
                console.error("Error SQL:", err);
                res.writeHead(500);
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    //Pedidos EXT
    if (req.url === '/api/get_pedidosEXT' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const { fecha_ini, cve_cli } = JSON.parse(body);
                let pool = await poolCompanyPromise;
                const result2 = await pool.request()
                    .input("fecha_fin", sql.Date, fecha_ini)
                    .input("cve_cli", sql.VarChar(10), cve_cli)
                    .execute("sp_saldodePedidosEXT");
                res.writeHead(200);
                res.end(JSON.stringify(result2.recordset));
            } catch (err) {
                console.error("Error SQL:", err);
                res.writeHead(500);
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    //Clientes con Pedido
    if (req.url === '/api/get_clientescPedido' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                let pool = await poolCompanyPromise;
                const result2 = await pool.request().execute("sp_clientescPedido");
                res.writeHead(200);
                res.end(JSON.stringify(result2.recordset));
            } catch (err) {
                console.error("Error SQL:", err);
                res.writeHead(500);
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    if (req.url === '/api/get_seguimientoPedidos' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const { cve_cli } = JSON.parse(body);
                let pool = await poolCompanyPromise;
                const result2 = await pool.request()
                    .input("cve_cli", sql.VarChar(10), cve_cli)
                    .execute("sp_seguimiento_pedidos");
                res.writeHead(200);
                res.end(JSON.stringify(result2.recordset));
            } catch (err) {
                console.error("Error SQL:", err);
                res.writeHead(500);
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    //Comparativo de Ventas 
    if (req.url === '/api/get_comparativaAnual' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const { anio } = JSON.parse(body);
                let pool = await poolCompanyPromise;
                const anioLimpio = String(anio).trim();
                const result = await pool.request()
                    .input("anio", sql.VarChar(4), anioLimpio)
                    .execute("sp_ventaAnualActual");
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(result.recordset));
            } catch (err) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    //==============================ALMACEN=============================
    //Existencia de Suela
    if (req.url === '/api/get_almacenPTSuela' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                let pool = await poolCompanyPromise;
                const result2 = await pool.request().execute("sp_almacenPTSuela");
                res.writeHead(200);
                res.end(JSON.stringify(result2.recordset));
            } catch (err) {
                console.error("Error SQL Almacen:", err);
                res.writeHead(500);
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }


    //==============================LOGIN==============================
//============================== REGISTRO DE USUARIOS ==============================
    if (req.url === '/api/register' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                // Tu frontend envía: nombre, email, password
                const { nombre, email, password } = JSON.parse(body);
                let pool = await poolUsuariosPromise;

                // 1. Validar si el usuario ya existe
                const checkUser = await pool.request()
                    .input('email', sql.VarChar, email)
                    .query('SELECT Id FROM UsPortal WHERE Email = @email');

                if (checkUser.recordset.length > 0) {
                    res.writeHead(400);
                    res.end(JSON.stringify({ message: 'El correo electrónico ya está registrado.' }));
                    return;
                }

                // 2. Encriptar la contraseña con bcrypt
                const salt = bcrypt.genSaltSync(10);
                const passwordHash = bcrypt.hashSync(password, salt);

                // 3. Insertar en la base de datos (Ajusta los campos Nombre/Activo según tu tabla UsPortal)
                await pool.request()
                    .input('email', sql.VarChar, email)
                    .input('passwordHash', sql.VarChar, passwordHash)
                    // .input('nombre', sql.VarChar, nombre) // Descomenta si guardas el nombre en UsPortal
                    .query('INSERT INTO UsPortal (Email, PasswordHash, Activo) VALUES (@email, @passwordHash, 1)');

                res.writeHead(201);
                res.end(JSON.stringify({ success: true, message: 'Usuario registrado con éxito' }));

            } catch (err) {
                console.error("Error en Registro Server:", err);
                res.writeHead(500);
                res.end(JSON.stringify({ message: 'Error interno del servidor al registrar usuario' }));
            }
        });
        return;
    }

    //============================== EVA: 1. CONSULTA DIRECTA DE FOLIOS DISPONIBLES ==============================
    if (req.url === '/api/get_folios_eva' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const { anio, mes } = JSON.parse(body);
                const pool = await poolCompanyPromise;

                const result = await pool.request()
                    .query("SELECT DISTINCT c1 FROM PDPROGEVA2 WHERE c1 LIKE ('P20" + anio + mes + "%') ");

                res.writeHead(200);
                console.log(anio + '' + mes);
                console.log(result.recordset);
                res.end(JSON.stringify(result.recordset));

            } catch (err) {
                console.error("Error SQL en folios EVA:", err);
                res.writeHead(500);
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    //============================== EVA: 2. TRAER INFORMACIÓN DETALLADA MEDIANTE EL SP ==============================
    if (req.url === '/api/get_detalle_eva' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const { folio } = JSON.parse(body);
                const pool = await poolCompanyPromise;

                const result = await pool.request()
                    .input("folioPrograma", sql.VarChar(12), folio)
                    .execute("sp_programa_eva");

                res.writeHead(200);
                res.end(JSON.stringify(result.recordset));
            } catch (err) {
                console.error("Error SQL en detalle EVA:", err);
                res.writeHead(500);
                res.end(JSON.stringify({ error: err.message, detalle: err.toString() }));
            }
        });
        return;
    }


    //============================== EVA: 3. NUEVO INVENTARIO GENERAL EVA ==============================
    if (req.url === '/api/get_inventario_eva' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                let pool = await poolCompanyPromise;
                const result = await pool.request().execute("sp_inventarioEVAPR");
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(result.recordset));
            } catch (err) {
                console.error("Error SQL Inventario EVA:", err);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }
    //============================== BALANCE DE PROVEEDORES  ==============================
     if (req.url === '/api/get_balance_proveedor' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                let pool = await poolCompanyPromise;
                const result = await pool.request().execute("sp_balanceProveedoresMBD");
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(result.recordset));
            } catch (err) {
                console.error("Error SQL Balance Proveedor:", err);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }
//============================== Eva Produccion por Hora PROEVA ==============================
    if (req.url === '/api/getproduccionPROEVA' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const { fecha_ini, fecha_fin, dia, turno } = JSON.parse(body);
                let pool = await poolCompanyPromise;
                const result2 = await pool.request()
                    .input("fecha_ini", sql.Date, fecha_ini)
                    .input("fecha_fin", sql.Date, fecha_fin)
                    .input("dia", sql.VarChar(1), dia)
                    .input("turno", sql.VarChar(1), turno)
                    .execute("sp_produccionxhPROEVA");
                res.writeHead(200);
                res.end(JSON.stringify(result2.recordset));
            } catch (err) {
                res.writeHead(500);
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }
//============================== Eva Produccion por Hora PTEVA ==============================
    if (req.url === '/api/getproduccionPTEVA' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const { fecha_ini, fecha_fin, dia, turno } = JSON.parse(body);
                let pool = await poolCompanyPromise;
                const result2 = await pool.request()
                    .input("fecha_ini", sql.Date, fecha_ini)
                    .input("fecha_fin", sql.Date, fecha_fin)
                    .input("dia", sql.VarChar(1), dia)
                    .input("turno", sql.VarChar(1), turno)
                    .execute("sp_produccionxhPTEVA");
                res.writeHead(200);
                res.end(JSON.stringify(result2.recordset));
            } catch (err) {
                res.writeHead(500);
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }









    // Respuesta por defecto 404
    res.writeHead(404);
    res.end(JSON.stringify({ error: 'Ruta no encontrada' }));

});



server.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor Expandidos en Línea:${PORT}`);
});