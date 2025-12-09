import { Outlet } from "react-router-dom";
import { useState } from "react";
import TopBar from "./topBar";
import SideBar from "./sidebar";

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <main className="flex h-screen">
      <SideBar open={sidebarOpen} setOpen={setSidebarOpen} />

      <section className="flex-1 ">
        <TopBar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <Outlet />
      </section>
    </main>
  );
};

export default MainLayout;
