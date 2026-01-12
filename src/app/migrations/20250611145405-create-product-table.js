'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tableName = 'Products';
    const schema = queryInterface.sequelize.config.database;
    await queryInterface.createTable(
      { tableName, schema },
      {
        id: {
          type: Sequelize.DataTypes.UUID,
          primaryKey: true,
          defaultValue: Sequelize.DataTypes.UUID,
          allowNull: false,
        },
        name: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        isActive: {
          type: Sequelize.DataTypes.BOOLEAN,
          defaultValue: true,
        },
        code: {
          type: Sequelize.DataTypes.STRING,
          allowNull: true,
        },
        barcode: {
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
        salePrice: {
          type: Sequelize.DataTypes.DECIMAL(15, 2),
          allowNull: true,
        },
        rentalPrice: {
          type: Sequelize.DataTypes.DECIMAL(15, 2),
          allowNull: true,
        },
        rentalUnit: {
          type: Sequelize.DataTypes.ENUM('DAY'),
          allowNull: true,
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
    const tableName = 'Products';
    const schema = queryInterface.sequelize.config.database;
    await queryInterface.dropTable({ tableName, schema });
    const enumName = schema ? `"${schema}"."enum_Products_rentalUnit"` : `"enum_Products_rentalUnit"`;
    await queryInterface.sequelize.query(`DROP TYPE IF EXISTS ${enumName};`);
  },
};
