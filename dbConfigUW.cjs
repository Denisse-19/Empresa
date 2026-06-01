// Configuración SQL Server para usuarios web
const dbConfigUW={
    user:'auxsist',
    password: 's1st3m4s',
    server: '89.0.200.3',
    database: 'COMPANYUW',
    options:{
        encrypt: false,
        trustServerCertificate: true,
        connectionTimeout: 30000
    }
};

module.exports = dbConfigUW;