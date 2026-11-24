import AppError from "../../application/AppError.js";
const ErrorHandlerMiddleware = (err, req, res, next) => {
    const statusCode = err instanceof AppError ? err.statusCode : 500;
    const message = err.message || "Internal Server Error";
    res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
    });
};
export default ErrorHandlerMiddleware;
//# sourceMappingURL=errorHandler.js.map