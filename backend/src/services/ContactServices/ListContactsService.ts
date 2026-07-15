import { Sequelize, Op } from "sequelize";
import Contact from "../../models/Contact";
import Ticket from "../../models/Ticket";
import Tag from "../../models/Tag";
import ContactCustomField from "../../models/ContactCustomField";

interface Request {
  searchParam?: string;
  pageNumber?: string;
  date?: string;
  dateFrom?: string;
  whatsapps?: string;
  queues?: string;
  tags?: string;
  exportContact?: string;
}

interface Response {
  contacts: Contact[];
  count: number;
  hasMore: boolean;
}

const ListContactsService = async ({
  searchParam = "",
  pageNumber = "1",
  date,
  dateFrom,
  whatsapps,
  queues,
  tags,
  exportContact
}: Request): Promise<Response> => {
  let searchCondition: any = [
    {
      name: Sequelize.where(
        Sequelize.fn("LOWER", Sequelize.col("Contact.name")),
        "LIKE",
        `%${searchParam.toLowerCase().trim()}%`
      )
    },
    { number: { [Op.like]: `%${searchParam.toLowerCase().trim()}%` } }
  ];

  if (searchParam) {
    const customFields = await ContactCustomField.findAll({
      where: {
        value: { [Op.like]: `%${searchParam.toLowerCase().trim()}%` }
      },
      attributes: ["contactId"]
    });
    const customFieldContactIds = customFields.map((c: any) => c.contactId);
    if (customFieldContactIds.length > 0) {
      searchCondition.push({ id: { [Op.in]: customFieldContactIds } });
    }
  }

  let whereCondition: any = {
    [Op.or]: searchCondition
  };

  // Filter by Date (Contact creation date)
  if (dateFrom) {
    whereCondition = {
      ...whereCondition,
      createdAt: {
        [Op.gte]: new Date(dateFrom)
      }
    };
  } else if (date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    whereCondition = {
      ...whereCondition,
      createdAt: {
        [Op.between]: [start, end]
      }
    };
  }

  // Filter by Tickets properties (whatsapps, queues, tags)
  if (whatsapps || queues || tags) {
    let ticketWhere: any = {};
    if (whatsapps) {
      ticketWhere.whatsappId = whatsapps;
    }
    if (queues) {
      ticketWhere.queueId = queues;
    }

    let ticketInclude: any = [];
    if (tags) {
      ticketInclude.push({
        model: Tag,
        as: "tags",
        attributes: [],
        required: true,
        where: { id: tags }
      });
    }

    const matchingTickets = await Ticket.findAll({
      where: ticketWhere,
      include: ticketInclude,
      attributes: ["contactId"]
    });

    const contactIds = [...new Set(matchingTickets.map((t: any) => t.contactId))];

    whereCondition = {
      ...whereCondition,
      id: {
        [Op.in]: contactIds.length > 0 ? contactIds : [0]
      }
    };
  }

  const limit = 20;
  const offset = limit * (+pageNumber - 1);

  const queryOptions: any = {
    where: whereCondition,
    order: [["name", "ASC"]],
    include: [{
      model: ContactCustomField,
      as: "extraInfo",
      attributes: ["id", "name", "value"]
    }],
    subQuery: false,
    distinct: true
  };

  // Only apply pagination if it's not an export request
  if (exportContact !== "true") {
    queryOptions.limit = limit;
    queryOptions.offset = offset;
  }

  const { count, rows: contacts } = await Contact.findAndCountAll(queryOptions);

  const hasMore = count > offset + contacts.length;

  return {
    contacts,
    count,
    hasMore
  };
};

export default ListContactsService;
