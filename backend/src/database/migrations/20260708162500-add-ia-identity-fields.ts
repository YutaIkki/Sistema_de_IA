import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.addColumn("AIConfigs", "companyName", {
      type: DataTypes.STRING,
      allowNull: true
    });
    await queryInterface.addColumn("AIConfigs", "website", {
      type: DataTypes.STRING,
      allowNull: true
    });
    await queryInterface.addColumn("AIConfigs", "cnpj", {
      type: DataTypes.STRING,
      allowNull: true
    });
    await queryInterface.addColumn("AIConfigs", "yearsInBusiness", {
      type: DataTypes.STRING,
      allowNull: true
    });
    await queryInterface.addColumn("AIConfigs", "state", {
      type: DataTypes.STRING,
      allowNull: true
    });
    await queryInterface.addColumn("AIConfigs", "city", {
      type: DataTypes.STRING,
      allowNull: true
    });
    await queryInterface.addColumn("AIConfigs", "assistantName", {
      type: DataTypes.STRING,
      allowNull: true
    });
    await queryInterface.addColumn("AIConfigs", "dailyNotifications", {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    });
    await queryInterface.addColumn("AIConfigs", "saleNotifications", {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    });
    await queryInterface.addColumn("AIConfigs", "adminNotificationNumber", {
      type: DataTypes.STRING,
      allowNull: true
    });
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeColumn("AIConfigs", "companyName");
    await queryInterface.removeColumn("AIConfigs", "website");
    await queryInterface.removeColumn("AIConfigs", "cnpj");
    await queryInterface.removeColumn("AIConfigs", "yearsInBusiness");
    await queryInterface.removeColumn("AIConfigs", "state");
    await queryInterface.removeColumn("AIConfigs", "city");
    await queryInterface.removeColumn("AIConfigs", "assistantName");
    await queryInterface.removeColumn("AIConfigs", "dailyNotifications");
    await queryInterface.removeColumn("AIConfigs", "saleNotifications");
    await queryInterface.removeColumn("AIConfigs", "adminNotificationNumber");
  }
};
