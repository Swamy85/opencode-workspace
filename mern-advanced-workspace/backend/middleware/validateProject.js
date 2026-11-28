import { ApiError } from '../utils/ApiError.js';
import { PROJECT_CATEGORIES, PROJECT_PRIORITIES, PROJECT_STATUSES } from '../models/Project.js';

const isPlainString = (value) => typeof value === 'string' && value.trim().length > 0;

/**
 * Validates project payloads for POST (full) and PATCH (partial) requests.
 */
export const validateProjectPayload = (req, res, next) => {
  try {
    const isUpdate = req.method === 'PATCH' || req.method === 'PUT';
    const body = req.body || {};
    const errors = [];

    const requiredFields = ['title', 'description', 'category', 'budget'];
    if (!isUpdate) {
      requiredFields.forEach((field) => {
        if (body[field] === undefined || body[field] === null || body[field] === '') {
          errors.push(`${field} is required`);
        }
      });
    }

    if (body.title !== undefined && (!isPlainString(body.title) || body.title.trim().length > 120)) {
      errors.push('title must be between 1 and 120 characters');
    }

    if (body.description !== undefined && (!isPlainString(body.description) || body.description.trim().length > 500)) {
      errors.push('description must be between 1 and 500 characters');
    }

    if (body.category !== undefined && !PROJECT_CATEGORIES.includes(body.category)) {
      errors.push(`category must be one of: ${PROJECT_CATEGORIES.join(', ')}`);
    }

    if (body.status !== undefined && !PROJECT_STATUSES.includes(body.status)) {
      errors.push(`status must be one of: ${PROJECT_STATUSES.join(', ')}`);
    }

    if (body.priority !== undefined && !PROJECT_PRIORITIES.includes(body.priority)) {
      errors.push(`priority must be one of: ${PROJECT_PRIORITIES.join(', ')}`);
    }

    if (body.budget !== undefined && (!Number.isFinite(Number(body.budget)) || Number(body.budget) < 0)) {
      errors.push('budget must be a positive number');
    }

    if (body.progress !== undefined) {
      const progress = Number(body.progress);
      if (!Number.isFinite(progress) || progress < 0 || progress > 100) {
        errors.push('progress must be a number between 0 and 100');
      }
    }

    if (body.teamSize !== undefined) {
      const teamSize = Number(body.teamSize);
      if (!Number.isFinite(teamSize) || teamSize < 1 || teamSize > 100) {
        errors.push('teamSize must be a number between 1 and 100');
      }
    }

    if (body.tags !== undefined) {
      if (!Array.isArray(body.tags) || body.tags.some((tag) => typeof tag !== 'string')) {
        errors.push('tags must be an array of strings');
      } else if (body.tags.length > 8) {
        errors.push('a project can have at most 8 tags');
      }
    }

    if (body.dueDate !== undefined && body.dueDate !== null && body.dueDate !== '') {
      if (Number.isNaN(new Date(body.dueDate).getTime())) errors.push('dueDate must be a valid date');
    }

    if (errors.length) {
      return next(ApiError.badRequest(errors.join('. ')));
    }

    return next();
  } catch (err) {
    return next(err);
  }
};
