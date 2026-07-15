import Ticket from "../../models/Ticket";
import AIConversationState from "../../models/AIConversationState";
import { getAIConfig } from "./AIConfigService";
import UpdateTicketService from "../TicketServices/UpdateTicketService";
import CreateMessageService from "../MessageServices/CreateMessageService";
import SendWhatsAppMessage from "../WbotServices/SendWhatsAppMessage";
import User from "../../models/User";

export const transferToHuman = async (
  ticket: Ticket,
  reason: string,
  state: AIConversationState,
  adminOnly: boolean = false
): Promise<void> => {
  const config = await getAIConfig();
  
  let queueId = config.transferQueueId || undefined; // If undefined, goes to general
  let userId: number | undefined = undefined;
  let status = "pending";

  if (adminOnly) {
    const admin = await User.findOne({ where: { profile: "admin" } });
    if (admin) {
      userId = admin.id;
      status = "open";
      queueId = undefined; // Force it out of normal queues if assigning directly
    }
  }

  await UpdateTicketService({
    ticketData: { queueId, status, userId },
    ticketId: ticket.id
  });

  // Update conversation state
  await state.update({
    status: "transferred",
    transferReason: reason,
    phase: "transferred"
  });

  // Send transfer message to user if configured
  if (config.transferMessage) {
    const sentMessage = await SendWhatsAppMessage({
      body: config.transferMessage,
      ticket,
      quotedMsg: undefined
    });

    await CreateMessageService({
      messageData: {
        id: sentMessage.id as string,
        ticketId: ticket.id,
        contactId: ticket.contactId,
        body: config.transferMessage,
        fromMe: true,
        read: true,
        mediaType: "chat",
        mediaUrl: "",
        quotedMsgId: undefined
      }
    });
  }

  // Create an internal message or note for the seller with context
  let contextBody = `🤖 *Resumo da IA* 🤖\nMotivo da transferência: ${reason}\n\n`;
  if (state.clientName) contextBody += `Nome: ${state.clientName}\n`;
  if (state.clientCpf) contextBody += `CPF: ${state.clientCpf}\n`;
  if (state.productType) contextBody += `Produto: ${state.productType}\n`;
  if (state.bankResults) {
    contextBody += `\n*Resultados da Consulta:*\n${state.bankResults}\n`;
  }

  // We save this as a message from the system (fromMe = true)
  // Or it could just be an internal message note if the system supports it.
  // For now, we will add it to the ticket chat so the seller sees it.
  await CreateMessageService({
    messageData: {
      id: `system_${new Date().getTime()}`,
      ticketId: ticket.id,
      contactId: ticket.contactId,
      body: contextBody,
      fromMe: true,
      read: true,
      mediaType: "chat",
      mediaUrl: "",
      quotedMsgId: undefined
    }
  });
};
