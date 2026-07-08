// Configuración SQL Server
const dbConfig={
    user:'auxsist',
    password: 's1st3m4s',
    server: '89.0.200.3',
    database: 'INTERLEON',
    options:{
        encrypt: false,
        trustServerCertificate: true,
        connectionTimeout: 30000
    }
};

module.exports = dbConfig;