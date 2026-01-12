'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const schema = queryInterface.sequelize.config.database || undefined;

    await queryInterface.createTable(
      {
        tableName: 'Customers',
        schema,
      },
      {
        id: {
          type: Sequelize.UUID,
          allowNull: false,
          primaryKey: true,
          defaultValue: Sequelize.UUIDV4,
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
        memberRankId: {
          type: Sequelize.UUID,
          allowNull: true,
          references: {
            model: 'MemberRanks',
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
    await queryInterface.dropTable({ tableName: 'Customers', schema });
  },
};
