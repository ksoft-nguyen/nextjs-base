'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('MemberRanks', {
      id: {
        type: Sequelize.DataTypes.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: Sequelize.DataTypes.UUIDV4,
      },
      name: {
        type: Sequelize.DataTypes.STRING(255),
        allowNull: false,
      },
      description: {
        type: Sequelize.DataTypes.TEXT,
        allowNull: true,
      },
      minPoints: {
        type: Sequelize.DataTypes.INTEGER,
        allowNull: true,
      },
      maxPoints: {
        type: Sequelize.DataTypes.INTEGER,
        allowNull: true,
      },
      discount: {
        type: Sequelize.DataTypes.FLOAT,
        allowNull: true,
      },
      isActive: {
        type: Sequelize.DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      color: {
        type: Sequelize.DataTypes.TEXT,
        allowNull: true,
      },
      key: {
        type: Sequelize.DataTypes.ENUM('MEMBERSHIP', 'SILVER', 'GOLD'),
        allowNull: true,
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
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('MemberRanks');
  },
};
