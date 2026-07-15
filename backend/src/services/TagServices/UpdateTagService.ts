import * as Yup from "yup";
import AppError from "../../errors/AppError";
import Tag from "../../models/Tag";

interface TagData {
  name?: string;
  color?: string;
}

interface Request {
  tagData: TagData;
  tagId: string;
}

const UpdateTagService = async ({
  tagData,
  tagId
}: Request): Promise<Tag> => {
  const tag = await Tag.findByPk(tagId);

  if (!tag) {
    throw new AppError("ERR_NO_TAG_FOUND", 404);
  }

  const schema = Yup.object().shape({
    name: Yup.string().min(3),
    color: Yup.string()
  });

  const { name, color } = tagData;

  try {
    await schema.validate({ name, color });
  } catch (err: any) {
    throw new AppError(err.message);
  }

  await tag.update({
    name,
    color
  });

  await tag.reload();
  return tag;
};

export default UpdateTagService;
