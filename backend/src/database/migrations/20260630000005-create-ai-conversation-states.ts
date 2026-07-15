import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: (queryInterface: QueryInterface) => {
    return queryInterface.createTable("AIConversationStates", {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      ticketId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
        references: { model: "Tickets", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE"
      },
      phase: {
        type: DataTypes.STRING,
        allowNull: true
      },
      clientCpf: {
        type: DataTypes.STRING,
        allowNull: true
      },
      clientName: {
        type: DataTypes.STRING,
        allowNull: true
      },
      clientBirthDate: {
        type: DataTypes.STRING,
        allowNull: true
      },
      productType: {
        type: DataTypes.STRING,
        allowNull: true
      },
      bankResults: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      messageCount: {
        type: DataTypes.INTEGER,
        defaultValue: 0
      },
      startedAt: {
        type: DataTypes.DATE,
        allowNull: true
      },
      lastMessageAt: {
        type: DataTypes.DATE,
        allowNull: true
      },
      conversationHistory: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      status: {
        type: DataTypes.STRING,
        defaultValue: "active"
      },
      transferReason: {
        type: DataTypes.STRING,
        allowNull: true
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
    return queryInterface.dropTable("AIConversationStates");
  }
};
