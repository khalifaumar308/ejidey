import { useState, useEffect, useRef } from "react";
import {
  useFetchMyNotifications,
  useFetchUnreadNotifications,
} from "../services/queries";
import {
  useMarkNotificationRead,
  useDeleteNotification,
} from "../services/mutation";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import type { NotificationResponse } from "../types/TypeChecks";
import {
  Bell,
  BookOpen,
  Users,
  FileText,
  AlertCircle,
  GraduationCap,
  Trash2Icon,
  MessageSquare,
  ChevronDown,
  LogOut,
  Search,
  Settings,
  User,
  BellOff,
  Menu,
} from "lucide-react";

interface TopBarProps {
  toggleSidebar?: () => void;
  sidebarOpen?: boolean;
}

const TopBar = ({ toggleSidebar, sidebarOpen }: TopBarProps = {}) => {
  const Rawuser = localStorage.getItem("auth")
    ? JSON.parse(localStorage.getItem("auth") || "")
    : null;
  const user = Rawuser ? Rawuser.user : "";
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const { mutate: markAsRead } = useMarkNotificationRead();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
      if (
        notifRef.current &&
        !notifRef.current.contains(event.target as Node)
      ) {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const { data: allNotifs } = useFetchMyNotifications();
  const { data: unreadNotifs } = useFetchUnreadNotifications();
  const { mutate: deleteNotifs } = useDeleteNotification();
  const notifications = allNotifs?.data || [];
  const unreadCount = unreadNotifs?.data?.length || 0;
  const queryClient = useQueryClient();
  const logout = () => {
    localStorage.removeItem("auth");
    window.location.href = "/login";
    queryClient.invalidateQueries({ queryKey: ["users"] });
    queryClient.clear();
  };

  // Helper function - add at the top of your component
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "SUBJECT_UPDATE":
        return { icon: BookOpen, color: "text-blue-600", bg: "bg-blue-50" };
      case "CLASS_UPDATE":
        return {
          icon: GraduationCap,
          color: "text-purple-600",
          bg: "bg-purple-50",
        };
      case "STUDENT_UPDATE":
        return { icon: Users, color: "text-green-600", bg: "bg-green-50" };
      case "RESULT_UPDATE":
        return { icon: FileText, color: "text-orange-600", bg: "bg-orange-50" };
      case "SYSTEM":
        return { icon: AlertCircle, color: "text-red-600", bg: "bg-red-50" };
      case "ANNOUNCEMENT":
        return {
          icon: MessageSquare,
          color: "text-indigo-600",
          bg: "bg-indigo-50",
        };
      default:
        return { icon: Bell, color: "text-gray-600", bg: "bg-gray-50" };
    }
  };

  const getTimeAgo = (date: string) => {
    const now = new Date();
    const notifDate = new Date(date);
    const diffInMs = now.getTime() - notifDate.getTime();
    const diffInMins = Math.floor(diffInMs / 60000);

    if (diffInMins < 1) return "Just now";
    if (diffInMins < 60) return `${diffInMins}m ago`;

    const diffInHours = Math.floor(diffInMins / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;

    return notifDate.toLocaleDateString();
  };

  return (
    <header className="w-full h-[10vh] bg-linear-to-r from-white/95 via-white/90 to-white/95 backdrop-blur-xl border-b border-gray-100 shadow-sm px-4 md:px-6 flex items-center justify-between sticky top-0 z-20">
      {/* LEFT SECTION - Logo/Title for mobile */}
      <div className="flex items-center">
        <h2 className="font-bold text-lg md:text-xl text-(--text-dark) md:hidden">
          Ejidey School
        </h2>
      </div>

      {/* RIGHT SECTION */}
      <div className="flex items-center gap-2 md:gap-4 ml-auto">
        {/* Sidebar Toggle - Mobile */}
        <button
          onClick={toggleSidebar}
          className="lg:hidden p-2 hover:bg-(--bg-light) rounded-lg transition-colors"
        >
          <Menu size={20} className="text-(--text-dark)" />
        </button>

        {/* SEARCH BAR */}
        <div className="hidden md:flex bg-(--bg-light) border border-gray-200 px-4 py-2.5 rounded-xl w-64 lg:w-80 items-center gap-2 transition-all hover:border-(--primary-soft) focus-within:border-(--primary) focus-within:shadow-md">
          <Search size={18} className="text-(--text-gray)" />
          <input
            type="text"
            placeholder="Search students, classes..."
            className="w-full bg-transparent outline-none text-sm text-(--text-dark) placeholder:text-(--text-gray)"
          />
        </div>

        {/* Mobile Search Button */}
        <button className="md:hidden p-2 hover:bg-(--bg-light) rounded-lg transition-colors">
          <Search size={20} className="text-(--text-dark)" />
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="relative p-2 hover:bg-(--bg-light) rounded-lg transition-all"
          >
            <Bell size={20} className="text-(--text-dark)" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-5 h-5 bg-linear-to-br from-red-500 to-red-600 rounded-full text-white text-[10px] font-bold flex items-center justify-center shadow-md">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {notificationsOpen && (
            <div className="absolute right-0 mt-3 w-120 bg-white rounded-2xl border border-gray-200 shadow-xl py-0 animate-in fade-in slide-in-from-top-2 duration-200 overflow-hidden">
              <div className="px-4 py-3.5 border-b border-gray-100 bg-linear-to-r from-(--primary)/5 to-(--primary-warm)/5">
                <h3 className="font-semibold text-sm text-(--text-dark)">
                  Notifications
                </h3>
              </div>
              <div className="max-h-80 overflow-y-auto custom-scroll">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 text-center">
                    <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                      <BellOff className="w-7 h-7 text-gray-400" />
                    </div>

                    <p className="text-sm font-semibold text-(--text-dark)">
                      No notifications
                    </p>

                    <p className="text-xs text-(--text-gray) mt-1">
                      You're all caught up!
                    </p>
                  </div>
                ) : (
                  notifications.map((notif: NotificationResponse) => {
                    const {
                      icon: Icon,
                      color,
                      bg,
                    } = getNotificationIcon(notif.type);

                    return (
                      <button
                        key={notif._id}
                        onClick={() => markAsRead(notif._id)}
                        className={`w-full flex justify-between items-center gap-4 text-left px-4 py-3 hover:bg-(--bg-light) transition-all border-b border-gray-100 last:border-0 ${
                          !notif.read ? "bg-blue-50/30" : ""
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center shrink-0`}
                          >
                            <Icon size={20} className={color} />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <p
                                className={`text-sm font-semibold ${
                                  !notif.read
                                    ? "text-(--text-dark)"
                                    : "text-(--text-gray)"
                                }`}
                              >
                                {notif.title}
                              </p>
                              {!notif.read && (
                                <div className="w-2 h-2 rounded-full bg-(--primary) shrink-0 mt-1"></div>
                              )}
                            </div>

                            <p className="text-xs text-(--text-gray) line-clamp-2 mb-2">
                              {notif.message}
                            </p>

                            <div className="flex items-center gap-2">
                              <span className="text-xs text-(--text-gray) font-medium">
                                {getTimeAgo(notif.createdAt)}
                              </span>
                              <span className="text-xs text-(--text-gray)">
                                •
                              </span>
                              <span className="text-xs text-(--text-gray) capitalize">
                                {notif.type.replace("_", " ").toLowerCase()}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNotifs(notif._id);
                          }}
                          className="p-1 rounded-md hover:bg-red-100 transition-colors"
                        >
                          <Trash2Icon className="w-4 h-4 text-red-600" />
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="px-4 py-2.5 border-t border-gray-100 bg-gray-50">
                <button className="text-xs text-(--primary) font-medium hover:text-(--primary-warm) transition-colors">
                  View all notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 p-1.5 md:p-2 hover:bg-(--bg-light) rounded-lg transition-all"
          >
            <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-linear-to-br from-(--primary) to-(--primary-warm) text-white flex items-center justify-center font-bold text-sm shadow-md">
              {user.name ? user.name.charAt(0).toUpperCase() : ""}
            </div>
            <ChevronDown
              size={18}
              className={`text-gray-600 transition-transform duration-200 hidden md:block ${
                dropdownOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-gray-200 shadow-xl py-1 animate-in fade-in slide-in-from-top-2 duration-200 overflow-hidden">
              <div className="px-4 py-3.5 border-b border-gray-100 bg-linear-to-r from-(--primary)/5 to-(--primary-warm)/5">
                <p className="font-semibold text-sm text-(--text-dark)">
                  {user.name}
                </p>
                <p className="text-xs text-(--text-gray) mt-1">{user.email}</p>
              </div>

              <div className="py-1">
                <button
                  onClick={() => {
                    navigate(`/Profile/${user.id}`);
                    setDropdownOpen(false);
                  }}
                  className="flex items-center gap-3 w-full text-left px-4 py-2.5 text-sm text-(--text-dark) hover:bg-(--bg-light) transition-colors"
                >
                  <User size={16} className="text-(--text-gray)" />
                  My Profile
                </button>
                <button className="flex items-center gap-3 w-full text-left px-4 py-2.5 text-sm text-(--text-dark) hover:bg-(--bg-light) transition-colors">
                  <Settings size={16} className="text-(--text-gray)" />
                  Settings
                </button>
              </div>

              <div className="border-t border-gray-100 pt-1">
                <button
                  onClick={logout}
                  className="flex items-center gap-3 w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopBar;
