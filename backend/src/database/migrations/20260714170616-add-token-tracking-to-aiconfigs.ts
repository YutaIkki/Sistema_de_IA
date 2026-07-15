import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.addColumn("AIConfigs", "totalInputTokens", {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false
    });
    await queryInterface.addColumn("AIConfigs", "totalOutputTokens", {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false
    });
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeColumn("AIConfigs", "totalInputTokens");
    await queryInterface.removeColumn("AIConfigs", "totalOutputTokens");
  }
};
