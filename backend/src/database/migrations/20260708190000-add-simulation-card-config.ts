import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.addColumn("AIConfigs", "cardShowCompanyName", { type: DataTypes.BOOLEAN, defaultValue: true });
    await queryInterface.addColumn("AIConfigs", "cardCustomLogo", { type: DataTypes.BOOLEAN, defaultValue: false });
    await queryInterface.addColumn("AIConfigs", "cardLogoUrl", { type: DataTypes.TEXT });
    await queryInterface.addColumn("AIConfigs", "cardTitle", { type: DataTypes.STRING, defaultValue: "Simulação de sua proposta" });
    await queryInterface.addColumn("AIConfigs", "cardSubtitle", { type: DataTypes.STRING, defaultValue: "Condições da proposta" });
    await queryInterface.addColumn("AIConfigs", "cardBadgeLabel", { type: DataTypes.STRING, defaultValue: "VALOR SIMULADO" });
    await queryInterface.addColumn("AIConfigs", "cardShowIndicators", { type: DataTypes.BOOLEAN, defaultValue: true });
    await queryInterface.addColumn("AIConfigs", "cardIndicator1", { type: DataTypes.STRING, defaultValue: "Simulação disponível" });
    await queryInterface.addColumn("AIConfigs", "cardIndicator2", { type: DataTypes.STRING, defaultValue: "Carência de 2 meses" });
    await queryInterface.addColumn("AIConfigs", "cardIndicator3", { type: DataTypes.STRING, defaultValue: "Valor liberado imediatamente" });
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeColumn("AIConfigs", "cardShowCompanyName");
    await queryInterface.removeColumn("AIConfigs", "cardCustomLogo");
    await queryInterface.removeColumn("AIConfigs", "cardLogoUrl");
    await queryInterface.removeColumn("AIConfigs", "cardTitle");
    await queryInterface.removeColumn("AIConfigs", "cardSubtitle");
    await queryInterface.removeColumn("AIConfigs", "cardBadgeLabel");
    await queryInterface.removeColumn("AIConfigs", "cardShowIndicators");
    await queryInterface.removeColumn("AIConfigs", "cardIndicator1");
    await queryInterface.removeColumn("AIConfigs", "cardIndicator2");
    await queryInterface.removeColumn("AIConfigs", "cardIndicator3");
  }
};
