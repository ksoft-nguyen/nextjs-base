'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const schema = queryInterface.sequelize.config.database || undefined;

    await queryInterface.createTable(
      {
        tableName: 'Staffs',
        schema,
      },
      {
        id: {
          type: Sequelize.UUID,
          allowNull: false,
          primaryKey: true,
          defaultValue: Sequelize.UUIDV4,
        },
        password: {
          type: Sequelize.STRING(255),
          allowNull: false,
        },
        birthday: {
          type: Sequelize.DATE,
          allowNull: true,
        },
        gender: {
          type: Sequelize.ENUM('MALE', 'FEMALE', 'OTHER'),
          allowNull: true,
        },
        note: {
          type: Sequelize.TEXT,
          allowNull: true,
        },
        baseUserId: {
          type: Sequelize.UUID,
          allowNull: true,
          references: {
            model: 'BaseUsers',
            key: 'id',
          },
        },
        createdAt: {
          type: Sequelize.DATE,
          defaultValue: Sequelize.NOW,
        },
        updatedAt: {
          type: Sequelize.DATE,
          defaultValue: Sequelize.NOW,
        },
        deletedAt: {
          type: Sequelize.DATE,
          allowNull: true,
        },
      }
    );
  },

  async down(queryInterface) {
    const schema = queryInterface.sequelize.config.database || undefined;
    await queryInterface.dropTable({ tableName: 'Staffs', schema });
  },
};
