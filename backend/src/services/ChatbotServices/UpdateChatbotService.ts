import Chatbot from "../../models/Chatbot";
import AppError from "../../errors/AppError";

interface Request {
  chatbotId: number | string;
  chatbotData: {
    name?: string;
    flowData?: string;
    active?: boolean;
  };
}

const UpdateChatbotService = async ({ chatbotId, chatbotData }: Request): Promise<Chatbot> => {
  const chatbot = await Chatbot.findByPk(chatbotId);

  if (!chatbot) {
    throw new AppError("ERR_NO_CHATBOT_FOUND", 404);
  }

  await chatbot.update(chatbotData);

  return chatbot;
};

export default UpdateChatbotService;
