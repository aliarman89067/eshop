import crypto from "crypto";
import { ValidationError } from "@packages/error-handler";
import { Request, Response, NextFunction } from "express";
import redis from "@packages/libs/redis";
import { sendEmail } from "./sendMail";
import prisma from "@packages/libs/prisma";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateRegistrationData = (
  data: any,
  userType: "user" | "seller"
) => {
  const { name, email, password, phone_number, country } = data;
  if (
    !name ||
    !email ||
    !password ||
    (userType === "seller" && (!phone_number || !country))
  ) {
    throw new ValidationError("Missing required fields!");
  }
  if (!emailRegex.test(email)) {
    throw new ValidationError("Invalid email format");
  }
};

export const checkOPTRestrictions = async (
  email: string,
  next: NextFunction
) => {
  if (await redis.get(`otp_lock:${email}`)) {
    throw new ValidationError(
      "Account locked due to multiple failed attempts!. Try again after 30 minutes."
    );
  }
  if (await redis.get(`otp_spam_lock:${email}`)) {
    throw new ValidationError(
      "Too many OTP requests. Please wait 1 hour before requesting again!"
    );
  }
  if (await redis.get(`otp_cooldown:${email}`)) {
    throw new ValidationError(
      "Please wait 1 minute before requesting a new OTP!."
    );
  }
};

export const sendOTP = async (
  name: string,
  email: string,
  template: string
) => {
  const otp = crypto.randomInt(1000, 9999).toString();
  await sendEmail(email, "Verify Your Email", template, { name, otp });
  await redis.set(`otp:${email}`, otp, "EX", 300);
  await redis.set(`otp_cooldown:${email}`, "true", "EX", 60);
};

export const trackOTPRequest = async (email: string, next: NextFunction) => {
  const otpRequestKey = `otp_request_count:${email}`;
  let otpRequest = parseInt((await redis.get(otpRequestKey)) || "0");
  if (otpRequest > 2) {
    await redis.set(`otp_spam_lock:${email}`, "locked", "EX", 3600);
    throw new ValidationError(
      "Too many OTP request please wait 1 hour before requesting again."
    );
  }
  await redis.set(otpRequestKey, otpRequest + 1, "EX", 3600);
};

export const verifyOtp = async (
  email: string,
  otp: string,
  next: NextFunction
) => {
  const storedOTP = await redis.get(`otp:${email}`);
  if (!storedOTP) {
    throw new ValidationError("Invalid or expired OTP!");
  }
  const failedAttemptsKey = `otp-attempts:${email}`;
  const failedAttempts = parseInt((await redis.get(failedAttemptsKey)) || "0");
  if (storedOTP !== otp) {
    if (failedAttempts > 2) {
      await redis.set(`otp_lock:${email}`, "Locked", "EX", 1800); //Lock for 30 minutes
      await redis.del(`otp:${email}`, failedAttemptsKey);
      throw new ValidationError(
        "Too many failed attempts. Your account is locked for 30 minutes"
      );
    }
    await redis.set(failedAttemptsKey, failedAttempts + 1, "EX", 300);
    throw new ValidationError(
      `Incorrect OTP. ${3 - failedAttempts} attempts Left`
    );
  }
  await redis.del(`otp:${email}`, failedAttemptsKey);
};

export const handleForgotPassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
  userType: "user" | "seller"
) => {
  try {
    const { email } = req.body;
    if (!email) throw new ValidationError("Email is required!");
    // Find user/seller in db
    const user =
      userType === "user"
        ? await prisma.users.findUnique({ where: { email } })
        : await prisma.sellers.findUnique({ where: { email } });
    if (!user) {
      throw new ValidationError(`${userType} not found!`);
    }
    // Check OTP restrictions
    await checkOPTRestrictions(email, next);
    await trackOTPRequest(email, next);
    // Generate OTP and send OTP
    await sendOTP(
      user.name,
      email,
      userType === "user"
        ? "forgot-password-user-mail"
        : "forgot-password-seller-mail"
    );
    res
      .status(200)
      .json({ message: "OTP send to email. Please verify your account." });
  } catch (error) {
    console.log(error);
    next(error);
  }
};

export const verifyForgotPasswordOTP = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      throw new ValidationError("Email and OTP are required!");
    }
    await verifyOtp(email, otp, next);
    res
      .status(200)
      .json({ message: "OTP verified. You can now reset your password" });
  } catch (error) {}
};

export const undefinedField = (data: Record<string, any>) => {
  let emptyFieldKey = "";
  Object.entries(data).map(([key, value]) => {
    if (!value && !emptyFieldKey) {
      emptyFieldKey = key;
      return;
    }
  });
  return emptyFieldKey;
};
