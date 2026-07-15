import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    try {
      await queryInterface.addColumn("AIConfigs", "lemittiEmail", {
        type: DataTypes.STRING,
        allowNull: true
      });
    } catch (e: any) {
      if (!e.message.includes('Duplicate column name')) throw e;
    }

    try {
      await queryInterface.addColumn("AIConfigs", "lemittiPassword", {
        type: DataTypes.STRING,
        allowNull: true
      });
    } catch (e: any) {
      if (!e.message.includes('Duplicate column name')) throw e;
    }
  },

  down: async (queryInterface: QueryInterface) => {
    try {
      await queryInterface.removeColumn("AIConfigs", "lemittiEmail");
    } catch (e) {}
    try {
      await queryInterface.removeColumn("AIConfigs", "lemittiPassword");
    } catch (e) {}
  }
};
