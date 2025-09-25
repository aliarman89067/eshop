import { Request, Response, NextFunction } from "express";
import prisma from "@packages/libs/prisma";
import { AuthError, ValidationError } from "@packages/error-handler";
import bcrypt from "bcryptjs";
import jwt, { JsonWebTokenError } from "jsonwebtoken";
import { setCookie } from "../utils/sendMail/setCookie";
import Stripe from "stripe";
import {
  checkOPTRestrictions,
  handleForgotPassword,
  sendOTP,
  trackOTPRequest,
  undefinedField,
  validateRegistrationData,
  verifyForgotPasswordOTP,
  verifyOtp,
} from "../utils/auth.helper";

const stripe = new Stripe("123123", {
  apiVersion: "2025-08-27.basil",
});

// Register a new user
export const userRegistration = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    validateRegistrationData(req.body, "user");
    const { name, email } = req.body;
    const existingUser = await prisma.users.findUnique({ where: { email } });
    if (existingUser) {
      return next(new ValidationError("User already exist with this email!"));
    }

    await checkOPTRestrictions(email, next);
    await trackOTPRequest(email, next);
    await sendOTP(name, email, "user-activation-mail");
    res
      .status(200)
      .json({ message: "OTP send to email. Please verify your account." });
  } catch (error) {
    return next(error);
  }
};

// Verify user with OTP
export const verifyUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, otp, password, name } = req.body;
    if (!email || !otp || !password || !name) {
      return next(new ValidationError("All fields are required!"));
    }
    const existingUser = await prisma.users.findUnique({
      where: { email },
    });
    if (existingUser) {
      return next(new ValidationError("User already exist with this email!"));
    }
    await verifyOtp(email, otp, next);
    const hashedPassword = await bcrypt.hash(password, 10);
    await prisma.users.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
    });
    res
      .status(201)
      .json({ success: true, message: "User registered successfully!" });
  } catch (error) {
    return next(error);
  }
};

// Login user
export const loginUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new ValidationError("Email and password required!"));
    }
    const user = await prisma.users.findUnique({ where: { email } });
    if (!user) {
      next(new AuthError("User doesn't exists!"));
      return;
    }
    // Verify Password
    const isMatch = await bcrypt.compare(password, user.password!);
    if (!isMatch) {
      return next(new AuthError("Invalid email or password"));
    }
    res.clearCookie("seller-access-token");
    res.clearCookie("seller-refresh-token");
    // Generate refresh or access token
    const accessToken = jwt.sign(
      { id: user.id, role: "user" },
      process.env.ACCESS_TOKEN_SECRET as string,
      { expiresIn: "15m" }
    );
    const refreshToken = jwt.sign(
      { id: user.id, role: "user" },
      process.env.REFRESH_TOKEN_SECRET as string,
      { expiresIn: "7d" }
    );
    // Store the refresh and access token in an http secure cookie
    setCookie(res, "refresh_token", refreshToken);
    setCookie(res, "access_token", accessToken);

    res.status(200).json({
      message: "Login successfully",
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (error) {
    return next(error);
  }
};
// Refresh token
export const refreshToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const refreshToken =
      req.cookies["refresh_token"] ||
      req.cookies["seller-refresh-token"] ||
      req.headers.authorization?.split(" ")[1];
    if (!refreshToken) {
      new ValidationError("Unauthorized! No refresh token.");
      return;
    }
    const decoded = jwt.verify(
      refreshToken,
      process.env.REFRESH_TOKEN_SECRET!
    ) as { id: string; role: string };
    console.log("Refresh Token data", decoded);
    if (!decoded || !decoded.id) {
      new JsonWebTokenError("Forbidden Invalid refresh token.");
      return;
    }
    let account;
    if (decoded.role === "user") {
      account = await prisma.users.findUnique({
        where: {
          id: decoded.id,
        },
      });
    } else if (decoded.role === "seller") {
      account = await prisma.sellers.findUnique({
        where: {
          id: decoded.id,
        },
        include: {
          shops: true,
        },
      });
    }
    if (!account) {
      new AuthError("Forbidden! user/seller not found.");
      return;
    }
    const accessToken = jwt.sign(
      { id: decoded.id, role: decoded.role },
      process.env.ACCESS_TOKEN_SECRET!,
      { expiresIn: "15m" }
    );
    if (decoded.role === "user") {
      setCookie(res, "access_token", accessToken);
    } else if (decoded.role === "seller") {
      setCookie(res, "seller-access-token", accessToken);
    }
    res.status(201).json({ success: true });
  } catch (error) {
    console.log(error);
    next(error);
  }
};
// Get logged in user
export const getUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = req.user;
    res.status(201).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};
// User forgot password
export const userForgotPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await handleForgotPassword(req, res, next, "user");
};

// Verify forgot password OTP
export const verifyUserForgotPasswordOTP = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await verifyForgotPasswordOTP(req, res, next);
};

