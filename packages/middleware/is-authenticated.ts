import prisma from "@packages/libs/prisma";
import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

declare global {
  namespace Express {
    interface Request {
      user: any;
      seller: any;
      role: "user" | "seller";
    }
  }
}

export const isAuthenticated = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const token =
      req.cookies["access_token"] ||
      req.cookies["seller-access-token"] ||
      req.headers.authorization?.split(" ")[1];
    if (!token) {
      res.status(401).json({ message: "Unauthorized! No token provided." });
      return;
    }
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET!) as {
      id: string;
      role: "user" | "seller";
    };
    if (!decoded || !decoded.id) {
      return res.status(403).json({ message: "Forbidden! Invalid token." });
    }
    let account;
    if (decoded.role === "user") {
      account = await prisma.users.findUnique({
        where: {
          id: decoded.id,
        },
      });
      req.user = account;
    } else if (decoded.role === "seller") {
      account = await prisma.sellers.findUnique({
        where: {
          id: decoded.id,
        },
        include: {
          shops: true,
        },
      });
      req.seller = account;
    }
    if (!account) {
      return res.status(401).json({ message: "Account not found!" });
    }
    req.role = decoded.role;
    return next();
  } catch (error) {
    console.log("Auth middleware Error ", error);
    res.status(500).json({ message: "Something went wrong!" });
  }
};
