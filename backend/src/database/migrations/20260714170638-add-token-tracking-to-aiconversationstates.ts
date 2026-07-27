import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    const table: any = await queryInterface.describeTable(
      "AIConversationStates"
    );

    if (!table.inputTokens) {
      await queryInterface.addColumn("AIConversationStates", "inputTokens", {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        allowNull: false
      });
    }

    if (!table.outputTokens) {
      await queryInterface.addColumn("AIConversationStates", "outputTokens", {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        allowNull: false
      });
    }
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeColumn("AIConversationStates", "inputTokens");
    await queryInterface.removeColumn("AIConversationStates", "outputTokens");
  }
};
