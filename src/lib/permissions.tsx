const ROLES = {
  Parent: ["view:ParentDashboard", "view:student", "view:results"],

  Teacher: [
    "view:TeacherDashboard",
    "view:students",
    "view:classes",
    "view:subjects",
    "manage:attendance",
    "manage:results",
    "manage:templates",
    "view:aigenerations",
    "add:aigenerations",
    "delete:aigenerations",

    // Class MANAGEMENT
    "edit_delete:classdetails",

    // STUDENT MANAGEMENT
    "Add:results",
  ],

  Admin: [
    "view:dashboard",
    "view:users",
    "view:students",
    "view:parents",
    "view:classes",
    "view:subjects",
    "manage:templates",
    "manage:school",
    "manage:sessions",
    "view:aigenerations",
    "add:aigenerations",
    "delete:aigenerations",

    // USER MANAGEMENT
    "edit:profile",

    // SUBJECT MANAGEMENT
    "add:subjects",
    "edit_delete:subjects",

    // CLASS MANAGEMENT
    "add:classes",
    "edit_delete:classes",
    "edit_delete:classdetails",
    "assign:Teacher",
    // STUDENT MANAGEMENT
    "edit_delete:Studentprofile",
    "Add:results",
  ],
} as const;

export type Role = keyof typeof ROLES;
export type Permissions = (typeof ROLES)[Role][number];
export type usertypePermission = {
  id: string;
  role: Role;
};

export const hasPermission = (
  user: usertypePermission,
  permission: Permissions
) => {
  return (ROLES[user.role] as readonly Permissions[]).includes(permission);
};

export const hasAnyPermission = (
  user: usertypePermission,
  permissions: Permissions[]
): boolean => {
  return permissions.some((permission) => hasPermission(user, permission));
};
