import Chatbot from "../../models/Chatbot";
import AppError from "../../errors/AppError";

interface Request {
  name: string;
  flowData?: string;
  active?: boolean;
}

const CreateChatbotService = async ({ name, flowData = "{}", active = true }: Request): Promise<Chatbot> => {
  const chatbot = await Chatbot.create({
    name,
    flowData,
    active
  });

  return chatbot;
};

export default CreateChatbotService;
