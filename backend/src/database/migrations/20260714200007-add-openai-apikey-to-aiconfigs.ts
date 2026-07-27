import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    const table: any = await queryInterface.describeTable("AIConfigs");

    if (!table.openaiApiKey) {
      await queryInterface.addColumn("AIConfigs", "openaiApiKey", {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: ""
      });
    }
  },

  down: (queryInterface: QueryInterface) => {
    return queryInterface.removeColumn("AIConfigs", "openaiApiKey");
  }
};
