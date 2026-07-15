import cron from "node-cron";
import AIConfig from "../../models/AIConfig";
import Whatsapp from "../../models/Whatsapp";
import Ticket from "../../models/Ticket";
import Message from "../../models/Message";
import { Op } from "sequelize";
import { startOfDay, endOfDay } from "date-fns";
import { whatsappProvider } from "../../providers/WhatsApp";
import { logger } from "../../utils/logger";

export const initDailyCron = () => {
  // Roda todos os dias às 18h
  cron.schedule("0 18 * * *", async () => {
    try {
      const config = await AIConfig.findOne();

      if (!config || !config.dailyNotifications || !config.adminNotificationNumber) {
        return;
      }

      // Encontrar o WhatsApp padrão para enviar a mensagem
      const defaultWhatsapp = await Whatsapp.findOne({ where: { isDefault: true } });
      if (!defaultWhatsapp) {
        logger.error("No default WhatsApp found to send daily notification.");
        return;
      }

      const todayStart = startOfDay(new Date());
      const todayEnd = endOfDay(new Date());

      // Coletar métricas do dia
      const newTicketsCount = await Ticket.count({
        where: {
          createdAt: {
            [Op.between]: [todayStart, todayEnd] as any
          }
        }
      });

      const messagesCount = await Message.count({
        where: {
          createdAt: {
            [Op.between]: [todayStart, todayEnd] as any
          }
        }
      });

      // Se tivéssemos um contador de "Vendas", seria legal.
      // Vamos criar um resumo simples (poderia ser gerado pela IA se integrado à OpenAI/Anthropic,
      // mas vamos mandar um template direto para garantir agilidade).

      const messageBody = `🤖 *Resumo Diário da Assistente IA (${config.assistantName || 'Assistente'})*\n\n` +
                          `📊 *Métricas de Hoje:*\n` +
                          `- Novos Atendimentos: ${newTicketsCount}\n` +
                          `- Mensagens Trocadas: ${messagesCount}\n\n` +
                          `Ótimo trabalho hoje! 🚀`;

      // Enviar a mensagem para o número do admin
      const chatId = `${config.adminNotificationNumber}@c.us`;
      
      await whatsappProvider.sendMessage(
        defaultWhatsapp.id,
        chatId,
        messageBody,
        {}
      );

      logger.info(`Daily notification sent to ${config.adminNotificationNumber}`);

    } catch (error) {
      logger.error(`Error sending daily notification: ${error}`);
    }
  });
};
