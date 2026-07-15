import * as Yup from "yup";
import AppError from "../../errors/AppError";
import Tag from "../../models/Tag";

interface Request {
  name: string;
  color: string;
}

const CreateTagService = async ({
  name,
  color
}: Request): Promise<Tag> => {
  const schema = Yup.object().shape({
    name: Yup.string().required().min(3),
    color: Yup.string().required()
  });

  try {
    await schema.validate({ name, color });
  } catch (err: any) {
    throw new AppError(err.message);
  }

  const [tag, created] = await Tag.findOrCreate({
    where: { name },
    defaults: { name, color }
  });

  if (!created) {
    throw new AppError("ERR_TAG_DUPLICATED");
  }

  return tag;
};

export default CreateTagService;
