import * as projectService from '../../services/projectService.js';

export const getProjects = async (req, res) => {
  const data = await projectService.fetchAllProjects(req.query);
  res.status(200).json({ success: true, ...data });
};

export const createProject = async (req, res) => {
  const newProject = await projectService.createNewProject(req.body);
  res.status(201).json({ success: true, data: newProject });
};

export const getProjectDetails = async (req, res) => {
  const project = await projectService.fetchProjectById(req.params.id);
  res.status(200).json({ success: true, data: project });
};

export const updateProject = async (req, res) => {
  const project = await projectService.updateProject(req.params.id, req.body);
  res.status(200).json({ success: true, data: project });
};

export const deleteProject = async (req, res) => {
  await projectService.deleteProject(req.params.id);
  res.status(200).json({ success: true, message: 'Project deleted successfully' });
};

export const getProjectStats = async (req, res) => {
  const stats = await projectService.fetchProjectStats();
  res.status(200).json({ success: true, data: stats });
};
