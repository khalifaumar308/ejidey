import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFetchUsers } from "../services/queries";
import type { User } from "../types/TypeChecks";
import AddUserModal from "../ui/addUserModal";
import {
  Search,
  Filter,
  Eye,
  Trash2,
  UserPlus,
  Mail,
  Phone,
  GraduationCap,
} from "lucide-react";
import DeleteUserModal from "../ui/deleteUserModal";

const Users = () => {
  const [search, setSearch] = useState("");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [roleFilter, setRoleFilter] = useState("");
  const { data: usersData, isLoading, isError } = useFetchUsers();
  const navigate = useNavigate();
  if (isLoading) return <h1>loading...</h1>;
  if (isError) return <h1>Error loading users</h1>;
  if (!usersData) return <h1>No users found</h1>;

  const filteredUsers = usersData.data.filter((user: User) => {
    const matchesSearch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase());

    const matchesRole = roleFilter ? user.role === roleFilter : true;

    return matchesSearch && matchesRole;
  });

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "Admin":
        return "bg-purple-100 text-purple-700 border-purple-200";
      case "Teacher":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "Parent":
        return "bg-green-100 text-green-700 border-green-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <section className="w-full p-4 md:p-6 bg-[var(--bg-light)]  h-[90vh] overflow-y-auto">
      {isAddModalOpen && (
        <AddUserModal onClose={() => setIsAddModalOpen(false)} />
      )}
      {isDeleteModalOpen && selectedUser && (
        <DeleteUserModal
          selectedUser={selectedUser}
          onClose={() => setIsDeleteModalOpen(false)}
        />
      )}

      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-dark)]">
            Users
          </h1>
          <p className="text-sm text-[var(--text-gray)] mt-1">
            Manage all users in your school system
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white px-4 py-2.5 rounded-lg font-medium hover:shadow-lg transition-all hover:scale-105 active:scale-95"
        >
          <UserPlus size={18} />
          Add New User
        </button>
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--text-gray)]">Total Users</p>
              <p className="text-2xl font-bold text-[var(--text-dark)] mt-1">
                {usersData.data.length}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center">
              <GraduationCap size={24} className="text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--text-gray)]">Teachers</p>
              <p className="text-2xl font-bold text-[var(--text-dark)] mt-1">
                {
                  usersData.data.filter((u: User) => u.role === "Teacher")
                    .length
                }
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
              <GraduationCap size={24} className="text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--text-gray)]">Parents</p>
              <p className="text-2xl font-bold text-[var(--text-dark)] mt-1">
                {usersData.data.filter((u: User) => u.role === "Parent").length}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
              <GraduationCap size={24} className="text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* SEARCH + FILTER BAR */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        {/* Search */}
        <div className="flex items-center gap-2 border border-gray-200 px-4 py-2.5 rounded-xl bg-white flex-1 transition-all hover:border-[var(--primary-soft)] focus-within:border-[var(--primary)] focus-within:shadow-sm">
          <Search size={18} className="text-[var(--text-gray)]" />
          <input
            type="text"
            placeholder="Search by name or email..."
            className="w-full outline-none text-sm text-[var(--text-dark)] placeholder:text-[var(--text-gray)]"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Role Filter */}
        <div className="flex items-center gap-2 border border-gray-200 px-4 py-2.5 rounded-xl bg-white transition-all hover:border-[var(--primary-soft)] focus-within:border-[var(--primary)]">
          <Filter size={18} className="text-[var(--text-gray)]" />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="outline-none text-sm text-[var(--text-dark)] bg-transparent cursor-pointer"
          >
            <option value="">All Roles</option>
            <option value="Admin">Admin</option>
            <option value="Teacher">Teacher</option>
            <option value="Parent">Parent</option>
          </select>
        </div>
      </div>

      {/* TABLE VIEW — Desktop */}
      <div className="hidden md:block overflow-hidden bg-white shadow-sm rounded-xl border border-gray-100">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  User
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Contact
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Role
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Classes
                </th>
                <th className="px-6 py-4 text-center text-sm font-semibold">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredUsers.map((user: User) => (
                <tr
                  key={user._id}
                  onClick={() => navigate(`${user._id}`)}
                  className="hover:bg-[var(--bg-light)] transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center text-white font-bold text-sm shadow-md">
                        {getInitials(user.name)}
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-[var(--text-dark)]">
                          {user.name}
                        </p>
                        <p className="text-xs text-[var(--text-gray)] flex items-center gap-1">
                          <Mail size={12} />
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <p className="text-xs text-[var(--text-dark)] flex items-center gap-1">
                      <Phone size={14} className="text-[var(--text-gray)]" />
                      {user.phone}
                    </p>
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getRoleBadgeColor(
                        user.role
                      )}`}
                    >
                      {user.role}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1 text-sm text-[var(--text-dark)]">
                      <GraduationCap
                        size={16}
                        className="text-[var(--text-gray)]"
                      />
                      {user.assignedClasses.length}{" "}
                      {user.assignedClasses.length === 1 ? "class" : "classes"}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <button className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors">
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsDeleteModalOpen(true);
                          setSelectedUser(user);
                        }}
                        className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredUsers.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="py-12 text-center text-[var(--text-gray)]"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <Search size={32} className="text-gray-300" />
                      <p className="font-medium">No users found</p>
                      <p className="text-sm">
                        Try adjusting your search or filters
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MOBILE CARD VIEW */}
      <div className="grid grid-cols-1 md:hidden gap-4">
        {filteredUsers.map((user: User) => (
          <div
            key={user._id}
            className="bg-white shadow-sm rounded-xl p-4 border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start gap-3 mb-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center text-white font-bold shadow-md">
                {getInitials(user.name)}
              </div>
              <div className="flex-1">
                <h2 className="text-base font-bold text-[var(--text-dark)]">
                  {user.name}
                </h2>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border mt-1 ${getRoleBadgeColor(
                    user.role
                  )}`}
                >
                  {user.role}
                </span>
              </div>
            </div>

            <div className="space-y-2 mb-3">
              <p className="text-sm text-[var(--text-dark)] flex items-center gap-2">
                <Mail size={14} className="text-[var(--text-gray)]" />
                {user.email}
              </p>
              <p className="text-sm text-[var(--text-dark)] flex items-center gap-2">
                <Phone size={14} className="text-[var(--text-gray)]" />
                {user.phone}
              </p>
              <p className="text-sm text-[var(--text-dark)] flex items-center gap-2">
                <GraduationCap size={14} className="text-[var(--text-gray)]" />
                {user.assignedClasses.length}{" "}
                {user.assignedClasses.length === 1 ? "class" : "classes"}
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-3 border-t border-gray-100">
              <button className="flex-1 flex items-center justify-center gap-2 bg-blue-50 text-blue-600 py-2 rounded-lg font-medium text-sm hover:bg-blue-100 transition-colors">
                <Eye size={16} />
                View
              </button>
              <button className="flex-1 flex items-center justify-center gap-2 bg-red-50 text-red-600 py-2 rounded-lg font-medium text-sm hover:bg-red-100 transition-colors">
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          </div>
        ))}

        {filteredUsers.length === 0 && (
          <div className="text-center py-12 text-[var(--text-gray)]">
            <Search size={32} className="text-gray-300 mx-auto mb-2" />
            <p className="font-medium">No users found</p>
            <p className="text-sm">Try adjusting your search or filters</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default Users;
