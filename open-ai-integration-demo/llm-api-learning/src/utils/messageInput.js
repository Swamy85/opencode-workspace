// Fields clients commonly use to send the user's text.
const COMMON_FIELDS = ["message", "prompt", "content", "query"];

/**
 * Read the user message from a request body.
 *
 * `preferredField` is checked first so each endpoint keeps its documented
 * field name while still accepting the aliases used by the other endpoints.
 *
 * Returns the trimmed message, or null when no valid text was provided.
 */
export const readMessage = (req, preferredField = "message") => {
    const body =
        req.body && typeof req.body === "object" ? req.body : {};

    const fields = [
        preferredField,
        ...COMMON_FIELDS.filter(field => field !== preferredField)
    ];

    for (const field of fields) {
        const value = body[field];

        if (typeof value === "string" && value.trim()) {
            return value.trim();
        }
    }

    return null;
};
