const dotenv = require('dotenv');
const { Sequelize } = require('sequelize');

dotenv.config();

const dbServer = process.env.DB_SERVER || '.';
const dbPort = Number(process.env.DB_PORT || 1433);
const dbName = process.env.DB_NAME || 'mercedes_platform';
const dbUser = process.env.DB_USER || '';
const dbPassword = process.env.DB_PASSWORD || '';

if (!dbUser || !dbPassword) {
  throw new Error('DB_USER and DB_PASSWORD must be defined in environment');
}

const baseOptions = {
  host: dbServer,
  port: dbPort,
  dialect: 'mssql',
  logging: false,
  dialectOptions: {
    options: {
      encrypt: false,
      trustServerCertificate: true,
    },
  },
};

const sequelize = new Sequelize(dbName, dbUser, dbPassword, baseOptions);

const escapeDbName = (name) => name.replace(/]/g, ']]');

const ensureDatabaseExists = async () => {
  const adminSequelize = new Sequelize('master', dbUser, dbPassword, baseOptions);

  try {
    await adminSequelize.authenticate();
    const safeDbName = escapeDbName(dbName);
    await adminSequelize.query(
      `IF DB_ID(N'${safeDbName}') IS NULL CREATE DATABASE [${safeDbName}]`
    );
  } finally {
    await adminSequelize.close();
  }
};

const connectDB = async () => {
  try {
    await ensureDatabaseExists();
    await sequelize.authenticate();
    console.log('SQL Server connected via Sequelize');
  } catch (error) {
    console.error('SQL Server connection failed:', error.message);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
