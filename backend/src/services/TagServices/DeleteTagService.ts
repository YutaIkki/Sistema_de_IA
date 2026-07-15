import AppError from "../../errors/AppError";
import Tag from "../../models/Tag";

const DeleteTagService = async (tagId: string): Promise<void> => {
  const tag = await Tag.findOne({
    where: { id: tagId }
  });

  if (!tag) {
    throw new AppError("ERR_NO_TAG_FOUND", 404);
  }

  await tag.destroy();
};

export default DeleteTagService;
