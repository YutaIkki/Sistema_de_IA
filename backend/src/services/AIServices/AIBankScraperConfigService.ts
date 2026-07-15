import AIBankScraperConfig from "../../models/AIBankScraperConfig";

interface ScraperConfigData {
  loginUrl?: string;
  username?: string;
  password?: string;
  consultaFgtsPath?: string;
  consultaCltPath?: string;
  isActive?: boolean;
}

export const getAIBankScraperConfig = async (): Promise<AIBankScraperConfig> => {
  let config = await AIBankScraperConfig.findOne();
  if (!config) {
    config = await AIBankScraperConfig.create({
      loginUrl: "https://multitech.consigtechpromotora.com/",
      username: "Gabriel",
      password: "Tech@2026",
      consultaFgtsPath: "/consulta/fgts", // we'll need to figure out exact paths later or let the scraper just click menus
      consultaCltPath: "/consulta/clt"
    });
  }
  return config;
};

export const updateAIBankScraperConfig = async (
  configData: ScraperConfigData
): Promise<AIBankScraperConfig> => {
  let config = await AIBankScraperConfig.findOne();
  
  if (!config) {
    config = await AIBankScraperConfig.create(configData);
  } else {
    await config.update(configData);
  }
  
  return config;
};
