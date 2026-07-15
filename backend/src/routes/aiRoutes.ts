import { Router } from "express";
import isAuth from "../middleware/isAuth";

import * as AIConfigController from "../controllers/AIConfigController";
import * as AIBankController from "../controllers/AIBankController";
import * as AIKnowledgeBaseController from "../controllers/AIKnowledgeBaseController";
import * as AIMessageTemplateController from "../controllers/AIMessageTemplateController";
import * as AIConversationController from "../controllers/AIConversationController";

import * as AIProductController from "../controllers/AIProductController";

const aiRoutes = Router();

// Configs
aiRoutes.get("/ai/config", isAuth, AIConfigController.showAIConfig);
aiRoutes.put("/ai/config", isAuth, AIConfigController.updateConfig);

aiRoutes.get("/ai/scraper-config", isAuth, AIConfigController.showScraperConfig);
aiRoutes.put("/ai/scraper-config", isAuth, AIConfigController.updateScraperConfig);
aiRoutes.post("/ai/scraper-config/test", isAuth, AIConfigController.testScraperLogin);

// Products
aiRoutes.get("/ai/products", isAuth, AIProductController.index);
aiRoutes.post("/ai/products", isAuth, AIProductController.store);
aiRoutes.post("/ai/products/reorder", isAuth, AIProductController.reorder);
aiRoutes.put("/ai/products/:id", isAuth, AIProductController.update);
aiRoutes.delete("/ai/products/:id", isAuth, AIProductController.remove);

// Banks
aiRoutes.get("/ai/banks", isAuth, AIBankController.index);
aiRoutes.post("/ai/banks", isAuth, AIBankController.store);
aiRoutes.post("/ai/banks/reorder", isAuth, AIBankController.reorder);
aiRoutes.put("/ai/banks/:id", isAuth, AIBankController.update);
aiRoutes.delete("/ai/banks/:id", isAuth, AIBankController.remove);

// Knowledge Base
aiRoutes.get("/ai/knowledge", isAuth, AIKnowledgeBaseController.index);
aiRoutes.post("/ai/knowledge", isAuth, AIKnowledgeBaseController.store);
aiRoutes.put("/ai/knowledge/:kbId", isAuth, AIKnowledgeBaseController.update);
aiRoutes.delete("/ai/knowledge/:kbId", isAuth, AIKnowledgeBaseController.remove);

// Message Templates
aiRoutes.get("/ai/templates", isAuth, AIMessageTemplateController.index);
aiRoutes.post("/ai/templates", isAuth, AIMessageTemplateController.store);
aiRoutes.put("/ai/templates/:templateId", isAuth, AIMessageTemplateController.update);
aiRoutes.delete("/ai/templates/:templateId", isAuth, AIMessageTemplateController.remove);

// Conversations
aiRoutes.get("/ai/conversations", isAuth, AIConversationController.index);
aiRoutes.get("/ai/conversations/:ticketId", isAuth, AIConversationController.show);

export default aiRoutes;
