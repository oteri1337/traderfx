// Loads the project's .env file once. Require this before reading process.env.
const path = require("path");

require("dotenv").config({
  path: path.resolve(__dirname, "../.env"),
  quiet: true,
});
