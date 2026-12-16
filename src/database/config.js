// Database configuration, read from environment variables (see .env.example).
// Used by both the app (src/database/models/index.js) and sequelize-cli (.sequelizerc).
require("../env");

const {
  DATABASE_URL,
  DB_DIALECT = "mysql",
  DB_HOST = "127.0.0.1",
  DB_PORT,
  DB_NAME = "traderfx",
  DB_USER = "root",
  DB_PASSWORD = "",
  DB_SSL = "false",
  DB_SSL_REJECT_UNAUTHORIZED = "true",
  DB_LOGGING = "false",
} = process.env;

const isTrue = (value) => ["1", "true", "yes"].includes(String(value).toLowerCase());

const config = {
  dialect: DB_DIALECT,
  host: DB_HOST,
  port: DB_PORT ? Number(DB_PORT) : undefined,
  database: DB_NAME,
  username: DB_USER,
  password: DB_PASSWORD,
  logging: isTrue(DB_LOGGING) ? console.log : false,
  dialectOptions: isTrue(DB_SSL)
    ? { ssl: { rejectUnauthorized: isTrue(DB_SSL_REJECT_UNAUTHORIZED) } }
    : {},
};

// A full connection string (e.g. mysql://user:pass@host:3306/db) overrides the
// individual DB_* values.
if (DATABASE_URL) {
  config.url = DATABASE_URL;
}

module.exports = {
  development: config,
  test: config,
  production: config,
};
