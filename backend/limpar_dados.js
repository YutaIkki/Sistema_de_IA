require("dotenv").config();
const { Sequelize } = require("sequelize");
const config = require("./dist/config/database.js");

const sequelize = new Sequelize(config.database, config.username, config.password, config);

async function clear() {
  try {
    await sequelize.query("SET FOREIGN_KEY_CHECKS = 0;");
    await sequelize.query("TRUNCATE TABLE Messages;");
    await sequelize.query("TRUNCATE TABLE Tickets;");
    await sequelize.query("TRUNCATE TABLE Contacts;");
    await sequelize.query("TRUNCATE TABLE ContactCustomFields;");
    await sequelize.query("SET FOREIGN_KEY_CHECKS = 1;");
    console.log("Limpeza concluída com sucesso!");
  } catch (err) {
    console.error("Erro ao limpar:", err);
  }
  process.exit(0);
}

clear();
