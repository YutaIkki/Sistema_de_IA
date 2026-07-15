import Chatbot from "../../models/Chatbot";

const ListChatbotService = async (): Promise<Chatbot[]> => {
  const chatbots = await Chatbot.findAll({
    order: [["name", "ASC"]]
  });

  return chatbots;
};

export default ListChatbotService;
