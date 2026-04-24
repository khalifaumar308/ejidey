import { hasPermission } from "../lib/permissions";
import type { Permissions } from "../lib/permissions";
import { Link, useLocation } from "react-router-dom";
import {
  Home,
  Users,
  BookOpen,
  FileChartColumnIncreasing,
  School,
  UserCircle,
  ChevronLeft,
  Sparkles,
  Calendar,
} from "lucide-react";

const menuItems: {
  name: string;
  path: string;
  icon: React.FC<React.SVGProps<SVGSVGElement>>;
  requiredPermissions: Permissions;
}[] = [
  {
    name: "Dashboard",
    path: "Dashboard",
    icon: Home,
    requiredPermissions: "view:dashboard",
  },
  {
    name: "TeacherDashboard",
    path: "teacher-dashboard",
    icon: Home,
    requiredPermissions: "view:TeacherDashboard",
  },
  {
    name: "ParentDashboard",
    path: "parent-dashboard",
    icon: Home,
    requiredPermissions: "view:ParentDashboard",
  },
  {
    name: "Users",
    path: "Users",
    icon: Users,
    requiredPermissions: "view:users",
  },
  {
    name: "Parents",
    path: "Parents",
    icon: UserCircle,
    requiredPermissions: "view:parents",
  },
  {
    name: "Subjects",
    path: "Subjects",
    icon: BookOpen,
    requiredPermissions: "view:subjects",
  },
  {
    name: "Classes",
    path: "Classes",
    icon: School,
    requiredPermissions: "view:classes",
  },
  {
    name: "Students",
    path: "Students",
    icon: Users,
    requiredPermissions: "view:students",
  },
  {
    name: "Template",
    path: "Template",
    icon: FileChartColumnIncreasing,
    requiredPermissions: "manage:templates",
  },
  {
    name: "Session Management",
    path: "SessionManagement",
    icon: Calendar,
    requiredPermissions: "manage:sessions",
  },
  {
    name: "AI Generation",
    path: "AIGeneration",
    icon: Sparkles,
    requiredPermissions: "view:aigenerations",
  },
];

interface SideBarProps {
  open: boolean;
  setOpen: (value: boolean) => void;
}

const SideBar = ({ open, setOpen }: SideBarProps) => {
  const location = useLocation();

  const rawUser = localStorage.getItem("auth");
  const UserObject = rawUser ? JSON.parse(rawUser) : null;
  const user = UserObject.user;
  // // console.log(UserObject)
  return (
    <>
      {/* Mobile Overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 lg:hidden z-40 transition-opacity duration-300"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          absolute lg:relative
          left-0 top-0 h-screen
          w-64 bg-(--white) shadow-2xl border-r border-gray-100
          transition-transform duration-300 ease-in-out z-50
          flex flex-col
          ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Premium Header with Logo */}
        <div className="relative overflow-hidden">
          {/* Gradient Background */}
          <div className="h-24 bg-linear-to-br from-(--primary) via-(--primary-warm) to-(--primary-soft) relative flex items-start justify-end p-3">
            {/* Close Button - Mobile Only */}
            <button
              onClick={() => setOpen(false)}
              className="lg:hidden p-1.5 hover:bg-white/20 rounded-lg transition-colors"
            >
              <ChevronLeft size={20} className="text-white" />
            </button>
          </div>
          
          {/* Logo Card - Floating */}
          <div className="px-6 pb-6">
            <div className="relative -mt-12">
              <div className="bg-white rounded-2xl shadow-lg p-3 border border-gray-100 inline-block">
                <img src={UserObject?.school?.logoUrl} alt="School Logo" className="w-16 h-16 object-contain" />
              </div>
            </div>
            
            {/* School Info */}
            <div className="mt-4">
              <h3 className="font-bold text-(--text-dark) text-lg truncate">
                {UserObject?.school?.name || "IDEA AMERICAN"}
              </h3>
              <p className="text-xs text-(--text-gray) mt-1">
                {user?.role || "User"}
              </p>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="px-4">
          <div className="h-px bg-linear-to-r from-transparent via-gray-200 to-transparent" />
        </div>

        {/* Menu - Scrollable */}
        <nav className="flex-1 overflow-y-auto mt-4 px-3 py-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            // PERMISSION CHECK
            const canView =
              !item.requiredPermissions ||
              hasPermission(
                {
                  id: user.id,
                  role: user.role,
                },
                item.requiredPermissions
              );

            if (!canView) return null;

            const isActive = location.pathname.split("/")[1] === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => window.innerWidth < 1024 && setOpen(false)}
                className={`
                  group relative py-3.5 px-4 rounded-xl font-medium transition-all duration-200
                  flex items-center justify-between gap-3 overflow-hidden
                  ${
                    isActive
                      ? "bg-linear-to-r from-(--primary) to-(--primary-warm) text-white shadow-md"
                      : "text-(--text-gray) hover:bg-(--bg-light) hover:text-(--text-dark)"
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`
                      w-5 h-5 transition-transform duration-200
                      ${isActive ? "text-white" : "text-(--outline-gray) group-hover:scale-110"}
                    `}
                  />
                  <span className="text-sm font-medium">{item.name}</span>
                </div>
                
                {/* Active Indicator */}
                {isActive && (
                  <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Premium Footer */}
        <div className="border-t border-gray-100 p-4 bg-linear-to-b from-white via-white to-gray-50">
          <div className="group relative overflow-hidden">
            {/* Background Gradient */}
            <div className="absolute inset-0 bg-linear-to-br from-(--primary)/5 to-(--primary-warm)/5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
            
            {/* Content */}
            <div className="relative flex items-center gap-3 p-3 rounded-xl transition-all">
              <div className="w-12 h-12 rounded-full bg-linear-to-br from-(--primary) to-(--primary-warm) flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-md">
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-(--text-dark) truncate">
                  {user?.name || "User"}
                </p>
                <p className="text-xs text-(--text-gray) truncate">
                  {user?.email || "email@domain.com"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default SideBar;
