// Recursively strip MongoDB operators ($) and dotted keys from plain objects.
// express-mongo-sanitize mutates req.query directly, which throws under Express 5
// because req.query is now a read-only getter. This middleware avoids that.
const sanitizeValue = (value) => {
  if (Array.isArray(value)) {
    value.forEach(sanitizeValue);
    return;
  }

  if (!value || typeof value !== 'object') return;

  for (const key of Object.keys(value)) {
    if (key.startsWith('$') || key.includes('.')) {
      delete value[key];
    } else {
      sanitizeValue(value[key]);
    }
  }
};

export const mongoSanitize = (req, res, next) => {
  sanitizeValue(req.body);
  sanitizeValue(req.params);

  // Express 5 exposes req.query as a read-only getter, so replace it with a sanitized copy.
  const safeQuery = { ...req.query };
  sanitizeValue(safeQuery);
  Object.defineProperty(req, 'query', {
    value: safeQuery,
    writable: true,
    configurable: true,
    enumerable: true
  });

  next();
};
