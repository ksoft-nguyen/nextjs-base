'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tableName = 'ProductSizes';
    const schema = queryInterface.sequelize.config.database || undefined;

    await queryInterface.createTable(
      { tableName, schema },
      {
        id: {
          type: Sequelize.DataTypes.UUID,
          defaultValue: Sequelize.DataTypes.UUIDV4,
          allowNull: false,
          primaryKey: true,
        },
        quantity: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        note: {
          type: Sequelize.DataTypes.STRING,
          allowNull: true,
        },
        sizeId: {
          type: Sequelize.DataTypes.UUID,
          allowNull: false,
          references: {
            model: 'Sizes',
            key: 'id',
          },
        },
        productId: {
          type: Sequelize.DataTypes.UUID,
          allowNull: false,
          references: {
            model: 'Products',
            key: 'id',
          },
        },
        createdAt: {
          type: Sequelize.DataTypes.DATE,
          allowNull: false,
        },
        updatedAt: {
          type: Sequelize.DataTypes.DATE,
          allowNull: false,
        },
        deletedAt: {
          type: Sequelize.DataTypes.DATE,
          allowNull: true,
        },
      }
    );
  },

  async down(queryInterface) {
    const tableName = 'ProductSizes';
    const schema = queryInterface.sequelize.config.database || undefined;

    await queryInterface.dropTable({ tableName, schema });
  },
};
