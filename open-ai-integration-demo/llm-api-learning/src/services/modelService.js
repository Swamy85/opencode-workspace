
import { selectModel } from "../config/modelConfig.js";

export const getModelForTask = (task) => {
  const model = selectModel(task);

  if (!model) {
    throw new Error(`No model configured for task: ${task}`);
  }

  return model;
};
