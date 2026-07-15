import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.addColumn("AIConfigs", "cardCtaTitle", { type: DataTypes.STRING, defaultValue: "Condições com transparência" });
    await queryInterface.addColumn("AIConfigs", "cardCtaSubtitle", { type: DataTypes.STRING, defaultValue: "Valores da simulação" });
    await queryInterface.addColumn("AIConfigs", "cardCtaTextBelow", { type: DataTypes.STRING, defaultValue: "Proposta liberada por tempo limitado." });
    await queryInterface.addColumn("AIConfigs", "cardFooterText", { type: DataTypes.STRING, defaultValue: "Condição personalizada para este atendimento" });
    await queryInterface.addColumn("AIConfigs", "cardShowValidUntil", { type: DataTypes.BOOLEAN, defaultValue: true });
    await queryInterface.addColumn("AIConfigs", "cardShowGeneratedAt", { type: DataTypes.BOOLEAN, defaultValue: true });
    await queryInterface.addColumn("AIConfigs", "cardValidDays", { type: DataTypes.INTEGER, defaultValue: 1 });
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeColumn("AIConfigs", "cardCtaTitle");
    await queryInterface.removeColumn("AIConfigs", "cardCtaSubtitle");
    await queryInterface.removeColumn("AIConfigs", "cardCtaTextBelow");
    await queryInterface.removeColumn("AIConfigs", "cardFooterText");
    await queryInterface.removeColumn("AIConfigs", "cardShowValidUntil");
    await queryInterface.removeColumn("AIConfigs", "cardShowGeneratedAt");
    await queryInterface.removeColumn("AIConfigs", "cardValidDays");
  }
};
