import express from 'express';
import {
  getProjects,
  createProject,
  getProjectDetails,
  updateProject,
  deleteProject,
  getProjectStats,
} from '../../controllers/v1/projectController.js';
import { validateProjectPayload } from '../../middleware/validateProject.js';

const router = express.Router();

router.route('/')
  .get(getProjects)
  .post(validateProjectPayload, createProject);

// Must be declared before '/:id' so "stats" is not treated as an ObjectId.
router.get('/stats/summary', getProjectStats);

router.route('/:id')
  .get(getProjectDetails)
  .patch(validateProjectPayload, updateProject)
  .delete(deleteProject);

export default router;
