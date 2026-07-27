import { QueryInterface } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    const [rows]: any = await queryInterface.sequelize.query(
      "SELECT `key` FROM Settings WHERE `key` = 'unknownContactPercent'"
    );
    if (!rows || rows.length === 0) {
      await queryInterface.bulkInsert("Settings", [
        {
          key: "unknownContactPercent",
          value: "50",
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ]);
    }
  },

  down: (queryInterface: QueryInterface) => {
    return queryInterface.bulkDelete("Settings", {
      key: "unknownContactPercent"
    });
  }
};
