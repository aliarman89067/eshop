"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { NAV_ITEMS } from "apps/user-ui/src/configs/constants";
import {
  AlignLeftIcon,
  ChevronDownIcon,
  HeartIcon,
  ShoppingBagIcon,
  UserIcon,
} from "lucide-react";
import useUser from "apps/user-ui/src/hooks/useUser";

const HeaderBottom = () => {
  const [show, setShow] = useState(false);
  const [isSticky, setIsSticky] = useState(false);
  const { user, isLoading } = useUser();

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      if (y > 100) {
        setIsSticky(true);
      } else {
        setIsSticky(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);
  console.log(isSticky);
  return (
    <div
      className={`w-full transition-all duration-300 ${
        isSticky ? "fixed top-0 left-0 z-[100] bg-white shadow-lg" : "relative"
      }`}
    >
      <div
        className={`w-[80%] relative m-auto flex items-center justify-between ${
          isSticky ? "py-3" : "py-0"
        }`}
      >
        {/* All Dropdowns */}
        <div
          className={`w-[260px] ${
            isSticky && "-mb-2"
          } cursor-pointer flex items-center justify-between px-5 h-[50px] bg-[#3489ff]`}
          onClick={() => setShow(!show)}
        >
          <div className="flex items-center gap-2">
            <AlignLeftIcon className="text-white" />
            <span className="text-white font-medium">All Departments</span>
          </div>
          <ChevronDownIcon className="text-white" />
        </div>
        {show && (
          <div
            className={`absolute left-0 ${
              isSticky ? "top-[70px]" : "top-[50px]"
            } w-[260px] h-[400px] bg-[#f5f5f5]`}
          ></div>
        )}
        {/* Navigation Links */}
        <div className="flex items-center">
          {NAV_ITEMS.map((item, index) => (
            <Link
              key={index}
              href={item.href}
              className="px-5 font-medium text-lg"
            >
              {item.title}
            </Link>
          ))}
        </div>
        <div>
          {isSticky && (
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-2">
                {!isLoading && user ? (
                  <>
                    <Link
                      href="/profile"
                      className="w-[50px] h-[50px] flex items-center justify-center border-2 border-gray-200 rounded-full"
                    >
                      <UserIcon />
                    </Link>
                    <Link href="/profile">
                      <span className="block font-medium">Hello,</span>
                      <span className="block font-medium">
                        {user.name.split(" ")[0]}
                      </span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="w-[50px] h-[50px] flex items-center justify-center border-2 border-gray-200 rounded-full"
                    >
                      <UserIcon className="size-8" />
                    </Link>
                    <Link href="/login">
                      <span className="block font-medium">Hello,</span>
                      <span className="block font-medium">
                        {isLoading ? "..." : "Sign in"}
                      </span>
                    </Link>
                  </>
                )}
              </div>
              <div className="flex items-center gap-5">
                <Link href="/wishlist" className="relative">
                  <HeartIcon />
                  <div className="w-5 h-5 border-2 border-white bg-red-500 rounded-full flex items-center justify-center absolute top-[-7px] right-[-7px]">
                    <span className="text-white font-medium text-sm">0</span>
                  </div>
                </Link>
                <Link href="/cart" className="relative">
                  <ShoppingBagIcon />
                  <div className="w-5 h-5 border-2 border-white bg-red-500 rounded-full flex items-center justify-center absolute top-[-7px] right-[-7px]">
                    <span className="text-white font-medium text-sm">0</span>
                  </div>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HeaderBottom;
