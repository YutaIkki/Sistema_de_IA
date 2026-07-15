import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.addColumn("AIBanks", "productId", {
      type: DataTypes.INTEGER,
      references: { model: "AIProducts", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
      allowNull: true
    });

    // Create default product and associate existing banks
    const configs = await queryInterface.sequelize.query(
      `SELECT "firstMessageModel", "maxBankSwitchTime", "maxAuthWaitTime" FROM "AIConfigs" LIMIT 1`
    );
    const configData = configs[0] && (configs[0] as any).length > 0 ? (configs[0] as any)[0] : {};

    const defaultProduct = await queryInterface.sequelize.query(
      `INSERT INTO "AIProducts" ("name", "enabled", "order", "firstMessageModel", "maxBankSwitchTime", "maxAuthWaitTime", "createdAt", "updatedAt") 
       VALUES ('Produto Padrão', true, 0, :firstMessageModel, :maxBankSwitchTime, :maxAuthWaitTime, NOW(), NOW()) RETURNING id`,
      {
        replacements: {
          firstMessageModel: configData.firstMessageModel || null,
          maxBankSwitchTime: configData.maxBankSwitchTime || 10,
          maxAuthWaitTime: configData.maxAuthWaitTime || 30
        }
      }
    );

    const defaultProductId = (defaultProduct[0] as any)[0]?.id;
    if (defaultProductId) {
      await queryInterface.sequelize.query(
        `UPDATE "AIBanks" SET "productId" = ${defaultProductId}`
      );
    }
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.removeColumn("AIBanks", "productId");
  }
};
