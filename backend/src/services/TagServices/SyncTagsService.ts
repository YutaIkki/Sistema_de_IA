import Tag from "../../models/Tag";
import Ticket from "../../models/Ticket";

import ShowTicketService from "../TicketServices/ShowTicketService";
import { triggerSaleNotification } from "../NotificationServices/SaleNotificationService";

interface Request {
  tags: Tag[];
  ticketId: number;
}

const SyncTagsService = async ({
  tags,
  ticketId
}: Request): Promise<Ticket | null> => {
  const ticket = await Ticket.findByPk(ticketId);

  if (!ticket) {
    throw new Error("Ticket not found");
  }

  const tagList = tags.map(t => ({ id: t.id }));
  
  const TicketTag = require("../../models/TicketTag").default;
  await TicketTag.destroy({ where: { ticketId } });

  await ticket.$set("tags", tagList.map(t => t.id));

  const fullTicket = await ShowTicketService(ticketId);

  // Check if there is a "Venda" tag being added
  const dbTags = await Tag.findAll({ where: { id: tagList.map(t => t.id) } });
  const hasSaleTag = dbTags.some(t => t.name.toLowerCase().includes("venda"));

  if (hasSaleTag) {
    await triggerSaleNotification(fullTicket);
  }

  return fullTicket;
};

export default SyncTagsService;
