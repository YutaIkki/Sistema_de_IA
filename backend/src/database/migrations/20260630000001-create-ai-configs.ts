import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: (queryInterface: QueryInterface) => {
    return queryInterface.createTable("AIConfigs", {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      enabled: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
      },
      apiKey: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      model: {
        type: DataTypes.STRING,
        defaultValue: "claude-3-5-sonnet-20240620"
      },
      temperature: {
        type: DataTypes.FLOAT,
        defaultValue: 0.5
      },
      systemPrompt: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      maxMessagesBeforeTransfer: {
        type: DataTypes.INTEGER,
        defaultValue: 20
      },
      maxMinutesBeforeTransfer: {
        type: DataTypes.INTEGER,
        defaultValue: 30
      },
      transferQueueId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: "Queues", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL"
      },
      transferMessage: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      humanRequestKeywords: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      greetingMessage: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      responseDelaySeconds: {
        type: DataTypes.INTEGER,
        defaultValue: 3
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false
      }
    });
  },

  down: (queryInterface: QueryInterface) => {
    return queryInterface.dropTable("AIConfigs");
  }
};
