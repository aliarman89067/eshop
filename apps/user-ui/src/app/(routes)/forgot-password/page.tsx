"use client";
import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import toast from "react-hot-toast";

type FormData = {
  email: string;
  password: string;
};

const ForgotPassword = () => {
  const [step, setStep] = useState<"email" | "otp" | "reset">("email");
  const [userEmail, setUserEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [canResend, setCanResend] = useState(false);
  const [timer, setTimer] = useState(60);
  const [serverError, setServerError] = useState("");
  const inputRef = useRef<HTMLInputElement[]>([]);

  const router = useRouter();

  const requestOtpMutation = useMutation({
    mutationFn: async ({ email }: { email: string }) => {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_SERVER_URI}/api/forgot-password-user`,
        { email }
      );
      return response.data;
    },
    onSuccess: (_, { email }) => {
      setUserEmail(email);
      setStep("otp");
      setServerError("");
      setCanResend(false);
      startResendTimer();
    },
    onError: (error: any) => {
      const errorMessage =
        error.response.data.message ||
        "Something went wrong. Please try again later.";
      setServerError(errorMessage);
    },
  });

  const verifyOTPMutation = useMutation({
    mutationFn: async () => {
      if (!userEmail) return;
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_SERVER_URI}/api/verify-forgot-password-user`,
        { email: userEmail, otp: otp.join("") }
      );
      return response.data;
    },
    onSuccess: () => {
      setStep("reset");
      setServerError("");
    },
    onError: (error: any) => {
      const errorMessage =
        error.response.data.message ||
        "Something went wrong. Please try again later.";
      setServerError(errorMessage);
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: async ({ password }: { password: string }) => {
      if (!password || !userEmail) return;
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_SERVER_URI}/api/reset-password-user`,
        {
          email: userEmail,
          newPassword: password,
        }
      );
      return response.data;
    },
    onSuccess: () => {
      setStep("email");
      setServerError("");
      toast.success(
        "Password reset successfully. Please login with your new password"
      );
      router.push("/login");
    },
    onError: (error: any) => {
      const errorMessage =
        error.response.data.message ||
        "Something went wrong. Please try again later.";
      setServerError(errorMessage);
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>();

  const startResendTimer = () => {
    const intervalId = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(intervalId);
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleOTPChange = (index: number, value: string) => {
    if (!/^[0-9]?$/.test(value)) return;
    console.log(index);
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < inputRef.current.length - 1) {
      inputRef.current[index + 1].focus();
    }
  };

  const handleOTPKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRef.current[index - 1].focus();
    }
  };

  const onSubmitEmail = async ({ email }: { email: string }) => {
    requestOtpMutation.mutate({ email });
  };
  const onSubmitPassword = async (data: FormData) => {
    resetPasswordMutation.mutate({ password: data.password });
  };

  return (
    <div className="w-full py-16 h-auto bg-[#f1f1f1]">
      <h1 className="text-4xl font-poppins font-semibold text-center">
        Forgot Password
      </h1>
      <p className="text-lg font-poppins font-medium py-3 text-[#00000099] text-center">
        Home . Forgot Password
      </p>
      <div className="w-full flex justify-center">
        <div className="md:w-[480px] p-8 bg-white shadow rounded-lg">
          {step === "email" && (
            <>
              <h3 className="text-3xl font-semibold text-center mb-2">
                Login to Eshop
              </h3>
              <p className="text-center text-gray-500 mb-4">
                Go back to?{" "}
                <Link href="/login" className="text-blue-500">
                  Login
                </Link>
              </p>
              <form onSubmit={handleSubmit(onSubmitEmail)}>
                <label className="block text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  placeholder="johndoe@gmail.com..."
                  className="w-full py-2 px-4 border border-gray-300 outline-0 rounded-sm mb-1"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Invalid email address.",
                    },
                  })}
                />
                {errors.email && (
                  <p className="text-red-500 text-sm">
                    {String(errors.email.message)}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={requestOtpMutation.isPending}
                  className="w-full text-lg mt-4 cursor-pointer bg-black text-white py-2 rounded-lg"
                >
                  {requestOtpMutation.isPending ? "Sending OTP..." : "Send OTP"}
                </button>
                {serverError && (
                  <p className="text-red-500 text-sm">{String(serverError)}</p>
                )}
              </form>
            </>
          )}
          {step === "otp" && (
            <div>
              <h3 className="text-xl font-semibold text-center mb-4">
                Enter OTP
              </h3>
              <div className="flex justify-center gap-6">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    type="text"
                    ref={(el) => {
                      if (el) inputRef.current[index] = el;
                    }}
                    maxLength={1}
                    className="w-12 h-12 text-center border border-gray-300 outline-none rounded-sm"
                    value={digit}
                    onChange={(e) => handleOTPChange(index, e.target.value)}
                    onKeyDown={(e) => handleOTPKeyDown(index, e)}
                  />
                ))}
              </div>
              <button
                disabled={verifyOTPMutation.isPending}
                onClick={() => verifyOTPMutation.mutate()}
                className="w-full mt-4 text-lg cursor-pointer bg-blue-500 text-white py-2 rounded-lg"
              >
                {verifyOTPMutation.isPending
                  ? "Verifying OTP..."
                  : "Verify OTP"}
              </button>
              <p className="text-center text-sm mt-4">
                {canResend ? (
                  <button
                    onClick={() =>
                      requestOtpMutation.mutate({ email: userEmail })
                    }
                    className="text-blue-500 cursor-pointer mt-4"
                  >
                    Resend OTP
                  </button>
                ) : (
                  <p className="mt-4">{`Resend OTP in ${timer}s`}</p>
                )}
              </p>
              {serverError && (
                <p className="text-red-500 text-sm mt-2">{serverError}</p>
              )}
            </div>
          )}
          {step === "reset" && (
            <>
              <h3 className="text-xl font-semibold text-center mb-4">
                <form onSubmit={handleSubmit(onSubmitPassword)}>
                  <label className="block text-gray-700 mb-1">Email</label>
                  <input
                    type={"text"}
                    placeholder="*******"
                    className="w-full py-2 px-4 border border-gray-300 outline-0 rounded-sm mb-1"
                    {...register("password", {
                      required: "Password is required",
                      minLength: {
                        value: 6,
                        message: "Password must be atleast 6 characters long.",
                      },
                    })}
                  />
                  <button
                    type="submit"
                    disabled={resetPasswordMutation.isPending}
                    className="w-full mt-4 text-lg cursor-pointer bg-blue-500 text-white py-2 rounded-lg"
                  >
                    {resetPasswordMutation.isPending
                      ? "Resetting..."
                      : "Reset Password"}
                  </button>
                  {errors.password && (
                    <p className="text-red-500 mt-2 text-sm">
                      {String(errors.password.message)}
                    </p>
                  )}
                  {serverError && (
                    <p className="text-red-500 mt-2 text-sm">
                      {String(serverError)}
                    </p>
                  )}
                </form>
              </h3>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
