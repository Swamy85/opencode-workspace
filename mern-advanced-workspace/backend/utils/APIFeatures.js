// backend/utils/APIFeatures.js
const SORTABLE_FIELDS = ['createdAt', 'updatedAt', 'budget', 'progress', 'title', 'dueDate'];
const RESERVED_FIELDS = ['page', 'sort', 'limit', 'fields', 'q', 'search', 'minBudget', 'maxBudget', 'tags'];

export class APIFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString || {};
  }

  filter() {
    const queryObj = { ...this.queryString };
    RESERVED_FIELDS.forEach((field) => delete queryObj[field]);

    // Format operators (gte, gt, lte, lt)
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, (match) => `$${match}`);
    const parsedQuery = JSON.parse(queryStr);

    // 1. Text / term search across title, description, owner and tags
    const term = (this.queryString.q || this.queryString.search || '').trim();
    if (term) {
      const searchRegex = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      parsedQuery.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { owner: searchRegex },
        { tags: searchRegex },
      ];
    }

    // 2. Budget range filters
    const minBudget = Number(this.queryString.minBudget);
    const maxBudget = Number(this.queryString.maxBudget);
    if (Number.isFinite(minBudget) || Number.isFinite(maxBudget)) {
      parsedQuery.budget = {
        ...(Number.isFinite(minBudget) ? { $gte: minBudget } : {}),
        ...(Number.isFinite(maxBudget) ? { $lte: maxBudget } : {}),
      };
    }

    // 3. Tags (?tags=react,node)
    if (this.queryString.tags) {
      const tags = String(this.queryString.tags)
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean);
      if (tags.length) parsedQuery.tags = { $in: tags };
    }

    // Explicit scalar filters are already in parsedQuery (category, status, priority, owner).
    this.query = this.query.find(parsedQuery);
    return this;
  }

  sort() {
    if (this.queryString.sort) {
      const sortBy = String(this.queryString.sort)
        .split(',')
        .map((field) => field.trim())
        .filter((field) => field)
        .filter((field) => SORTABLE_FIELDS.includes(field.replace(/^-/, '')))
        .join(' ');

      this.query = this.query.sort(sortBy || '-createdAt');
    } else {
      this.query = this.query.sort('-createdAt');
    }
    return this;
  }

  limitFields() {
    if (this.queryString.fields) {
      const fields = this.queryString.fields.split(',').join(' ');
      this.query = this.query.select(fields);
    } else {
      this.query = this.query.select('-__v');
    }
    return this;
  }

  getPagination() {
    const page = Math.max(1, parseInt(this.queryString.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(this.queryString.limit, 10) || 20));
    return { page, limit };
  }

  paginate() {
    const { page, limit } = this.getPagination();
    this.query = this.query.skip((page - 1) * limit).limit(limit);
    return this;
  }
}
