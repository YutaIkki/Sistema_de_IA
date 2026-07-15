import { Request, Response } from "express";
import AIBank from "../models/AIBank";

export const index = async (req: Request, res: Response): Promise<Response> => {
  try {
    const banks = await AIBank.findAll({ order: [['order', 'ASC']] });

    return res.status(200).json(banks);
  } catch (error) {
    return res.status(500).json({ error: "Failed to fetch AI Banks" });
  }
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const { name, credentials, enabled, order, productId } = req.body;

  try {
    const bank = await AIBank.create({ name, credentials, enabled, order, productId });
    return res.status(200).json(bank);
  } catch (error) {
    return res.status(500).json({ error: "Failed to create AI Bank" });
  }
};

export const update = async (req: Request, res: Response): Promise<Response> => {
  const { id } = req.params;
  const { name, credentials, enabled } = req.body;

  try {
    const bank = await AIBank.findByPk(id);
    if (!bank) {
      return res.status(404).json({ error: "Bank not found" });
    }

    if (name !== undefined) bank.name = name;
    if (enabled !== undefined) bank.enabled = enabled;
    if (credentials !== undefined) bank.credentials = credentials;

    await bank.save();
    return res.status(200).json(bank);
  } catch (error) {
    return res.status(500).json({ error: "Failed to update AI Bank" });
  }
};

export const remove = async (req: Request, res: Response): Promise<Response> => {
  const { id } = req.params;

  try {
    const bank = await AIBank.findByPk(id);
    if (!bank) {
      return res.status(404).json({ error: "Bank not found" });
    }

    await bank.destroy();
    return res.status(200).json({ message: "Bank deleted" });
  } catch (error) {
    return res.status(500).json({ error: "Failed to delete AI Bank" });
  }
};

export const reorder = async (req: Request, res: Response): Promise<Response> => {
  const { banks } = req.body; // Array of { id, order }

  try {
    for (const item of banks) {
      await AIBank.update(
        { order: item.order },
        { where: { id: item.id } }
      );
    }

    const updatedBanks = await AIBank.findAll({ order: [['order', 'ASC']] });
    return res.status(200).json(updatedBanks);
  } catch (error) {
    return res.status(500).json({ error: "Failed to reorder AI Banks" });
  }
};
