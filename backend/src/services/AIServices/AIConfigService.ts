import AIConfig from "../../models/AIConfig";
import AppError from "../../errors/AppError";

interface AIConfigData {
  enabled?: boolean;
  apiKey?: string;
  model?: string;
  temperature?: number;
  systemPrompt?: string;
  maxMessagesBeforeTransfer?: number;
  maxMinutesBeforeTransfer?: number;
  transferQueueId?: number;
  transferMessage?: string;
  humanRequestKeywords?: string;
  greetingMessage?: string;
  responseDelaySeconds?: number;
  lemittiUrl?: string;
  lemittiEmail?: string;
  lemittiPassword?: string;
  firstMessageModel?: string;
  maxBankSwitchTime?: number;
  maxAuthWaitTime?: number;
  companyName?: string;
  website?: string;
  cnpj?: string;
  yearsInBusiness?: string;
  state?: string;
  city?: string;
  assistantName?: string;
  dailyNotifications?: boolean;
  saleNotifications?: boolean;
  adminNotificationNumber?: string;
  overflowNumber?: string;
  leadQualificationEnabled?: boolean;
  leadQualificationFollowUp?: boolean;
  leadQualificationMessage?: string;
  paymentSuccessMessage?: string;
  cardShowCompanyName?: boolean;
  cardCustomLogo?: boolean;
  cardLogoUrl?: string;
  cardTitle?: string;
  cardSubtitle?: string;
  cardBadgeLabel?: string;
  cardShowIndicators?: boolean;
  cardIndicator1?: string;
  cardIndicator2?: string;
  cardIndicator3?: string;
  cardCtaTitle?: string;
  cardCtaSubtitle?: string;
  cardCtaTextBelow?: string;
  cardFooterText?: string;
  cardShowValidUntil?: boolean;
  cardShowGeneratedAt?: boolean;
  cardValidDays?: number;
}

export const getAIConfig = async (): Promise<AIConfig> => {
  let config = await AIConfig.findOne();
  if (!config) {
    config = await AIConfig.create({} as any);
  }
  return config;
};

export const updateAIConfig = async (
  configData: AIConfigData
): Promise<AIConfig> => {
  let config = await AIConfig.findOne();
  
  if (!config) {
    config = await AIConfig.create(configData as any);
  } else {
    await config.update(configData);
  }
  
  return config;
};
