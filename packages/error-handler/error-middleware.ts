import { NextFunction, Request, Response } from "express";
import { AppError } from ".";

export const errorMiddleware = (
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: "error",
      message: err.message,
      ...(err.details && { details: err.details }),
    });
  }

  // If it's a regular Error object
  if (err instanceof Error) {
    return res.status(500).json({
      status: "error",
      message: err.message || "Something went wrong. Please try again later.",
    });
  }

  // If it's not even an Error
  return res.status(500).json({
    status: "error",
    message: "Something went wrong. Please try again later.",
  });
};
