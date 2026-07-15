import Chatbot from "../../models/Chatbot";
import AppError from "../../errors/AppError";

const DeleteChatbotService = async (chatbotId: number | string): Promise<void> => {
  const chatbot = await Chatbot.findByPk(chatbotId);

  if (!chatbot) {
    throw new AppError("ERR_NO_CHATBOT_FOUND", 404);
  }

  await chatbot.destroy();
};

export default DeleteChatbotService;
