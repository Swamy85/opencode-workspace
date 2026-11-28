export const authenticateAPI = (req, res, next) => {

    const authHeader = req.headers.authorization;

    console.log("Authorization header received:", Boolean(authHeader));

    if (!authHeader) {
        return res.status(401).json({
            success: false,
            error: "Authorization header is missing"
        });
    }

    const parts = authHeader.trim().split(/\s+/);

    const scheme = parts[0];
    const token = parts[1];

    if (
        scheme?.toLowerCase() !== "bearer" ||
        !token ||
        parts.length !== 2
    ) {
        return res.status(401).json({
            success: false,
            error: "Invalid authorization format"
        });
    }

    if (token !== process.env.APP_API_KEY) {
        return res.status(401).json({
            success: false,
            error: "Invalid API key"
        });
    }

    console.log("Authentication successful!");

    next();
};