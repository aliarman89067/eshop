"use client";
import React from "react";
import Link from "next/link";
import useUser from "apps/user-ui/src/hooks/useUser";
import HeaderBottom from "./header-bottom";
import { HeartIcon, SearchIcon, ShoppingBagIcon, UserIcon } from "lucide-react";

const Header = () => {
  const { user, isLoading } = useUser();
  return (
    <div className="w-full bg-white">
      <div className="w-[80%] py-5 m-auto flex items-center justify-between">
        <div>
          <Link href="/">
            <span className="text-2xl font-semibold">Eshop</span>
          </Link>
        </div>
        <div className="w-[50%] relative">
          <input
            type="text"
            placeholder="Search for products..."
            className="w-full px-4 font-poppins font-medium border-2 border-[#3489ff] outline-none h-[55px]"
          />
          <div className="w-[60px] cursor-pointer flex items-center justify-center h-[55px] bg-[#3489ff] absolute top-0 right-0">
            <SearchIcon className="text-white" />
          </div>
        </div>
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
      </div>
      <div className="border-b border-b-slate-200" />
      <HeaderBottom />
    </div>
  );
};

export default Header;
