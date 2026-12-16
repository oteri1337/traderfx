"use strict";
const AuthContoller = require("../../middlewares/library/AuthController");

// Demo users: demo1@example.com ... demo24@example.com, password "password".

module.exports = {
  up: (queryInterface, Sequelize) => {
    let data = [];

    for (let i = 1; i < 25; i++) {
      const newRecord = {
        user_id: 3,
        createdAt: new Date(),
        updatedAt: new Date(),
        account_name: `Demo User ${i}`,
        pin: Math.floor(Math.random() * 10000),
        email: `demo${i}@example.com`,
        password: AuthContoller.encryptPassword("password"),
      };
      data.push(newRecord);
    }

    return queryInterface.bulkInsert("users", data, {});
  },

  down: (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete("users", null, {});
  },
};
