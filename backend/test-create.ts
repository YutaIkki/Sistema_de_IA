import db from './src/database';
import AIProduct from './src/models/AIProduct';

const test = async () => {
  try {
    await db.authenticate();
    console.log("Authenticated");
    
    const maxOrderProduct = await AIProduct.findOne({
      order: [["order", "DESC"]]
    });
    console.log("maxOrderProduct:", maxOrderProduct);

    const product = await AIProduct.create({
      name: "Teste",
      order: 0,
      firstMessageModel: "",
      maxBankSwitchTime: 10,
      maxAuthWaitTime: 30,
      enabled: false
    });
    console.log("Created:", product.id);
  } catch (error) {
    console.error("ERROR:", error);
  } finally {
    process.exit(0);
  }
};

test();
