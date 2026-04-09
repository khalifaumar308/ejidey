import { Outlet } from "react-router-dom";
import { useState } from "react";
import TopBar from "./topBar";
import SideBar from "./sidebar";

/**
 * MainLayout Component
 * 
 * Responsive main layout with:
 * - Collapsible sidebar (hidden on mobile, visible on desktop)
 * - Fixed top bar with navigation
 * - Flexible content area with proper overflow handling
 * - Mobile-optimized navigation
 */
const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[var(--bg-light)]">
      {/* Sidebar - Fixed on mobile, relative on desktop */}
      <SideBar open={sidebarOpen} setOpen={setSidebarOpen} />

      {/* Main Content Area - Flex column for TopBar and Outlet stacking */}
      <div className="flex flex-col flex-1 overflow-hidden w-full">
        {/* Top Navigation Bar */}
        <TopBar
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          sidebarOpen={sidebarOpen}
        />

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
