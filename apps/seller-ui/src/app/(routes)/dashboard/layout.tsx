import SidebarBarWrapper from "apps/seller-ui/src/shared/components/sidebar/sidebar-bar";
import React, { ReactNode } from "react";

const Layout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="flex h-full bg-black min-h-screen">
      {/* Sidebar */}
      <aside className="w-[280px] min-w-[250px] max-w-[300px] border-r border-r-slate-300 text-white p-4">
        <div className="sticky top-0">
          <SidebarBarWrapper />
        </div>
      </aside>
      {children}
    </div>
  );
};

export default Layout;
