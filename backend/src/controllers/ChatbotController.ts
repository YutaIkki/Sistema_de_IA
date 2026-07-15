import { Request, Response } from "express";
import CreateChatbotService from "../services/ChatbotServices/CreateChatbotService";
import ListChatbotService from "../services/ChatbotServices/ListChatbotService";
import ShowChatbotService from "../services/ChatbotServices/ShowChatbotService";
import UpdateChatbotService from "../services/ChatbotServices/UpdateChatbotService";
import DeleteChatbotService from "../services/ChatbotServices/DeleteChatbotService";

export const index = async (req: Request, res: Response): Promise<Response> => {
  const chatbots = await ListChatbotService();
  return res.status(200).json(chatbots);
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const newChatbot = req.body;
  const chatbot = await CreateChatbotService(newChatbot);
  return res.status(200).json(chatbot);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const { chatbotId } = req.params;
  const chatbot = await ShowChatbotService(chatbotId);
  return res.status(200).json(chatbot);
};

export const update = async (req: Request, res: Response): Promise<Response> => {
  const { chatbotId } = req.params;
  const chatbotData = req.body;
  const chatbot = await UpdateChatbotService({ chatbotId, chatbotData });
  return res.status(200).json(chatbot);
};

export const remove = async (req: Request, res: Response): Promise<Response> => {
  const { chatbotId } = req.params;
  await DeleteChatbotService(chatbotId);
  return res.status(200).json({ message: "Chatbot deleted" });
};
