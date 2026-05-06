/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { useParams } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  Phone,
  Shield,
  Edit,
  Trash2,
  BookOpen,
  GraduationCap,
  Users,
  FileText,
  Eye,
  Camera,
  Save,
  X,
  UserPlus,
  Check,
} from "lucide-react";
import { useFetchUserById, useFetchStudents } from "../services/queries";
import { useAssignStudentToParentMutation, useRemoveStudentFromParentMutation,useUpdateUserMutation } from "../services/mutation";
import DeleteUserModal from "../ui/deleteUserModal";

const Userdetails = () => {
  const { id } = useParams();

  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState<string>("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [studentToRemove, setStudentToRemove] = useState<{ id: string; name: string } | null>(null);
  const removeMutation = useRemoveStudentFromParentMutation(id || "")
  const updateUserMutation = useUpdateUserMutation(id || "");

  const { data: userdatafromQuery, isLoading } = useFetchUserById(id as string);
  const { data: studentsData } = useFetchStudents();
  const assignMutation = useAssignStudentToParentMutation();
  if (isLoading) {
    // console.log("Loading user...");
    return <p>Loading...</p>;
  }

  if (!userdatafromQuery) {
    // console.log("No user found");
    return <p>No user found...</p>;
  }
  const userData = userdatafromQuery.data;
  // const userData = dummyUser;
  // console.log(`User Data:`, userData);
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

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

  const handleSave = () => {
    // Update userData with the edited name
    updateUserMutation.mutate({
      name: editedName,
    });
    // console.log("Saving user data:", userData);
    setIsEditing(false);
  };

  const handleAssignStudent = async () => {
    if (!selectedStudentId || userData.role !== "Parent") {
      return;
    }

    try {
      await assignMutation.mutateAsync({
        parentId: userData._id,
        studentId: selectedStudentId,
      });

      // Reset modal state
      setShowAssignModal(false);
      setSelectedStudentId(null);

      // Optionally refresh parent data if you have a refetch method
      // await userdatafromQuery.refetch?.();
    } catch (error) {
      console.error("Error assigning student:", error);
    }
  };

  const handleRemoveStudentClick = (studentId: string, studentName: string) => {
    setStudentToRemove({ id: studentId, name: studentName });
    setShowRemoveModal(true);
  };

  const handleConfirmRemoveStudent = async () => {
    if (!studentToRemove) return;

    try {
      await removeMutation.mutateAsync({
        parentId: userData._id,
        studentId: studentToRemove.id,
      });

      // Reset modal state
      setShowRemoveModal(false);
      setStudentToRemove(null);
    } catch (error) {
      console.error("Error removing student:", error);
    }
  };

  return (
    <section className="w-full p-4 md:p-6 bg-[--bg-light] h-[90vh] overflow-y-auto">
      {/* Back Button */}
      {showDeleteModal && userData && (
        <DeleteUserModal
          selectedUser={userData}
          onClose={() => setShowDeleteModal(false)}
        />
      )}
      <button
        onClick={() => window.history.back()}
        className="flex items-center gap-2 text-[--text-gray] hover:text-[--text-dark] mb-6 transition-colors"
      >
        <ArrowLeft size={20} />
        <span className="font-medium">Back to Users</span>
      </button>

      {/* Header Card with Profile */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
        {/* Gradient Background */}
        <div className="h-32 bg-linear-to-r from-[var(--primary)] to-[var(--primary-warm)]"></div>

        {/* Profile Section */}
        <div className="px-6 pb-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between -mt-16 md:-mt-12">
            {/* Avatar and Basic Info */}
            <div className="flex flex-col md:flex-row items-center md:items-end gap-4 mb-4 md:mb-0">
              {/* Avatar */}
              <div className="relative">
                <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center text-white font-bold text-4xl shadow-xl border-4 border-white">
                  {userData.profilePhoto ? (
                    <img
                      src={userData.profilePhoto}
                      alt={userData.name}
                      className="w-full h-full rounded-2xl object-cover"
                    />
                  ) : (
                    getInitials(userData.name)
                  )}
                </div>
                <button className="absolute bottom-2 right-2 bg-white p-2 rounded-lg shadow-lg hover:bg-[var(--bg-light)] transition-colors">
                  <Camera size={16} className="text-[var(--text-dark)]" />
                </button>
              </div>

              {/* Name and Role */}
              <div className="text-center md:text-left">
                {isEditing ? (
                  <input
                    type="text"
                    value={editedName}
                    onChange={(e) => setEditedName(e.target.value)}
                    className="text-2xl md:text-3xl font-bold text-[var(--text-dark)] mb-2 px-3 py-2 border border-gray-200 rounded-lg outline-none focus:border-[var(--primary)] transition-all w-full"
                    placeholder="Enter name"
                  />
                ) : (
                  <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-dark)] mb-2">
                    {userData.name}
                  </h1>
                )}
                <span
                  className={`inline-flex text-xs items-center px-3 py-1 rounded-full text-sm font-medium border ${getRoleBadgeColor(
                    userData.role
                  )}`}
                >
                  <Shield className="mr-1 w-3.5 h-3.5 " />
                  {userData.role}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 justify-center md:justify-end">
              {isEditing ? (
                <>
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setEditedName(userData.name);
                    }}
                    className="flex items-center gap-2 px-4 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[var(--text-dark)] font-medium hover:bg-[var(--bg-light)] transition-all"
                  >
                    <X size={18} />
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-xl font-medium hover:shadow-lg transition-all hover:scale-105"
                  >
                    <Save size={18} />
                    Save Changes
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      setIsEditing(true);
                      setEditedName(userData.name);
                    }}
                    className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 text-blue-600 rounded-xl font-medium hover:bg-blue-100 transition-all"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setShowDeleteModal(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 rounded-xl font-medium hover:bg-red-100 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Parent - Children Section */}
        {userData.role === "Parent" && (
          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <Users size={24} className="text-[var(--primary)]" />
                  <div>
                    <h2 className="text-xl font-bold text-[var(--text-dark)]">
                      My Children
                    </h2>
                    <p className="text-sm text-[var(--text-gray)]">
                      {userData.children && userData.children.length}{" "}
                      {userData.children && userData.children.length === 1
                        ? "child"
                        : "children"}{" "}
                      registered
                    </p>
                  </div>
                </div>

                {/* Summary Stats */}
                <div className="flex gap-3">
                  {userData.children && userData.children.length > 0 && (
                    <>
                      <div className="text-center px-4 py-2 bg-blue-50 rounded-lg">
                        <p className="text-xs text-blue-600 font-medium">
                          Active
                        </p>
                        <p className="text-lg font-bold text-blue-700">
                          {userData.children.filter((c) => c.active).length}
                        </p>
                      </div>
                      <div className="text-center px-4 py-2 bg-green-50 rounded-lg">
                        <p className="text-xs text-green-600 font-medium">
                          Reports
                        </p>
                        <p className="text-lg font-bold text-green-700">
                          {userData.children.reduce(
                            (sum: number, c) => sum + c.results.length,
                            0
                          )}
                          
                        </p>
                      </div>
                    </>
                  )}
                  <button
                    onClick={() => setShowAssignModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-lg hover:shadow-md transition-all font-medium"
                  >
                    <UserPlus size={18} />
                    Assign Student
                  </button>
                </div>
              </div>

              {/* Empty State (if no children) */}
              {userData.children && userData.children.length === 0 && (
                <div className="text-center py-12">
                  <Users size={48} className="text-gray-300 mx-auto mb-4" />
                  <p className="font-medium text-[var(--text-gray)] mb-2">
                    No children assigned yet
                  </p>
                  <p className="text-sm text-[var(--text-gray)] mb-4">
                    Click "Assign Student" above to add your children
                  </p>
                </div>
              )}

              {/* Children Grid */}
              {userData.children && userData.children.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {userData.children.map((child) => {
                    const age =
                      new Date().getFullYear() -
                      new Date(child.dateOfBirth).getFullYear();
                    const birthDate = new Date(child.dateOfBirth);

                    return (
                      <div
                        key={child._id}
                        className="bg-gradient-to-br from-[var(--bg-light)] to-white rounded-xl border-2 border-gray-200 hover:border-[var(--primary)] hover:shadow-lg transition-all overflow-hidden group"
                      >
                        {/* Header with gradient */}
                        <div className="h-20 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] relative overflow-hidden">
                          <div className="absolute inset-0 opacity-20">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full -mr-16 -mt-16"></div>
                            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white rounded-full -ml-12 -mb-12"></div>
                          </div>

                          {/* Status Badge */}
                          <div className="absolute top-3 right-3">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                child.active
                                  ? "bg-green-500 text-white"
                                  : "bg-gray-500 text-white"
                              }`}
                            >
                              {child.active ? "Active" : "Inactive"}
                            </span>
                          </div>
                        </div>

                        {/* Content */}
                        <div className="p-5 -mt-8 relative">
                          {/* Avatar */}
                          <div className="flex items-start justify-between mb-4">
                            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center text-white font-bold text-xl shadow-lg border-4 border-white">
                              {child.name
                                .split(" ")
                                .map((n: string) => n[0])
                                .join("")
                                .toUpperCase()
                                .slice(0, 2)}
                            </div>

                            {/* Age Badge */}
                            <div className="text-center">
                              <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center border border-blue-200">
                                <span className="text-xl font-bold text-blue-600">
                                  {age}
                                </span>
                              </div>
                              <p className="text-xs text-[var(--text-gray)] mt-1">
                                years
                              </p>
                            </div>
                          </div>

                          {/* Name and Gender */}
                          <div className="mb-4">
                            <h3 className="font-bold text-lg text-[var(--text-dark)] mb-1">
                              {child.name}
                            </h3>
                            <div className="flex items-center gap-2 text-sm text-[var(--text-gray)]">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                                  child.gender === "Male"
                                    ? "bg-blue-100 text-blue-700"
                                    : "bg-pink-100 text-pink-700"
                                }`}
                              >
                                {child.gender}
                              </span>
                              <span>•</span>
                              <span>
                                {birthDate.toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </span>
                            </div>
                          </div>

                          {/* Class & Student Info */}
                          <div className="space-y-2 mb-4">
                            <div className="flex items-center gap-2 p-2 bg-white rounded-lg border border-gray-200">
                              <GraduationCap
                                size={16}
                                className="text-[var(--primary)]"
                              />
                              <div className="flex-1">
                                <p className="text-xs text-[var(--text-gray)]">
                                  Class
                                </p>
                                <p className="text-sm font-semibold text-[var(--text-dark)]">
                                  {child.classId?.name || "Not Assigned"}
                                  {child.classId?.section
                                    ? ` - ${child.classId.section}`
                                    : ""}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 p-2 bg-white rounded-lg border border-gray-200">
                              <FileText
                                size={16}
                                className="text-[var(--primary)]"
                              />
                              <div className="flex-1">
                                <p className="text-xs text-[var(--text-gray)]">
                                  Student ID
                                </p>
                                <p className="text-sm font-semibold text-[var(--text-dark)]">
                                  {child.studentId}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Quick Stats */}
                          <div className="grid grid-cols-2 gap-2 mb-4">
                            <div className="bg-purple-50 p-3 rounded-lg text-center border border-purple-200">
                              <p className="text-2xl font-bold text-purple-600">
                               ---
                              </p>
                              <p className="text-xs text-purple-700 font-medium">
                                Report Cards
                              </p>
                            </div>
                            <div className="bg-green-50 p-3 rounded-lg text-center border border-green-200">
                              <p className="text-2xl font-bold text-green-600">
                                {child.admissionYear}
                              </p>
                              <p className="text-xs text-green-700 font-medium">
                                Admission
                              </p>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex gap-2">
                            <button
                              onClick={() =>
                                window.location.assign(`/students/${child._id}`)
                              }
                              className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-semibold bg-white border-2 border-[var(--primary)] text-[var(--primary)] rounded-lg hover:bg-[var(--primary)] hover:text-white transition-all"
                            >
                              <Eye size={16} />
                              View Profile
                            </button>
                            {child.results.length > 0 && (
                              <button
                                onClick={() => {
                                  // Navigate to latest report
                                  const latestResult =
                                    child.results[child.results.length - 1];
                                  window.location.assign(
                                    `/students/${child._id}/results/${latestResult}`
                                  );
                                }}
                                className="flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-semibold bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-lg hover:shadow-md transition-all"
                              >
                                <FileText size={16} />
                              </button>
                            )}
                            <button
                              onClick={() => handleRemoveStudentClick(child._id, child.name)}
                              disabled={removeMutation.isPending}
                              className="flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-semibold bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                              title="Remove student from parent"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Left Column - Contact Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Contact Details Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-bold text-[var(--text-dark)] mb-4">
              Contact Information
            </h2>

            <div className="space-y-4">
              {/* Email */}
              <div className="flex items-start gap-3 p-4 bg-[var(--bg-light)] rounded-lg">
                <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center flex-shrink-0">
                  <Mail size={20} className="text-[var(--primary)]" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-[var(--text-gray)] font-medium mb-1">
                    Email Address
                  </p>
                  {isEditing ? (
                    <input
                      type="email"
                      value={userData.email}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:border-[var(--primary)] transition-all"
                    />
                  ) : (
                    <p className="text-sm font-semibold text-[var(--text-dark)]">
                      {userData.email}
                    </p>
                  )}
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-3 p-4 bg-[var(--bg-light)] rounded-lg">
                <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center flex-shrink-0">
                  <Phone size={20} className="text-[var(--primary)]" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-[var(--text-gray)] font-medium mb-1">
                    Phone Number
                  </p>
                  {isEditing ? (
                    <input
                      type="tel"
                      value={userData.phone}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:border-[var(--primary)] transition-all"
                    />
                  ) : (
                    <p className="text-sm font-semibold text-[var(--text-dark)]">
                      {userData.phone}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Assigned Classes Card */}
          {userData.assignedClasses.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center gap-2 mb-4">
                <GraduationCap size={24} className="text-[var(--primary)]" />
                <h2 className="text-xl font-bold text-[var(--text-dark)]">
                  Assigned Classes
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {userData.assignedClasses.map((cls) => (
                  <div
                    key={cls._id}
                    className="flex items-center gap-3 p-4 bg-gradient-to-br from-[var(--primary)]/10 to-[var(--primary-warm)]/10 rounded-lg border border-[var(--primary)]/20 hover:shadow-md transition-all"
                  >
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center flex-shrink-0">
                      <GraduationCap size={20} className="text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-[var(--text-dark)]">
                        {cls.name}
                      </p>
                      <p className="text-xs text-[var(--text-gray)]">
                        Class Room
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Subjects */}
        {userData.subjects.length > 0 && (
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-6">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen size={24} className="text-[var(--primary)]" />
                <h2 className="text-xl font-bold text-[var(--text-dark)]">
                  Teaching Subjects
                </h2>
              </div>

              <div className="space-y-3">
                {userData.subjects.map((subject) => (
                  <div
                    key={subject._id}
                    className="flex items-center gap-3 p-3 bg-[var(--bg-light)] rounded-lg hover:bg-gradient-to-r hover:from-[var(--primary)]/10 hover:to-[var(--primary-warm)]/10 transition-all group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white group-hover:bg-gradient-to-br group-hover:from-[var(--primary)] group-hover:to-[var(--primary-warm)] flex items-center justify-center flex-shrink-0 transition-all">
                      <BookOpen
                        size={16}
                        className="text-[var(--primary)] group-hover:text-white transition-all"
                      />
                    </div>
                    <p className="font-medium text-[var(--text-dark)]">
                      {subject.name}
                    </p>
                  </div>
                ))}
              </div>

              {/* Stats */}
              <div className="mt-6 pt-6 border-t border-gray-100">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-[var(--bg-light)] rounded-lg">
                    <p className="text-2xl font-bold text-[var(--primary)]">
                      {userData.assignedClasses.length}
                    </p>
                    <p className="text-xs text-[var(--text-gray)] font-medium mt-1">
                      Classes
                    </p>
                  </div>
                  <div className="text-center p-3 bg-[var(--bg-light)] rounded-lg">
                    <p className="text-2xl font-bold text-[var(--primary)]">
                      {userData.subjects.length}
                    </p>
                    <p className="text-xs text-[var(--text-gray)] font-medium mt-1">
                      Subjects
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Assign Student Modal */}
      {showAssignModal && userData.role === "Parent" && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <UserPlus size={24} className="text-[var(--primary)]" />
                <h3 className="text-xl font-bold text-[var(--text-dark)]">
                  Assign Student
                </h3>
              </div>
              <button
                onClick={() => {
                  setShowAssignModal(false);
                  setSelectedStudentId(null);
                }}
                className="text-[var(--text-gray)] hover:text-[var(--text-dark)]"
              >
                <X size={24} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6">
              <p className="text-sm text-[var(--text-gray)] mb-4">
                Select a student to assign as your child
              </p>

              {/* Students List */}
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {studentsData && studentsData.data && studentsData.data.length > 0 ? (
                  studentsData.data
                    .map((student: any) => (
                      <div
                        key={student._id}
                        onClick={() => setSelectedStudentId(student._id)}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          selectedStudentId === student._id
                            ? "border-[var(--primary)] bg-[var(--primary)]/10"
                            : "border-gray-200 hover:border-[var(--primary)]/50"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-[var(--text-dark)]">
                              {student.name}
                            </p>
                            <p className="text-xs text-[var(--text-gray)]">
                              ID: {student.studentId}
                            </p>
                          </div>
                          {selectedStudentId === student._id && (
                            <Check
                              size={20}
                              className="text-[var(--primary)]"
                            />
                          )}
                        </div>
                      </div>
                    ))
                ) : (
                  <div className="text-center py-6">
                    <p className="text-[var(--text-gray)]">
                      No unassigned students available
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex gap-3 p-6 border-t border-gray-200">
              <button
                onClick={() => {
                  setShowAssignModal(false);
                  setSelectedStudentId(null);
                }}
                className="flex-1 px-4 py-2.5 border-2 border-gray-200 rounded-lg text-[var(--text-dark)] font-medium hover:bg-[var(--bg-light)] transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleAssignStudent}
                disabled={!selectedStudentId || assignMutation.isPending}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-lg font-medium hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {assignMutation.isPending ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Assigning...
                  </>
                ) : (
                  <>
                    <Check size={18} />
                    Assign
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Remove Student Confirmation Modal */}
      {showRemoveModal && studentToRemove && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            {/* Icon */}
            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <Trash2 size={32} className="text-red-600" />
            </div>

            {/* Content */}
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-[var(--text-dark)] mb-2">
                Remove Student
              </h3>
              <p className="text-[var(--text-gray)]">
                Are you sure you want to remove{" "}
                <span className="font-semibold text-[var(--text-dark)]">
                  {studentToRemove.name}
                </span>{" "}
                from your children? This action cannot be undone.
              </p>
            </div>

            {/* Alert Box */}
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-red-700">
                The student will be unassigned from your account, but their record will remain in the system.
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowRemoveModal(false);
                  setStudentToRemove(null);
                }}
                disabled={removeMutation.isPending}
                className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl text-[var(--text-dark)] font-semibold hover:bg-[var(--bg-light)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRemoveStudent}
                disabled={removeMutation.isPending}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {removeMutation.isPending ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Removing...
                  </>
                ) : (
                  <>
                    <Trash2 size={18} />
                    Remove
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        :root {
          --primary: #FAAA75;
          --primary-light: #FCAA72;
          --primary-soft: #FBAA73;
          --primary-tan: #FCAB74;
          --primary-warm: #F9A971;

          --text-dark: #1A1A1A;
          --text-gray: #6B7280;

          --bg-light: #F5F5F5;
          --white: #FFFFFF;

          --outline-gray: #727376;
          --dark-gray: #505050;
        }
      `}</style>
    </section>
  );
};

export default Userdetails;
