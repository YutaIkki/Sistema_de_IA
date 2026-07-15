import express from "express";
import isAuth from "../middleware/isAuth";
import * as ChatbotController from "../controllers/ChatbotController";

const chatbotRoutes = express.Router();

chatbotRoutes.get("/chatbots", isAuth, ChatbotController.index);
chatbotRoutes.post("/chatbots", isAuth, ChatbotController.store);
chatbotRoutes.get("/chatbots/:chatbotId", isAuth, ChatbotController.show);
chatbotRoutes.put("/chatbots/:chatbotId", isAuth, ChatbotController.update);
chatbotRoutes.delete("/chatbots/:chatbotId", isAuth, ChatbotController.remove);

export default chatbotRoutes;