// Reset user password
export const resetUserPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, newPassword } = req.body;
    if (!email || !newPassword) {
      throw next(new ValidationError("Email and password are required!"));
    }
    const user = await prisma.users.findUnique({
      where: { email },
    });
    if (!user) {
      throw next(new ValidationError("User not found!"));
    }
    // Check that new password not be the exact same a previous one.
    const isSamePassword = await bcrypt.compare(newPassword, user.password!);
    if (isSamePassword) {
      return next(
        new ValidationError(
          "New password cannot be the same as the old password."
        )
      );
    }
    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.users.update({
      where: {
        email,
      },
      data: {
        password: hashedPassword,
      },
    });
    res.status(200).json({ message: "Password reset successfully done." });
  } catch (error) {
    console.log(error);
    next(error);
  }
};

// Register new seller
export const registerSeller = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    validateRegistrationData(req.body, "seller");
    const { name, email } = req.body;
    const existingSeller = await prisma.sellers.findUnique({
      where: {
        email,
      },
    });
    if (existingSeller) {
      throw new ValidationError("Seller already exist with this email!");
    }
    await checkOPTRestrictions(email, next);
    await trackOTPRequest(email, next);
    await sendOTP(name, email, "seller-activation");

    res
      .status(200)
      .json({ message: "OTP send to email. Please verify your account." });
  } catch (error) {
    next(error);
  }
};
// Login seller
export const loginSeller = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return next(new ValidationError("All fields are required!"));
    }
    const seller = await prisma.sellers.findUnique({
      where: {
        email,
      },
    });
    if (!seller) {
      return next(new ValidationError("Invalid email or password"));
    }
    const isMatch = await bcrypt.compare(password, seller.password);
    if (!isMatch) {
      return next(new ValidationError("Invalid email or password"));
    }
    res.clearCookie("access_token");
    res.clearCookie("refresh_token");
    const accessToken = jwt.sign(
      { id: seller.id, role: "seller" },
      process.env.ACCESS_TOKEN_SECRET!,
      { expiresIn: "15m" }
    );
    const refreshToken = jwt.sign(
      { id: seller.id, role: "seller" },
      process.env.REFRESH_TOKEN_SECRET!,
      { expiresIn: "7d" }
    );

    // Store refresh token and access token
    setCookie(res, "seller-refresh-token", refreshToken);
    setCookie(res, "seller-access-token", accessToken);

    res.status(200).json({
      message: "Login successfully",
      seller: { id: seller.id, email: seller.email, name: seller.name },
    });
  } catch (error) {
    next(error);
  }
};
// Verify seller with OTP
export const verifySeller = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, otp, password, name, phone_number, country } = req.body;
    if (!email || !otp || !password || !name || !phone_number || !country) {
      return next(new ValidationError("All fields are required!"));
    }
    const existingSeller = await prisma.sellers.findUnique({
      where: { email },
    });
    if (existingSeller) {
      return next(new ValidationError("Seller already exist with this email!"));
    }
    await verifyOtp(email, otp, next);
    const hashedPassword = await bcrypt.hash(password, 10);
    const seller = await prisma.sellers.create({
      data: {
        name,
        email,
        password: hashedPassword,
        country,
        phone_number,
      },
    });
    res.status(201).json({
      message: "Seller registered successfully",
      seller,
    });
  } catch (error) {
    next(error);
  }
};
// Get seller
export const getSeller = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const seller = req.seller;
    res.status(200).json({
      success: true,
      seller,
    });
  } catch (error) {
    next(error);
  }
};
// Create a new shop
export const createShop = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { name, bio, address, opening_hours, website, category, sellerId } =
      req.body;
    if (!name || !bio || !address || !sellerId || !opening_hours || !category) {
      return next(
        new ValidationError(
          `All fields are required. Please add ${undefinedField({
            name,
            bio,
            address,
            sellerId,
            opening_hours,
            category,
          })}`
        )
      );
    }
    const shopData: any = {
      name,
      bio,
      address,
      opening_hours,
      category,
      sellerId,
    };
    if (website && website.trim() !== "") {
      shopData.website = website;
    }
    const shop = await prisma.shops.create({
      data: {
        ...shopData,
      },
    });
    res.status(201).json({ success: true, shop });
  } catch (error) {
    next(error);
  }
};

// Create stripe connect account link for seller
export const createStripeConnectLink = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { sellerId } = req.body;
    if (!sellerId) {
      return next(new ValidationError("Seller Id is required!"));
    }
    const seller = await prisma.sellers.findUnique({ where: { id: sellerId } });
    if (!seller) {
      return next(new ValidationError("Seller is not available with this ID!"));
    }
    const account = await stripe.accounts.create({
      type: "express",
      email: seller.email,
      country: "US",
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
    });
    await prisma.sellers.update({
      where: { id: sellerId },
      data: {
        stripeId: account.id,
      },
    });
    const accountLink = await stripe.accountLinks.create({
      account: account.id,
      refresh_url: "http://localhost:3000/success",
      return_url: "http://localhost:3000/success",
      type: "account_onboarding",
    });
    res.status(201).json({ url: accountLink.url });
  } catch (error) {
    console.log(error);
    next(error);
  }
};
