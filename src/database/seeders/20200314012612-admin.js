"use strict";
require("../../env");
const crypto = require("crypto");
const AuthController = require("../../middlewares/library/AuthController");

// Creates the first admin account from ADMIN_EMAIL / ADMIN_PASSWORD in .env.
// If ADMIN_PASSWORD is empty a random one is generated and printed once.
module.exports = {
  up: (queryInterface, Sequelize) => {
    const email = (process.env.ADMIN_EMAIL || "admin@example.com").toLowerCase();
    let password = process.env.ADMIN_PASSWORD;

    if (!password) {
      password = crypto.randomBytes(12).toString("base64url");
      console.log(
        `\n  Admin login: ${email} / ${password}\n  (set ADMIN_PASSWORD in .env to choose your own)\n`
      );
    }

    return queryInterface.bulkInsert(
      "admins",
      [
        {
          email,
          password: AuthController.encryptPassword(password),
          first_name: "Admin",
          last_name: "User",
          pin: crypto.randomInt(10000, 100000),
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      {}
    );
  },

  down: (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete("admins", null, {});
  },
};
