import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    // Coluna para marcar contatos ja salvos na conta do WhatsApp (evita salvar 2x)
    const table: any = await queryInterface.describeTable("Contacts");
    if (!table.savedOnAccount) {
      await queryInterface.addColumn("Contacts", "savedOnAccount", {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
      });
    }

    // Percentual de novos contatos que serao salvos na conta do WhatsApp
    const [rows]: any = await queryInterface.sequelize.query(
      "SELECT `key` FROM Settings WHERE `key` = 'saveContactPercent'"
    );
    if (!rows || rows.length === 0) {
      await queryInterface.bulkInsert("Settings", [
        {
          key: "saveContactPercent",
          value: "50",
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ]);
    }
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeColumn("Contacts", "savedOnAccount");
    await queryInterface.bulkDelete("Settings", { key: "saveContactPercent" });
  }
};
