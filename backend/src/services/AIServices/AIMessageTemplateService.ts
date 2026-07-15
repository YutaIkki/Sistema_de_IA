import AIMessageTemplate from "../../models/AIMessageTemplate";
import AppError from "../../errors/AppError";

interface MessageTemplateData {
  name: string;
  scenario: string;
  message: string;
  isActive?: boolean;
}

export const createAIMessageTemplate = async (
  data: MessageTemplateData
): Promise<AIMessageTemplate> => {
  const template = await AIMessageTemplate.create(data);
  return template;
};

export const listAIMessageTemplates = async (): Promise<AIMessageTemplate[]> => {
  const templates = await AIMessageTemplate.findAll({
    order: [["id", "DESC"]]
  });
  return templates;
};

export const updateAIMessageTemplate = async (
  id: number | string,
  data: MessageTemplateData
): Promise<AIMessageTemplate> => {
  const template = await AIMessageTemplate.findByPk(id);
  if (!template) {
    throw new AppError("Message template not found", 404);
  }
  await template.update(data);
  return template;
};

export const deleteAIMessageTemplate = async (
  id: number | string
): Promise<void> => {
  const template = await AIMessageTemplate.findByPk(id);
  if (!template) {
    throw new AppError("Message template not found", 404);
  }
  await template.destroy();
};
