"use client";
import React, { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import useSeller from "apps/seller-ui/src/hooks/useSeller";
import useSidebar from "apps/seller-ui/src/hooks/useSidebar";
import { usePathname } from "next/navigation";
import Box from "../box";
import { Sidebar } from "./sidebar.styles";

const SidebarBarWrapper = () => {
  const { activeSidebar, setActiveSidebar } = useSidebar();
  const pathname = usePathname();
  const { seller } = useSeller();

  useEffect(() => {
    setActiveSidebar(pathname);
  }, [pathname, setActiveSidebar]);

  const getIconColor = (route: string) =>
    activeSidebar === route ? "#0085ff" : "#969696";
  console.log(seller);
  return (
    <Box
      css={{
        height: "100vh",
        zIndex: 202,
        position: "sticky",
        padding: "8px",
        top: "0",
        overflowY: "scroll",
        scrollbarWidth: "none",
      }}
      className="sidebar-wrapper"
    >
      <Sidebar.Header>
        <Box>
          <Link href="/" className="flex justify-center text-center gap-2">
            <Image
              src="/logo.svg"
              alt="Logo"
              width={30}
              height={30}
              className="object-contain"
            />
            <Box>
              <h3 className="text-xl font-medium text-[#ecedee]">
                {seller?.shops?.name}
              </h3>
            </Box>
          </Link>
        </Box>
      </Sidebar.Header>
    </Box>
  );
};

export default SidebarBarWrapper;
