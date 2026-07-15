const { Sequelize } = require("sequelize");
const dbConfig = require("./dist/config/database");

const sequelize = new Sequelize(dbConfig);

async function checkTags() {
  const [all] = await sequelize.query(`SELECT * FROM TicketTags WHERE ticketId = 114`);
  console.log("TAGS FOR TICKET 114:", all);
  
  process.exit();
}

checkTags();
