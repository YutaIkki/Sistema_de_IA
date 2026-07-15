import AIKnowledgeBase from "../../models/AIKnowledgeBase";
import AppError from "../../errors/AppError";

interface KnowledgeBaseData {
  title: string;
  category?: string;
  content: string;
  isActive?: boolean;
}

export const createAIKnowledgeBase = async (
  data: KnowledgeBaseData
): Promise<AIKnowledgeBase> => {
  const kb = await AIKnowledgeBase.create(data);
  return kb;
};

export const listAIKnowledgeBases = async (): Promise<AIKnowledgeBase[]> => {
  const kbs = await AIKnowledgeBase.findAll({
    order: [["id", "DESC"]]
  });
  return kbs;
};

export const updateAIKnowledgeBase = async (
  id: number | string,
  data: KnowledgeBaseData
): Promise<AIKnowledgeBase> => {
  const kb = await AIKnowledgeBase.findByPk(id);
  if (!kb) {
    throw new AppError("Knowledge base not found", 404);
  }
  await kb.update(data);
  return kb;
};

export const deleteAIKnowledgeBase = async (
  id: number | string
): Promise<void> => {
  const kb = await AIKnowledgeBase.findByPk(id);
  if (!kb) {
    throw new AppError("Knowledge base not found", 404);
  }
  await kb.destroy();
};
