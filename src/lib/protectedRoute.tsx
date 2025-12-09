import { Outlet, Navigate, useLocation } from "react-router";

const roleHomePages: Record<string, string> = {
  Admin: "/Dashboard",
  Teacher: "/TeacherDashboard",
  Parent: "/ParentDashboard",
};

const ProtectedRoutes = () => {
  const location = useLocation();

  const authUser = localStorage.getItem("auth");
  const userObj = authUser ? JSON.parse(authUser) : null;

  if (!userObj) return <Navigate to="/login" replace />;

  const user = userObj.user;

  // If user landed at root "/", redirect using role
  if (location.pathname === "/") {
    const defaultPage = roleHomePages[user.role] || "/Dashboard";
    return <Navigate to={defaultPage} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoutes;
