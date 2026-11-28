
import { getModelForTask } from "../services/modelService.js";

export const handleModelSelection = (req, res) => {
  try {
    const { task } = req.body ?? {};

    if (!["simple", "complex", "default"].includes(task)) {
      return res.status(400).json({
        success: false,
        error: "Invalid task"
      });
    }

    const model = getModelForTask(task);

    return res.status(200).json({
      success: true,
      task,
      selectedModel: model
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
