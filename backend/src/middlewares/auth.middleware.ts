import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors";

export const isAuthenticated = (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  if (!req.session?.userId) {
    return next(new AppError("Authentication required", 401));
  }
  next();
};
