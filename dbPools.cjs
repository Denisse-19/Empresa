const sql = require('mssql')
const dbConfig = require('./dbConfig.cjs')
const dbConfigUW = require('./dbConfigUW.cjs')

const poolCompany = new sql.ConnectionPool(dbConfig)
const poolUsuarios = new sql.ConnectionPool(dbConfigUW)

const poolCompanyPromise = poolCompany.connect()
const poolUsuariosPromise = poolUsuarios.connect()

module.exports = {
  sql,
  poolCompanyPromise,
  poolUsuariosPromise
}