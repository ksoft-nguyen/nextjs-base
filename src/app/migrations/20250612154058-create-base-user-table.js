'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const schema = queryInterface.sequelize.config.database || undefined;
    await queryInterface.createTable(
      { tableName: 'BaseUsers', schema },
      {
        id: {
          type: Sequelize.UUID,
          defaultValue: Sequelize.UUIDV4,
          primaryKey: true,
          allowNull: false,
        },
        name: {
          type: Sequelize.STRING,
          allowNull: true,
        },
        code: {
          type: Sequelize.STRING,
          allowNull: true,
        },
        email: {
          type: Sequelize.STRING,
          allowNull: false,
          unique: true,
        },
        phoneNumber: {
          type: Sequelize.STRING,
          allowNull: true,
          unique: true,
        },
        address: {
          type: Sequelize.TEXT,
          allowNull: true,
        },
        avatarImage: {
          type: Sequelize.TEXT,
          allowNull: true,
        },
        isActive: {
          type: Sequelize.BOOLEAN,
          allowNull: true,
          defaultValue: true,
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
    await queryInterface.dropTable({
      tableName: 'BaseUsers',
      schema,
    });
  },
};
