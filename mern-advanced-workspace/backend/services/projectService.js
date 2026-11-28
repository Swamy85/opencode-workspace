import Project from '../models/Project.js';
import Message from '../models/Message.js';
import { APIFeatures } from '../utils/APIFeatures.js';
import { ApiError } from '../utils/ApiError.js';
import { broadcast } from '../sockets/socketRegistry.js';
import { logActivity } from './activityService.js';

export const fetchAllProjects = async (queryString) => {
  const features = new APIFeatures(Project.find(), queryString).filter();
  const filter = features.query.getFilter();
  const { page, limit } = features.getPagination();

  const totalDocs = await Project.countDocuments(filter);

  features.sort().limitFields().paginate();
  const projects = await features.query.lean();

  return {
    projects,
    pagination: {
      totalDocs,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(totalDocs / limit)),
      hasNextPage: page * limit < totalDocs,
      hasPrevPage: page > 1,
    },
  };
};

export const createNewProject = async (projectData) => {
  const project = await Project.create(projectData);

  broadcast('project_created', project.toJSON());
  await logActivity({
    type: 'project_created',
    title: 'Project created',
    message: `"${project.title}" was added to the ${project.category} portfolio.`,
    actor: project.owner,
    meta: { projectId: project._id, category: project.category },
  });

  return project;
};

export const fetchProjectById = async (id) => {
  const project = await Project.findById(id).lean();
  if (!project) throw ApiError.notFound('Project not found');
  return project;
};

export const updateProject = async (id, updates) => {
  const project = await Project.findById(id);
  if (!project) throw ApiError.notFound('Project not found');

  const allowed = [
    'title',
    'description',
    'category',
    'budget',
    'status',
    'priority',
    'progress',
    'owner',
    'teamSize',
    'tags',
    'dueDate',
  ];

  allowed.forEach((field) => {
    if (updates[field] !== undefined) project[field] = updates[field];
  });

  // Business rule: reaching 100% automatically completes the project.
  if (project.progress === 100 && project.status !== 'completed') {
    project.status = 'completed';
  }

  await project.save();

  broadcast('project_updated', project.toJSON());
  await logActivity({
    type: 'project_updated',
    title: 'Project updated',
    message: `"${project.title}" is now ${project.progress}% complete (${project.status}).`,
    actor: project.owner,
    meta: {
      projectId: project._id,
      progress: project.progress,
      status: project.status,
      changedFields: Object.keys(updates || {}),
    },
  });

  return project;
};

export const deleteProject = async (id) => {
  const project = await Project.findByIdAndDelete(id);
  if (!project) throw ApiError.notFound('Project not found');

  // Remove this project's chat history as well.
  await Message.deleteMany({ room: project._id.toString() });

  broadcast('project_deleted', { _id: project._id, title: project.title });
  await logActivity({
    type: 'project_deleted',
    title: 'Project deleted',
    message: `"${project.title}" was removed from the portfolio.`,
    actor: project.owner,
    meta: { projectId: project._id },
  });

  return project;
};

export const fetchProjectStats = async () => {
  const [totals, byCategory, byStatus, byPriority, overdueProjects] = await Promise.all([
    Project.aggregate([
      {
        $group: {
          _id: null,
          totalProjects: { $sum: 1 },
          totalBudget: { $sum: '$budget' },
          avgBudget: { $avg: '$budget' },
          avgProgress: { $avg: '$progress' },
          totalTeam: { $sum: '$teamSize' },
        },
      },
    ]),
    Project.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          budget: { $sum: '$budget' },
          avgProgress: { $avg: '$progress' },
        },
      },
      { $sort: { count: -1 } },
    ]),
    Project.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Project.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Project.countDocuments({
      status: { $ne: 'completed' },
      dueDate: { $lt: new Date() },
    }),
  ]);

  const summary = totals[0] || {
    totalProjects: 0,
    totalBudget: 0,
    avgBudget: 0,
    avgProgress: 0,
    totalTeam: 0,
  };

  const withIds = (rows) =>
    rows.map((row) => ({
      label: row._id,
      count: row.count,
      budget: row.budget ?? 0,
      avgProgress: row.avgProgress ?? 0,
    }));

  return {
    summary: {
      ...summary,
      activeProjects: byStatus.find((s) => s._id === 'active')?.count || 0,
      completedProjects: byStatus.find((s) => s._id === 'completed')?.count || 0,
      overdueProjects,
      avgProgress: Math.round(summary.avgProgress || 0),
      avgBudget: Math.round(summary.avgBudget || 0),
    },
    byCategory: withIds(byCategory),
    byStatus: withIds(byStatus),
    byPriority: withIds(byPriority),
    generatedAt: new Date().toISOString(),
  };
};
