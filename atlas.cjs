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
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    // Responder preflight OPTIONS
    if (req.method === 'OPTIONS') {        
        res.writeHead(204,{
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization'
          });
         res.end()
        return        
    }


    //Object.entries(headers).forEach(([key, value]) => res.setHeader(key, value));

    res.setHeader('Content-Type', 'application/json');

    // Ruta /api/consultar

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
                                .execute("sp_getProgramaMezclado");                        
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
                const { fecha_ini, fecha_fin } = JSON.parse(body);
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
                const { fecha_ini, fecha_fin } = JSON.parse(body);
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
    //==============================PRODUCCION==============================

    //==============================VENTAS==================================
    //Ventas Semanales
      if (req.url === '/api/getVentasSemanales' && req.method === 'POST') {
         let body = '';
         req.on('data', chunk => body += chunk);

         req.on('end', async () => {
             try {
                 const { fecha_ini, fecha_fin } = JSON.parse(body);               
                let pool = await poolCompanyPromise;                
                const result2 = await pool.request()                                                                
                                .execute("sp_getVentasxSemana");                        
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
                                .input("cve_cli", sql.VarChar(10),cve_cli)                                
                                .execute("sp_detallePedidosxCliente");                        
                                //.execute("sp_saldodePedidos");                        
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
                                .input("cve_cli", sql.VarChar(10),cve_cli)                                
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
                                .input("cve_cli", sql.VarChar(10),cve_cli)                                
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
                 const { fecha_ini, fecha_fin } = JSON.parse(body);               
                let pool = await poolCompanyPromise;                
                const result2 = await pool.request()                                                                
                                .execute("sp_clientescPedido");                        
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
                                .input("cve_cli", sql.VarChar(10),cve_cli)                                                             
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
    //==============================VENTAS=============================

    //==============================ALMACEN=============================
    //Existencia de Suela
    if (req.url === '/api/get_almacenPTSuela' && req.method === 'POST') {
         let body = '';
         req.on('data', chunk => body += chunk);
 
         req.on('end', async () => {
             try {
                 const { fecha_ini, fecha_fin } = JSON.parse(body);               
                let pool = await poolCompanyPromise;                
                const result2 = await pool.request()                                                                
                                .execute("sp_almacenPTSuela");                        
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



    //==============================ALMACEN=============================


    //==============================LOGIN==============================
    if (req.url === '/api/login' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);     
        req.on('end', async () => {
        try {
                const { email, password } = JSON.parse(body);

                if (!email || !password) {
                    res.writeHead(400);
                    res.end(JSON.stringify({ message: 'Email y contraseña requeridos' }));
                    return;
                }

                // 👈 Conexión a la OTRA base de datos                
                let pool = await poolUsuariosPromise;            

                const result = await pool.request()
                    .input('email', sql.VarChar, email)
                    .query('SELECT PasswordHash FROM UsPortal WHERE Email = @email AND Activo = 1');

                if (result.recordset.length === 0) {
                    res.writeHead(401);
                    res.end(JSON.stringify({ message: 'Usuario no encontrado' }));
                    return;
                }

                const hash = result.recordset[0].PasswordHash;
                const validPassword = bcrypt.compareSync(password, hash);

                if (!validPassword) {
                    res.writeHead(401);
                    res.end(JSON.stringify({ message: 'Contraseña incorrecta' }));
                    console.log('Contraseña Incorrecta');
                    return;
                }
                console.log('Contraseña Correcta');

                // ✅ CREAR JWT
                const user = result.recordset[0]; //Extraemos el resultado a la variable user

                const token = jwt.sign(
                    {
                        id: user.IdUsuario,
                        email: user.Email
                    },
                    JWT_SECRET,{expiresIn: '8h'} // duración del token                    
                );

                res.writeHead(200);
                //res.end(JSON.stringify({ success: true }));
                res.end(JSON.stringify({
                    success: true,
                    token
                }));

            } catch (err) {
                console.error('Error login:', err);                
                res.writeHead(500);
                res.end(JSON.stringify({ error: 'Error del servidor' }));
            }
        });
    return; 
    }

    res.writeHead(404);
    res.end(JSON.stringify({ error: 'Ruta no encontrada' }));
    
});

// Ejecutar servidor
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor Expandidos en Línea:${PORT}`);
});

