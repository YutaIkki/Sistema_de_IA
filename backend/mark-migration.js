const db = require('./dist/database');

const run = async () => {
  try {
    await db.default.query("INSERT IGNORE INTO SequelizeMeta (name) VALUES ('20260708100000-add-productId-to-ai-banks.js')");
    console.log('Fixed');
  } catch (error) {
    console.error(error);
  } finally {
    process.exit(0);
  }
};

run();
