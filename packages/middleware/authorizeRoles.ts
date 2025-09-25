import { AuthError } from "@packages/error-handler";
import { Request, Response, NextFunction } from "express";

export const isSeller = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (req.role !== "seller") {
      return next(new AuthError("Access denied: Seller only"));
    }
    next();
  } catch (error) {
    console.log(error);
    return next(new AuthError("Access denied: user only"));
  }
};
export const isUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (req.role !== "user") {
      return next(new AuthError("Access denied: user only"));
    }
    next();
  } catch (error) {
    console.log(error);
    return next(new AuthError("Access denied: user only"));
  }
};
