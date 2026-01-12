'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const tableName = 'Users';
    const schema = queryInterface.sequelize.config.database;
    await queryInterface.createTable(
      {
        tableName,
        schema,
      },
      {
        id: {
          type: Sequelize.DataTypes.UUID,
          primaryKey: true,
          defaultValue: Sequelize.DataTypes.UUID,
        },
        email: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        password: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        name: {
          type: Sequelize.DataTypes.STRING,
          allowNull: true,
        },
        phone: {
          type: Sequelize.DataTypes.STRING,
          allowNull: true,
        },
        userType: {
          type: Sequelize.DataTypes.STRING,
          allowNull: true,
        },
        avatar: {
          type: Sequelize.DataTypes.STRING,
          allowNull: true,
        },
        isActive: {
          type: Sequelize.DataTypes.BOOLEAN,
          allowNull: true,
        },
        isOpenAllExam: {
          type: Sequelize.DataTypes.BOOLEAN,
          allowNull: true,
        },
        examTimeStart: {
          type: Sequelize.DataTypes.DATE,
          allowNull: true,
        },
        examTimeEnd: {
          type: Sequelize.DataTypes.DATE,
          allowNull: true,
        },
        createdAt: {
          type: Sequelize.DataTypes.DATE,
          allowNull: true,
        },
        updatedAt: {
          type: Sequelize.DataTypes.DATE,
          allowNull: true,
        },
        deletedAt: {
          type: Sequelize.DataTypes.DATE,
          allowNull: true,
        },
      },
      {
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
        deletedAt: 'deletedAt',
        charset: 'utf8',
        collate: 'utf8_unicode_ci',
      }
    );
  },
  async down(queryInterface) {
    const tableName = 'Users';
    const schema = queryInterface.sequelize.config.database;
    await queryInterface.dropTable({ tableName, schema });
  },
};
