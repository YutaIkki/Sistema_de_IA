import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    const table: any = await queryInterface.describeTable("AIConfigs");

    if (!table.totalInputTokens) {
      await queryInterface.addColumn("AIConfigs", "totalInputTokens", {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        allowNull: false
      });
    }

    if (!table.totalOutputTokens) {
      await queryInterface.addColumn("AIConfigs", "totalOutputTokens", {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        allowNull: false
      });
    }
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeColumn("AIConfigs", "totalInputTokens");
    await queryInterface.removeColumn("AIConfigs", "totalOutputTokens");
  }
};
