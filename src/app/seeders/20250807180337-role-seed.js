'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    await queryInterface.bulkInsert('Roles', [
      {
        id: crypto.randomUUID(),
        name: 'Admin',
        code: 'ADMIN',
        description: 'System administrator',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: crypto.randomUUID(),
        name: 'Staff',
        code: 'STAFF',
        description: 'System staff',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Roles', {
      code: ['ADMIN', 'STAFF'],
    });
  },
};
