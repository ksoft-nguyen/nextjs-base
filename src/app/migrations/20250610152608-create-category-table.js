'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tableName = 'Categories';
    const schema = queryInterface.sequelize.config.database;
    await queryInterface.createTable(
      { tableName, schema },
      {
        id: {
          type: Sequelize.DataTypes.UUID,
          allowNull: false,
          primaryKey: true,
          defaultValue: Sequelize.DataTypes.UUID,
        },
        name: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        isActive: {
          type: Sequelize.DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
        order: {
          type: Sequelize.DataTypes.INTEGER,
          allowNull: true,
        },
        level: {
          type: Sequelize.DataTypes.INTEGER,
          allowNull: true,
        },
        code: {
          type: Sequelize.DataTypes.STRING,
          allowNull: true,
        },
        description: {
          type: Sequelize.DataTypes.TEXT,
          allowNull: true,
        },
        categoryId: {
          type: Sequelize.DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'Categories',
            key: 'id',
          },
        },
        createdAt: {
          allowNull: false,
          type: Sequelize.DataTypes.DATE,
        },
        updatedAt: {
          allowNull: false,
          type: Sequelize.DataTypes.DATE,
        },
        deletedAt: {
          allowNull: true,
          type: Sequelize.DataTypes.DATE,
        },
      }
    );
  },

  async down(queryInterface) {
    const tableName = 'Categories';
    const schema = queryInterface.sequelize.config.database;
    await queryInterface.dropTable({ tableName, schema });
  },
};
