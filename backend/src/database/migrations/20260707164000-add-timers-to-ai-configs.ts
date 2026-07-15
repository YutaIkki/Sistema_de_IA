import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.addColumn("AIConfigs", "maxBankSwitchTime", {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 10
    });
    await queryInterface.addColumn("AIConfigs", "maxAuthWaitTime", {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 30
    });
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeColumn("AIConfigs", "maxBankSwitchTime");
    await queryInterface.removeColumn("AIConfigs", "maxAuthWaitTime");
  }
};
