import AIConfig from "../../models/AIConfig";
import Whatsapp from "../../models/Whatsapp";
import Ticket from "../../models/Ticket";
import { whatsappProvider } from "../../providers/WhatsApp";
import { getIO } from "../../libs/socket";
import { logger } from "../../utils/logger";

export const triggerSaleNotification = async (ticket: Ticket) => {
  try {
    const config = await AIConfig.findOne();

    if (!config || !config.saleNotifications) {
      return;
    }

    // Alerta no navegador (WebSocket)
    const io = getIO();
    io.emit("saleNotification", {
      action: "sale",
      message: `Temos uma nova Venda Registrada no ticket do(a) cliente ${ticket.contact?.name || "Desconhecido"}! 🎉`
    });

    // Envio no WhatsApp do Admin
    if (!config.adminNotificationNumber) {
      return;
    }

    const defaultWhatsapp = await Whatsapp.findOne({ where: { isDefault: true } });
    if (!defaultWhatsapp) {
      return;
    }

    const messageBody = `💰 *Venda Confirmada!*\n\nUma etiqueta de Venda foi adicionada na conversa com o cliente *${ticket.contact?.name || "Desconhecido"}*.\nParabéns! 🎉`;
    const chatId = `${config.adminNotificationNumber}@c.us`;

    await whatsappProvider.sendMessage(
      defaultWhatsapp.id,
      chatId,
      messageBody,
      {}
    );

    logger.info(`Sale notification sent to ${config.adminNotificationNumber} for ticket ${ticket.id}`);

  } catch (error) {
    logger.error(`Error triggering sale notification: ${error}`);
  }
};
