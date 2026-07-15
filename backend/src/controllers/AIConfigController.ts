import { Request, Response } from "express";
import { getAIConfig, updateAIConfig } from "../services/AIServices/AIConfigService";
import { getAIBankScraperConfig, updateAIBankScraperConfig } from "../services/AIServices/AIBankScraperConfigService";
import { aiBankScraperService } from "../services/AIServices/AIBankScraperService";

export const showAIConfig = async (req: Request, res: Response): Promise<Response> => {
  const config = await getAIConfig();
  return res.status(200).json(config);
};

export const updateConfig = async (req: Request, res: Response): Promise<Response> => {
  const configData = req.body;
  const config = await updateAIConfig(configData);
  return res.status(200).json(config);
};

export const showScraperConfig = async (req: Request, res: Response): Promise<Response> => {
  const config = await getAIBankScraperConfig();
  return res.status(200).json(config);
};

export const updateScraperConfig = async (req: Request, res: Response): Promise<Response> => {
  const configData = req.body;
  const config = await updateAIBankScraperConfig(configData);
  return res.status(200).json(config);
};

export const testScraperLogin = async (req: Request, res: Response): Promise<Response> => {
  try {
    await aiBankScraperService.ensureLoggedIn();
    return res.status(200).json({ message: "Login successful" });
  } catch (error: any) {
    return res.status(400).json({ error: error.message });
  }
};
