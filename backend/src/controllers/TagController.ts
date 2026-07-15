import { Request, Response } from "express";
import { getIO } from "../libs/socket";

import CreateTagService from "../services/TagServices/CreateTagService";
import ListTagsService from "../services/TagServices/ListTagsService";
import UpdateTagService from "../services/TagServices/UpdateTagService";
import DeleteTagService from "../services/TagServices/DeleteTagService";
import SyncTagsService from "../services/TagServices/SyncTagsService";

export const index = async (req: Request, res: Response): Promise<Response> => {
  const tags = await ListTagsService();

  return res.status(200).json(tags);
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const { name, color } = req.body;

  const tag = await CreateTagService({
    name,
    color
  });

  const io = getIO();
  io.emit("tag", {
    action: "create",
    tag
  });

  return res.status(200).json(tag);
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { tagId } = req.params;
  const tagData = req.body;

  const tag = await UpdateTagService({ tagData, tagId });

  const io = getIO();
  io.emit("tag", {
    action: "update",
    tag
  });

  return res.status(200).json(tag);
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { tagId } = req.params;

  await DeleteTagService(tagId);

  const io = getIO();
  io.emit("tag", {
    action: "delete",
    tagId
  });

  return res.status(200).json({ message: "Tag deleted" });
};

export const syncTags = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { ticketId } = req.params;
  const { tags } = req.body;

  const ticket = await SyncTagsService({ tags, ticketId: Number(ticketId) });

  const io = getIO();
  io.emit("ticket", {
    action: "update",
    ticket
  });

  return res.status(200).json(ticket);
};
