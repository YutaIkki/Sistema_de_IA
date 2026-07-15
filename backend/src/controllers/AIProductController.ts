import { Request, Response } from "express";
import AIProduct from "../models/AIProduct";
import AIBank from "../models/AIBank";

export const index = async (req: Request, res: Response): Promise<Response> => {
  try {
    const products = await AIProduct.findAll({
      include: [
        {
          model: AIBank,
          as: "banks",
        }
      ],
      order: [
        ["order", "ASC"],
        [{ model: AIBank, as: "banks" }, "order", "ASC"]
      ]
    });
    return res.status(200).json(products);
  } catch (error) {
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { name, firstMessageModel, maxBankSwitchTime, maxAuthWaitTime, handoverRules } = req.body;
    
    // Get max order
    const maxOrderProduct = await AIProduct.findOne({
      order: [["order", "DESC"]]
    });
    const order = maxOrderProduct ? maxOrderProduct.order + 1 : 0;

    const product = await AIProduct.create({
      name,
      order,
      firstMessageModel: firstMessageModel || "",
      maxBankSwitchTime: maxBankSwitchTime || 10,
      maxAuthWaitTime: maxAuthWaitTime || 30,
      handoverRules: handoverRules || null,
      enabled: false
    });

    return res.status(200).json(product);
  } catch (error) {
    console.error("ERRO AO CRIAR PRODUTO:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const update = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { id } = req.params;
    const { name, enabled, firstMessageModel, maxBankSwitchTime, maxAuthWaitTime, handoverRules } = req.body;
    
    const product = await AIProduct.findByPk(id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    await product.update({
      name,
      enabled,
      firstMessageModel,
      maxBankSwitchTime,
      maxAuthWaitTime,
      handoverRules
    });

    return res.status(200).json(product);
  } catch (error) {
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const remove = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { id } = req.params;
    const product = await AIProduct.findByPk(id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    await product.destroy();
    return res.status(200).json({ message: "Product deleted" });
  } catch (error) {
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const reorder = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { products } = req.body; // Array of { id, order }
    if (products && Array.isArray(products)) {
      for (const item of products) {
        await AIProduct.update({ order: item.order }, { where: { id: item.id } });
      }
    }
    return res.status(200).json({ message: "Order updated" });
  } catch (error) {
    return res.status(500).json({ error: "Internal server error" });
  }
};
