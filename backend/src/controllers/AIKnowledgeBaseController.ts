import { Request, Response } from "express";
import {
  createAIKnowledgeBase,
  listAIKnowledgeBases,
  updateAIKnowledgeBase,
  deleteAIKnowledgeBase
} from "../services/AIServices/AIKnowledgeBaseService";

export const index = async (req: Request, res: Response): Promise<Response> => {
  const kbs = await listAIKnowledgeBases();
  return res.status(200).json(kbs);
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const kbData = req.body;
  const kb = await createAIKnowledgeBase(kbData);
  return res.status(200).json(kb);
};

export const update = async (req: Request, res: Response): Promise<Response> => {
  const { kbId } = req.params;
  const kbData = req.body;
  const kb = await updateAIKnowledgeBase(kbId, kbData);
  return res.status(200).json(kb);
};

export const remove = async (req: Request, res: Response): Promise<Response> => {
  const { kbId } = req.params;
  await deleteAIKnowledgeBase(kbId);
  return res.status(200).json({ message: "Knowledge base deleted" });
};
