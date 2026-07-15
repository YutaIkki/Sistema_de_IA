import { Request, Response } from "express";
import {
  createAIMessageTemplate,
  listAIMessageTemplates,
  updateAIMessageTemplate,
  deleteAIMessageTemplate
} from "../services/AIServices/AIMessageTemplateService";

export const index = async (req: Request, res: Response): Promise<Response> => {
  const templates = await listAIMessageTemplates();
  return res.status(200).json(templates);
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const templateData = req.body;
  const template = await createAIMessageTemplate(templateData);
  return res.status(200).json(template);
};

export const update = async (req: Request, res: Response): Promise<Response> => {
  const { templateId } = req.params;
  const templateData = req.body;
  const template = await updateAIMessageTemplate(templateId, templateData);
  return res.status(200).json(template);
};

export const remove = async (req: Request, res: Response): Promise<Response> => {
  const { templateId } = req.params;
  await deleteAIMessageTemplate(templateId);
  return res.status(200).json({ message: "Message template deleted" });
};
