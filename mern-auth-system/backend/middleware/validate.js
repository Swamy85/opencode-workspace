// Express middleware generator to parse incoming bodies against a Zod schema
export const validate = (schema) => async (req, res, next) => {
  try {
    const parsed = await schema.parseAsync(req.body);
    req.body = parsed; // Replace raw body with validated/sanitized payload
    next();
  } catch (error) {
    // Format error array output (Zod v4 exposes issues)
    const formattedErrors = (error.issues ?? error.errors ?? []).map((err) => ({
      field: (err.path ?? []).join('.'),
      message: err.message
    }));

    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: formattedErrors
    });
  }
};