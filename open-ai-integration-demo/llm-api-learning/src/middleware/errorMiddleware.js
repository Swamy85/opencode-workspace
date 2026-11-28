export const errorMiddleware = (err, req, res, next) => {
    const statusCode = err?.statusCode || err?.status || 500;
    const message = err?.message || "";
    const isJsonParseError =
        statusCode === 400 &&
        (
            err?.type === "entity.parse.failed" ||
            err?.code === "ERR_INVALID_JSON" ||
            err?.name === "SyntaxError" ||
            /JSON|json/i.test(message)
        );

    console.log("Application Error:", JSON.stringify({
        type: err?.type,
        code: err?.code,
        name: err?.name,
        status: err?.status,
        statusCode,
        message: message || String(err)
    }));

    return res.status(statusCode).json({
        success: false,
        error: isJsonParseError ? "Invalid JSON payload" : (err?.isOperational ? err.message : "Internal server error"),
        code: isJsonParseError ? "INVALID_JSON" : (err?.code || "Internal_Error")
    });
};