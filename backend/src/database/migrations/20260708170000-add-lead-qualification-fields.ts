import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.addColumn("AIConfigs", "leadQualificationEnabled", {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    });
    await queryInterface.addColumn("AIConfigs", "leadQualificationFollowUp", {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    });
    await queryInterface.addColumn("AIConfigs", "leadQualificationMessage", {
      type: DataTypes.TEXT,
      allowNull: true
    });
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeColumn("AIConfigs", "leadQualificationEnabled");
    await queryInterface.removeColumn("AIConfigs", "leadQualificationFollowUp");
    await queryInterface.removeColumn("AIConfigs", "leadQualificationMessage");
  }
};
