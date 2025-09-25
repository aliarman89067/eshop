"use client";
import React, { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import useSeller from "apps/seller-ui/src/hooks/useSeller";
import useSidebar from "apps/seller-ui/src/hooks/useSidebar";
import { usePathname } from "next/navigation";
import Box from "../box";
import { Sidebar } from "./sidebar.styles";
import SidebarItem from "./sidebar.item";
import {
  AlarmClockIcon,
  BellRingIcon,
  BoxesIcon,
  CalendarIcon,
  HandCoinsIcon,
  HomeIcon,
  LogOutIcon,
  MailIcon,
  PickaxeIcon,
  SettingsIcon,
  ShoppingCartIcon,
  TicketIcon,
} from "lucide-react";
import SidebarMenu from "./sidebar.menu";

const SidebarBarWrapper = () => {
  const { activeSidebar, setActiveSidebar } = useSidebar();
  const pathname = usePathname();
  const { seller } = useSeller();

  useEffect(() => {
    setActiveSidebar(pathname);
  }, [pathname, setActiveSidebar]);

  const getIconColor = (route: string) =>
    activeSidebar === route ? "#0085ff" : "#969696";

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
              <h5 className="font-medium pl-2 text-xs text-[#ecedeecf] whitespace-nowrap overflow-hidden text-ellipsis max-w-[170px]">
                {seller?.shops?.address}
              </h5>
            </Box>
          </Link>
        </Box>
      </Sidebar.Header>
      <div className="block my-3 h-full">
        <Sidebar.Body className="body sidebar">
          <SidebarItem
            title="Dashboard"
            icon={<HomeIcon color={getIconColor("/dashboard")} />}
            href="/dashboard"
            isActive={activeSidebar === "/dashboard"}
          />
          <div className="mt-2 block">
            <SidebarMenu title="Main Menu">
              <SidebarItem
                title="Orders"
                icon={
                  <ShoppingCartIcon color={getIconColor("/dashboard/orders")} />
                }
                href="/dashboard/orders"
                isActive={activeSidebar === "/dashboard/orders"}
              />
              <SidebarItem
                title="Payments"
                icon={
                  <HandCoinsIcon color={getIconColor("/dashboard/payments")} />
                }
                href="/dashboard/payments"
                isActive={activeSidebar === "/dashboard/payments"}
              />
            </SidebarMenu>
            <SidebarMenu title="Products">
              <SidebarItem
                title="Create Product"
                icon={
                  <PickaxeIcon
                    color={getIconColor("/dashboard/create-product")}
                  />
                }
                href="/dashboard/create-product"
                isActive={activeSidebar === "/dashboard/create-product"}
              />
              <SidebarItem
                title="All Products"
                icon={
                  <BoxesIcon color={getIconColor("/dashboard/all-products")} />
                }
                href="/dashboard/all-products"
                isActive={activeSidebar === "/dashboard/all-products"}
              />
            </SidebarMenu>
            <SidebarMenu title="Events">
              <SidebarItem
                title="Create Event"
                icon={
                  <CalendarIcon
                    color={getIconColor("/dashboard/create-event")}
                  />
                }
                href="/dashboard/create-event"
                isActive={activeSidebar === "/dashboard/create-event"}
              />
              <SidebarItem
                title="All Events"
                icon={
                  <BellRingIcon color={getIconColor("/dashboard/all-events")} />
                }
                href="/dashboard/all-events"
                isActive={activeSidebar === "/dashboard/all-events"}
              />
            </SidebarMenu>
            <SidebarMenu title="Controllers">
              <SidebarItem
                title="Inbox"
                icon={<MailIcon color={getIconColor("/dashboard/inbox")} />}
                href="/dashboard/inbox"
                isActive={activeSidebar === "/dashboard/inbox"}
              />
              <SidebarItem
                title="Settings"
                icon={
                  <SettingsIcon color={getIconColor("/dashboard/settings")} />
                }
                href="/dashboard/settings"
                isActive={activeSidebar === "/dashboard/settings"}
              />
              <SidebarItem
                title="Notifications"
                icon={
                  <AlarmClockIcon
                    color={getIconColor("/dashboard/notifications")}
                  />
                }
                href="/dashboard/notifications"
                isActive={activeSidebar === "/dashboard/notifications"}
              />
            </SidebarMenu>
            <SidebarMenu title="Extras">
              <SidebarItem
                title="Discount Codes"
                icon={
                  <TicketIcon
                    color={getIconColor("/dashboard/discount-codes")}
                  />
                }
                href="/dashboard/discount-codes"
                isActive={activeSidebar === "/dashboard/discount-codes"}
              />
              <SidebarItem
                title="Logout"
                icon={<LogOutIcon color={getIconColor("/dashboard/logout")} />}
                href="/dashboard/logout"
                isActive={activeSidebar === "/dashboard/logout"}
              />
            </SidebarMenu>
          </div>
        </Sidebar.Body>
      </div>
    </Box>
  );
};

export default SidebarBarWrapper;
