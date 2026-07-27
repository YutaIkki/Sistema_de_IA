import { Op, fn, where, col, Filterable, Includeable, Sequelize } from "sequelize";
import { startOfDay, endOfDay, parseISO } from "date-fns";

import Ticket from "../../models/Ticket";
import Contact from "../../models/Contact";
import Message from "../../models/Message";
import Queue from "../../models/Queue";
import ShowUserService from "../UserServices/ShowUserService";
import Whatsapp from "../../models/Whatsapp";
import Tag from "../../models/Tag";

interface Request {
  searchParam?: string;
  pageNumber?: string;
  status?: string;
  date?: string;
  dateFrom?: string;
  showAll?: string;
  userId: string;
  withUnreadMessages?: string;
  queueIds: number[];
  tags?: string;
  users?: string;
  whatsapps?: string;
  queues?: string;
  filterFavorite?: string;
}

interface Response {
  tickets: Ticket[];
  count: number;
  hasMore: boolean;
}

const ListTicketsService = async ({
  searchParam = "",
  pageNumber = "1",
  queueIds,
  status,
  date,
  dateFrom,
  showAll,
  userId,
  withUnreadMessages,
  tags,
  users,
  whatsapps,
  queues,
  filterFavorite
}: Request): Promise<Response> => {
  let whereCondition: Filterable["where"] = {
    [Op.or]: [{ userId }, { status: "pending" }],
    queueId: { [Op.or]: [queueIds, null] }
  };
  let includeCondition: Includeable[];

  if (filterFavorite === "true") {
    whereCondition = {
      ...whereCondition,
      contactId: {
        [Op.in]: Sequelize.literal(`(
          SELECT id
          FROM Contacts
          WHERE isFavorite = 1
        )`)
      }
    };
  }

  includeCondition = [
    {
      model: Contact,
      as: "contact",
      attributes: ["id", "name", "number", "profilePicUrl", "isFavorite"]
    },
    {
      model: Queue,
      as: "queue",
      attributes: ["id", "name", "color"]
    },
    {
      model: Whatsapp,
      as: "whatsapp",
      attributes: ["name"]
    },
    {
      model: Tag,
      as: "tags",
      attributes: ["id", "name", "color"],
      through: { attributes: [] }
    }
  ];

  if (tags) {
    whereCondition = {
      ...whereCondition,
      id: {
        [Op.in]: Sequelize.literal(`(
          SELECT \`ticketId\`
          FROM \`TicketTags\`
          WHERE \`tagId\` = ${tags}
        )`)
      }
    };
  }

  if (showAll === "true") {
    whereCondition = {
      ...whereCondition,
      queueId: { [Op.or]: [queueIds, null] }
    };
  }

  if (status) {
    whereCondition = {
      ...whereCondition,
      status
    };
  }

  if (users) {
    whereCondition = { ...whereCondition, userId: users };
  }

  if (whatsapps) {
    whereCondition = { ...whereCondition, whatsappId: whatsapps };
  }

  if (queues) {
    whereCondition = { ...whereCondition, queueId: queues };
  }

  if (searchParam) {
    const sanitizedSearchParam = searchParam.toLocaleLowerCase().trim();

    includeCondition = [
      ...includeCondition,
      {
        model: Message,
        as: "messages",
        attributes: ["id", "body"],
        where: {
          body: where(
            fn("LOWER", col("messages.body")),
            "LIKE",
            `%${sanitizedSearchParam}%`
          )
        },
        required: false,
        duplicating: false
      }
    ];

    whereCondition = {
      ...whereCondition,
      [Op.or]: [
        {
          "$contact.name$": where(
            fn("LOWER", col("contact.name")),
            "LIKE",
            `%${sanitizedSearchParam}%`
          )
        },
        { "$contact.number$": { [Op.like]: `%${sanitizedSearchParam}%` } },
        {
          "$messages.body$": where(
            fn("LOWER", col("messages.body")),
            "LIKE",
            `%${sanitizedSearchParam}%`
          )
        }
      ]
    };
  }

  if (dateFrom) {
    whereCondition = {
      ...whereCondition,
      updatedAt: {
        [Op.gte]: startOfDay(parseISO(dateFrom))
      }
    };
  } else if (date) {
    whereCondition = {
      ...whereCondition,
      updatedAt: {
        [Op.between]: [+startOfDay(parseISO(date)), +endOfDay(parseISO(date))] as any
      }
    };
  }

  if (withUnreadMessages === "true") {
    const user = await ShowUserService(userId);
    const userQueueIds = user.queues.map(queue => queue.id);

    whereCondition = {
      ...whereCondition,
      [Op.or]: [{ userId }, { status: "pending" }],
      queueId: { [Op.or]: [userQueueIds, null] },
      unreadMessages: { [Op.gt]: 0 }
    };
  }

  const limit = 40;
  const offset = limit * (+pageNumber - 1);

  const { count, rows: tickets } = await Ticket.findAndCountAll({
    where: whereCondition,
    include: includeCondition,
    distinct: true,
    limit,
    offset,
    order: [["updatedAt", "DESC"]],
    subQuery: false
  });

  const hasMore = count > offset + tickets.length;

  return {
    tickets,
    count,
    hasMore
  };
};

export default ListTicketsService;
