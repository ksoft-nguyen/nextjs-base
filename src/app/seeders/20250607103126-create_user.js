
'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const tableName = 'Users';
    const schema = queryInterface.sequelize.config.database;
    await queryInterface.bulkInsert(
      { tableName, schema },
      [
        {
          id: crypto.randomUUID(),
          email: 'admin@example.com',
          password: '$2b$10$9DrV0XkvmqC715UKfrl92uyS3kuekKqBz1EqsPp7tZbVS5t/.3FkW', //Thanh30!!
          userType: 'admin',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      {}
    );
  },

  async down(queryInterface) {
    const tableName = 'Users';
    const schema = queryInterface.sequelize.config.database;
    await queryInterface.bulkDelete(
      { tableName, schema },
      {
        email: 'admin@example.com',
      },
      {}
    );
  },
};
