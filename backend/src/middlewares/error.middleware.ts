import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/errors";
import logger from "../utils/logger";

export const errorHandler = (
  err: Error | AppError,
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  if (res.headersSent) {
    return next(err);
  }
  const status = err instanceof AppError ? err.statusCode : 500;
  const message = err.message || "Something went erong";

  logger.error(`[${status}] ${message}`);

  res.status(status).json({ success: false, message });
};
