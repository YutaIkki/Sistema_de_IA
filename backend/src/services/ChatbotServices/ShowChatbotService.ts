import Chatbot from "../../models/Chatbot";
import AppError from "../../errors/AppError";

const ShowChatbotService = async (chatbotId: number | string): Promise<Chatbot> => {
  const chatbot = await Chatbot.findByPk(chatbotId);

  if (!chatbot) {
    throw new AppError("ERR_NO_CHATBOT_FOUND", 404);
  }

  return chatbot;
};

export default ShowChatbotService;
