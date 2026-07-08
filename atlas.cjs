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
                const { fecha_ini, fecha_fin, dia, turno} = JSON.parse(body);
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
    //==============================VENTAS=============================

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
    //==============================ALMACEN=============================


    //==============================LOGIN==============================
    if (req.url === '/api/login' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);     
        req.on('end', async () => {
        try {
                const { email, password } = JSON.parse(body);
                let pool = await poolUsuariosPromise;            
                const result = await pool.request()
                    .input('email', sql.VarChar, email)
                    .query('SELECT PasswordHash, IdUsuario, Email FROM UsPortal WHERE Email = @email AND Activo = 1');

                if (result.recordset.length === 0) {
                    res.writeHead(401); res.end(JSON.stringify({ message: 'Usuario no encontrado' })); return;
                }

                const hash = result.recordset[0].PasswordHash;
                const validPassword = bcrypt.compareSync(password, hash);

                if (!validPassword) {
                    res.writeHead(401); res.end(JSON.stringify({ message: 'Contraseña incorrecta' })); return;
                }

                const user = result.recordset[0];
                const token = jwt.sign({ id: user.IdUsuario, email: user.Email }, JWT_SECRET, { expiresIn: '8h' });

                res.writeHead(200);
                res.end(JSON.stringify({ success: true, token }));
            } catch (err) {
                res.writeHead(500); res.end(JSON.stringify({ error: 'Error del servidor' }));
            }
        });
        return; 
    }

//============================== EVA: 1. CONSULTA DIRECTA DE FOLIOS DISPONIBLES ==============================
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
                // Ejecutamos tu nuevo SP sin parámetros de entrada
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

    //==================================================================================================
    // Respuesta por defecto si no coincide ninguna ruta anterior
    res.writeHead(404);
    res.end(JSON.stringify({ error: 'Ruta no encontrada' }));

}); // <--- Cierre correcto de http.createServer((req, res) => { 

// Inicio del servidor en el puerto especificado
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor Expandidos en Línea:${PORT}`);
});
// Inicio del servidor en el puerto especificado
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor Expandidos en Línea:${PORT}`);
});