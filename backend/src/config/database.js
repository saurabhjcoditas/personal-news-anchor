require('dotenv').config();
const path = require('path');

const sqlitePath = path.join(__dirname, '../../data/news_anchor.sqlite');

module.exports = {
  development: {
    dialect: 'sqlite',
    storage: sqlitePath,
    logging: false,
    define: {
      timestamps: true,
      underscored: true,
    },
  },
  production: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    dialect: 'postgres',
    logging: false,
    define: {
      timestamps: true,
      underscored: true,
    },
  },
};
