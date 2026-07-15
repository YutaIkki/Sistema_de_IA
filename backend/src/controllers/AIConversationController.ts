import { Request, Response } from "express";
import AIConversationState from "../models/AIConversationState";
import Ticket from "../models/Ticket";

export const index = async (req: Request, res: Response): Promise<Response> => {
  const states = await AIConversationState.findAll({
    include: [{ model: Ticket, as: "ticket" }],
    order: [["updatedAt", "DESC"]]
  });
  return res.status(200).json(states);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const { ticketId } = req.params;
  const state = await AIConversationState.findOne({
    where: { ticketId },
    include: [{ model: Ticket, as: "ticket" }]
  });
  return res.status(200).json(state);
};
