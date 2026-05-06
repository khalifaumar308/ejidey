/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import {
  ArrowLeft,
  Edit,
  Save,
  X,
  User,
  Calendar,
  GraduationCap,
  Users,
  FileText,
  Eye,
  Trash2,
  MessageSquare,
  Plus,
  Clock,
  Power,
  CheckCircle,
  Upload,
  Send,
  Trash,
} from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import { useFetchSecondaryResultsForStudent, useFetchStudentById } from "../services/queries";
import type { StudentResultItem } from "../types/TypeChecks";
import {
  useDeleteStudentMutation,
  useActivateStudentMutation,
  useUploadStudentPictureMutation,
  useUpdateStudentMutation,
  useReleaseResultMutation,
  useDeleteResultMutation,
} from "../services/mutation";
import { hasPermission } from "../lib/permissions";

const StudentDetails = () => {
  const Rawuser = localStorage.getItem("auth")
    ? JSON.parse(localStorage.getItem("auth") || "")
    : null;
  const user = Rawuser ? Rawuser.user : "";
  const { id } = useParams();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const navigate = useNavigate();
  const { mutate: deleteStudent } = useDeleteStudentMutation();
  const { mutate: activateStudent } = useActivateStudentMutation();
  const { mutate: uploadStudentPicture, isPending: isUploading } = useUploadStudentPictureMutation();
  const [activateModal, setActivateModal] = useState(false);
  const [uploadingFile, setUploadingFile] = useState<File | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const { data: studentData, isLoading } = useFetchStudentById(id || "");
  const { data: secondaryResultsData } = useFetchSecondaryResultsForStudent({ studentId: id || "" });
  const { mutate: releaseResult, isPending: isReleasing } = useReleaseResultMutation();
  const { mutate: deleteResult, isPending: isDeleting } = useDeleteResultMutation();
  // Edit modal state
  const [editedData, setEditedData] = useState({
    name: "",
    studentId: "",
    dateOfBirth: "",
    gender: "",
    admissionYear: "",
  });

  const { mutate: updateStudentData, isPending: isUpdating } = useUpdateStudentMutation();
  
  if (isLoading || !studentData) {
    return (
      <div className="flex items-center justify-center h-[90vh] overflow-y-auto bg-[var(--bg-light)]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[var(--primary)] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[var(--text-gray)]">Loading...</p>
        </div>
      </div>
    );
  }
  
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };
  const calculateAge = (dob: string) => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age;
  };

  const handleEditClick = () => {
    // Initialize editedData with current student data when opening modal
    if (studentData) {
      setEditedData({
        name: studentData.name || "",
        studentId: studentData.studentId || "",
        dateOfBirth: studentData.dateOfBirth
          ? new Date(studentData.dateOfBirth).toISOString().split('T')[0]
          : "",
        gender: studentData.gender || "",
        admissionYear: studentData.admissionYear?.toString() || "",
      });
    }
    setShowEditModal(true);
  };

  const handleEditModalClose = () => {
    setShowEditModal(false);
  };

  const handleEditInputChange = (
    field: keyof typeof editedData,
    value: string
  ) => {
    setEditedData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSaveStudentDetails = () => {
    updateStudentData(
      {
        id: studentData?._id || "",
        data: {
          name: editedData.name,
          studentId: editedData.studentId,
          dateOfBirth: editedData.dateOfBirth,
          gender: editedData.gender,
          admissionYear: editedData.admissionYear,
        },
      },
      {
        onSuccess: () => {
          setShowEditModal(false);
        },
      }
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadingFile(file);
    }
  };

  const handleUploadProfilePhoto = () => {
    if (!uploadingFile || !id) return;

    const formData = new FormData();
    formData.append("file", uploadingFile);

    uploadStudentPicture(
      { file: formData, studentId: id },
      {
        onSuccess: () => {
          setUploadingFile(null);
          setShowUploadModal(false);
        },
      }
    );
  };

  const handleSoftDelete = () => {
    deleteStudent(studentData._id);
    setShowDeleteModal(false);
  };
  const handleActivate = () => {
    activateStudent(studentData._id);
    setActivateModal(false);
  };

  const getTemplateColor = (template: string) => {
    switch (template) {
      case "Primary":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "Montessori":
        return "bg-purple-100 text-purple-700 border-purple-200";
      case "Midterm":
        return "bg-green-100 text-green-700 border-green-200";

      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };
  // const page = studentData?.classId.level === "Secondary"? 'create-secondary-result' : 'create-result';
  // console.log(studentData?.results, "rst")
  return (
    <section className="w-full p-4 md:p-6 bg-[var(--bg-light)] h-[90vh] overflow-y-auto">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-[var(--text-gray)] hover:text-[var(--text-dark)] mb-6 transition-colors"
      >
        <ArrowLeft size={20} />
        <span className="font-medium">Back</span>
      </button>

      {/* Header Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
        {/* Gradient Background */}
        <div className="h-32 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] relative">
          <div className="absolute bottom-4 left-6">
            <div className="flex items-center gap-3">
              {studentData.profilePhoto ? (
                <img
                  src={studentData.profilePhoto}
                  alt={studentData.name}
                  className="w-20 h-20 rounded-2xl object-cover border-4 border-white shadow-lg"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-white shadow-lg flex items-center justify-center text-[var(--primary)] font-bold text-2xl border-4 border-white">
                  {getInitials(studentData.name)}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Student Info */}
        <div className="px-6 pb-6 pt-4">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between">
            <div className="mb-4 md:mb-0">
              <>
                <h1 className="text-2xl  font-bold text-[var(--text-dark)] mb-2">
                  {studentData.name}
                </h1>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-[var(--text-gray)]">
                    {studentData.studentId}
                  </span>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${studentData.active
                      ? "bg-green-100 text-green-700 border border-green-200"
                      : "bg-gray-100 text-gray-700 border border-gray-200"
                      }`}
                  >
                    {studentData.active ? "Active" : "Inactive"}
                  </span>
                </div>
              </>
            </div>

            {/* Action Buttons */}
            {hasPermission(
              { id: user.id, role: user.role },
              "edit_delete:Studentprofile"
            ) && (
                <div className="flex gap-3">
                  <div className="flex gap-2 items-center">
                    <button
                      onClick={handleEditClick}
                      className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 text-blue-600 rounded-xl font-medium hover:bg-blue-100 transition-all"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    {studentData.active ? (
                      <button
                        onClick={() => setShowDeleteModal(true)}
                        className="flex-1 flex items-center justify-center gap-2 p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium text-sm"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        onClick={() => setActivateModal(true)}
                        className="flex-1 flex items-center justify-center gap-2 p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors font-medium text-sm"
                      >
                        <Power className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--text-gray)]">Age</p>
              <p className="text-3xl font-bold text-[var(--text-dark)] mt-1">
                {calculateAge(studentData.dateOfBirth)}
              </p>
              <p className="text-xs text-[var(--text-gray)] mt-1">years old</p>
            </div>
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
              <Calendar size={28} className="text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--text-gray)]">Class</p>

              <p className="text-xl font-bold text-[var(--text-dark)] mt-1">
                {studentData?.classId?.name || "Not Assigned"}
              </p>
              <p className="text-xs text-[var(--text-gray)] mt-1">
                {studentData?.classId?.level || ""}
              </p>
            </div>
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center">
              <GraduationCap size={28} className="text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--text-gray)]">Admission Year</p>
              <p className="text-3xl font-bold text-[var(--text-dark)] mt-1">
                {studentData.admissionYear}
              </p>
            </div>
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
              <Clock size={28} className="text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--text-gray)]">Report Cards</p>
              <p className="text-3xl font-bold text-[var(--text-dark)] mt-1">
                {studentData.results.length}
              </p>
              <p className="text-xs text-[var(--text-gray)] mt-1">Total</p>
            </div>
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
              <FileText size={28} className="text-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Student Info & Parent */}
        <div className="lg:col-span-1 space-y-6">
          {/* Personal Information */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-[var(--text-dark)] mb-4 flex items-center gap-2">
              <User size={20} className="text-[var(--primary)]" />
              Personal Information
            </h2>

            <div className="space-y-4">
              <div className="p-3 bg-[var(--bg-light)] rounded-lg">
                <p className="text-xs text-[var(--text-gray)] mb-1">Gender</p>
                <p className="font-semibold text-[var(--text-dark)]">
                  {studentData.gender}
                </p>
              </div>

              <div className="p-3 bg-[var(--bg-light)] rounded-lg">
                <p className="text-xs text-[var(--text-gray)] mb-1">
                  Date of Birth
                </p>
                <p className="font-semibold text-[var(--text-dark)]">
                  {new Date(studentData.dateOfBirth).toLocaleDateString(
                    "en-US",
                    {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    }
                  )}
                </p>
              </div>

              <div className="p-3 bg-[var(--bg-light)] rounded-lg">
                <p className="text-xs text-[var(--text-gray)] mb-1">
                  Student ID
                </p>
                <p className="font-semibold text-[var(--text-dark)]">
                  {studentData.studentId}
                </p>
              </div>
            </div>
          </div>

          {/* Upload Profile Photo Section */}

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-[var(--text-dark)] mb-4 flex items-center gap-2">
              <Upload size={20} className="text-[var(--primary)]" />
              Profile Photo
            </h2>

            <div className="space-y-4">
              {studentData.profilePhoto && (
                <div className="relative">
                  <img
                    src={studentData.profilePhoto}
                    alt="Profile"
                    className="w-full h-40 rounded-lg object-cover border-2 border-gray-200"
                  />
                  <div className="absolute inset-0 bg-black/40 rounded-lg opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button
                      onClick={() => setShowUploadModal(true)}
                      className="flex items-center gap-2 px-3 py-2 bg-[var(--primary)] text-white rounded-lg font-medium hover:bg-opacity-90 transition-all"
                    >
                      <Upload size={16} />
                      Change Photo
                    </button>
                  </div>
                </div>
              )}

              {!studentData.profilePhoto && (
                <div
                  onClick={() => setShowUploadModal(true)}
                  className="w-full h-40 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:border-[var(--primary)] hover:bg-[var(--primary)]/5 transition-all group"
                >
                  <div className="text-center">
                    <Upload size={28} className="text-gray-400 mx-auto mb-2 group-hover:text-[var(--primary)]" />
                    <p className="text-sm font-medium text-gray-600 group-hover:text-[var(--primary)]">
                      Click to upload profile photo
                    </p>
                    <p className="text-xs text-gray-400">PNG, JPG, GIF up to 10MB</p>
                  </div>
                </div>
              )}

              <button
                onClick={() => setShowUploadModal(true)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-50 text-blue-600 rounded-xl font-medium hover:bg-blue-100 transition-all"
              >
                <Upload size={16} />
                {studentData.profilePhoto ? "Change Photo" : "Upload Photo"}
              </button>
            </div>
          </div>

          {/* Parent Information */}
          {studentData.parentId && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-[var(--text-dark)] mb-4 flex items-center gap-2">
                <Users size={20} className="text-[var(--primary)]" />
                Parent/Guardian
              </h2>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center text-white font-bold">
                  {getInitials(studentData.parentId.name)}
                </div>
                <div>
                  <p className="font-semibold text-[var(--text-dark)]">
                    {studentData.parentId.name}
                  </p>
                  <p className="text-xs text-[var(--text-gray)]">Guardian</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-sm">
                  <p className="text-[var(--text-gray)] mb-1">Email</p>
                  <p className="text-[var(--text-dark)] font-medium">
                    {studentData.parentId.email}
                  </p>
                </div>
                <div className="text-sm">
                  <p className="text-[var(--text-gray)] mb-1">Phone</p>
                  <p className="text-[var(--text-dark)] font-medium">
                    {studentData.parentId.phone}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Report Cards */}
        {user.role === "Parent" && !studentData.active ? (
          <div className="lg:col-span-2">
            <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl border-2 border-dashed border-orange-200 p-12">
              <div className="text-center max-w-lg mx-auto">
                {/* Animated Icon */}
                <div className="relative w-24 h-24 mx-auto mb-6">
                  <div className="absolute inset-0 bg-[var(--primary)] rounded-full opacity-20 animate-ping"></div>
                  <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center shadow-lg">
                    <svg
                      className="w-12 h-12 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                      />
                    </svg>
                  </div>
                </div>

                {/* Title with emoji */}
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Access Restricted
                </h2>

                {/* Description */}
                <p className=" text-gray-700 mb-8 leading-relaxed">
                  This student account is currently{" "}
                  <span className="font-semibold text-orange-600">
                    inactive
                  </span>
                  . Report cards and academic records are temporarily
                  unavailable.
                </p>

                {/* Action Card */}
                <div className="bg-white rounded-xl p-6 shadow-md border border-orange-100">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                      <MessageSquare size={20} className="text-orange-600" />
                    </div>
                    <div className="text-left">
                      <h3 className="font-bold text-gray-900 mb-1">
                        Need Assistance?
                      </h3>
                      <p className="text-sm text-gray-600 mb-3">
                        Contact your school administrator to reactivate this
                        account or get more information.
                      </p>
                      <button className="text-sm font-semibold text-orange-600 hover:text-orange-700 flex items-center gap-1">
                        Contact Support
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-[var(--text-dark)] flex items-center gap-2">
                    <FileText size={24} className="text-[var(--primary)]" />
                    Report Cards
                  </h2>
                  <p className="text-sm text-[var(--text-gray)] mt-1">
                    View, create, and send student report cards
                  </p>
                </div>

                {hasPermission(
                  { id: user.id, role: user.role },
                  "Add:results"
                ) && (
                    <button
                      type="button"
                      onClick={() => {
                        const page = studentData?.classId.level === "Secondary" ? `/Students/${id}/${studentData?.classId._id}/create-secondary-result` : `/Students/${id}/create-result`;
                        navigate(page)
                      }}
                      className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-xl font-medium hover:shadow-lg transition-all hover:scale-105"
                    >
                      <Plus className="w-4 h-4" />
                      Create Report
                    </button>
                  )}
              </div>
              {/* Results List */}
              <div className="space-y-4 h-[40vh] overflow-y-auto custom-scroll">
                {(studentData?.classId?.level !== "Secondary" && studentData.results.length > 0) ? (
                  studentData.results
                    .map((result: StudentResultItem) => {return (user.role==="Parent" && (result.resultId as any).status !== "published") ?(<></>): (
                      <div
                        key={result.resultId._id}
                        className="border border-gray-200 rounded-xl p-4 hover:border-[var(--primary)] hover:shadow-md transition-all group"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center">
                              <FileText size={24} className="text-white" />
                            </div>
                            <div>
                              <h3 className="font-bold text-[var(--text-dark)]">
                                {result.term}
                              </h3>
                              <p className="text-sm text-[var(--text-gray)]">
                                {result.session}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium border ${getTemplateColor(
                              result.template?.templateType ?? "No Template"
                            )}`}
                          >
                            {result.template?.templateType ?? "No Template"}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-sm mb-3">
                          <div className="flex items-center gap-2 text-[var(--text-gray)]">
                            <User size={14} />
                            <span>
                              Teacher: {result.resultId?.teacherId.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[var(--text-gray)]">
                            <Calendar size={14} />
                            <span>
                              {new Date(
                                result.resultId?.createdAt
                              ).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2">
                          <button
                            onClick={() =>
                              navigate(
                                `/Students/${id}/report_card/${result.resultId?._id}`
                              )
                            }
                            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-all font-medium text-sm"
                          >
                            <Eye size={16} />
                            View Report
                          </button>
                          {/* edit-results/:resultId/:studentId */}
                          {hasPermission({ id: user.id, role: user.role },
                            "Add:results") && (
                              < button disabled={isReleasing} onClick={()=>{
                                releaseResult({
                                  id:result.resultId._id,
                                  isSecondary:false
                                })
                              }} className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-all font-medium text-sm">
                                <Send size={16} />
                                Send to Parent
                              </button>
                            )
                          }
                          <a
                            href={` edit-results/${result.resultId._id}/${studentData?._id}`}
                            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-all font-medium text-sm"
                          >
                            <Edit size={16} />
                            Edit Result
                          </a>
                          {hasPermission({ id: user.id, role: user.role },
                            "Add:results") && (
                              <button disabled={isDeleting} onClick={()=>{
                                deleteResult({
                                  id:result.resultId._id,
                                  isSecondary:false,
                                  studentId: studentData._id
                                })
                              }} className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all font-medium text-sm">
                                <Trash size={16} />
                                {!isDeleting ? "Delete" : "Deleting..."}
                              </button>
                            )
                          }
                        </div>
                      </div>
                    )})
                    .reverse()
                ) : secondaryResultsData && secondaryResultsData.data.length > 0 ? (
                  secondaryResultsData.data
                    .map((rst) => {return (user.role==="Parent" && (rst.status) !== "published") ?(<></>):(
                      <div
                        key={rst._id}
                        className="border border-gray-200 rounded-xl p-4 hover:border-[var(--primary)] hover:shadow-md transition-all group"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center">
                              <FileText size={24} className="text-white" />
                            </div>
                            <div>
                              <h3 className="font-bold text-[var(--text-dark)]">
                                {rst.term}
                              </h3>
                              <p className="text-sm text-[var(--text-gray)]">
                                {rst.session}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium border ${getTemplateColor(
                              "Secondary"
                            )}`}
                          >
                            Secondary
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-sm mb-3">
                          <div className="flex items-center gap-2 text-[var(--text-gray)]">
                            <User size={14} />
                            <span>
                              Teacher: {rst.teacherId}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[var(--text-gray)]">
                            <Calendar size={14} />
                            <span>
                              {new Date(
                                rst.createdAt
                              ).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2">
                          <a
                            href={`/Students/${studentData?._id}/report_card/${rst._id}/Template/${rst.template._id}`}
                            // onClick={() =>{
                            //   const link = `/Students/${studentData?._id}/report_card/${rst._id}/Template/${rst.template._id}`
                            //   return navigate(link)
                            // }}
                            className="cursor-pointer flex-1 flex items-center justify-center gap-1 px-1 py-1 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-all font-medium text-xs"
                          >
                            <Eye size={16} />
                            View Report
                          </a>
                          {/* Edit Result button only for non-parents */}
                          {user.role !== "Parent" && (
                            <a
                              href={`/edit-secondary-result/${rst._id}`}
                              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-all font-medium text-sm"
                            >
                              <Edit size={16} />
                              Edit Result
                            </a>
                          )}
                          {hasPermission({ id: user.id, role: user.role },
                            "Add:results") && (
                              < button disabled={isReleasing} onClick={()=>{
                                releaseResult({
                                  id:rst._id,
                                  isSecondary:true
                                })
                              }} className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-all font-medium text-sm">
                                <Send size={16} />
                                Send to Parent
                              </button>
                            )
                          }
                          {hasPermission({ id: user.id, role: user.role },
                            "Add:results") && (
                              < button disabled={isDeleting} onClick={()=>{
                                deleteResult({
                                  id:rst._id,
                                  isSecondary:true,
                                  studentId: studentData._id
                                })
                              }} className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all font-medium text-sm">
                                <Trash size={16} />
                              </button>
                            )
                          }
                          {/* <button className="flex items-center justify-center gap-2 px-3 py-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-all font-medium text-sm">
                            <Download size={16} />
                          </button> */}
                        </div>
                      </div>
                    )})
                    .reverse()
                ) : (
                  <></>
                  // <div className="text-center py-12">
                  //   <FileText
                  //     size={48}
                  //     className="text-gray-300 mx-auto mb-4"
                  //   />
                  //   <p className="font-medium text-[var(--text-gray)] mb-2">
                  //     No report cards yet
                  //   </p>
                  //   <p className="text-sm text-[var(--text-gray)] mb-4">
                  //     Create the first report card for this student
                  //   </p>
                  //   {hasPermission(
                  //     { id: user.id, role: user.role },
                  //     "Add:results"
                  //   ) && (
                  //       <button
                  //         type="button"
                  //         onClick={() => {
                  //           const page = studentData?.classId.level === "Secondary" ? `/Students/${id}/${studentData?.classId._id}/create-secondary-result` : `/Students/${id}/create-result`;
                  //           navigate(page)
                  //         }
                  //         }
                  //         className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-lg font-medium hover:shadow-md transition-all"
                  //       >
                  //         <Plus className="w-4 h-4" />
                  //         Create First Report
                  //       </button>
                  //     )}
                  // </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= DELETE CONFIRMATION ================= */}
        {showDeleteModal && studentData && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 animate-scaleIn">
              <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                <Trash2 size={32} className="text-red-600" />
              </div>

              <h2 className="text-xl font-bold text-center mb-2 text-[var(--text-dark)]">
                Deactivate User
              </h2>

              <p className="text-[var(--text-gray)] text-center mb-6">
                Are you sure you want to delete{" "}
                <span className="font-semibold text-[var(--text-dark)]">
                  {studentData.name}
                </span>
                ? This action cannot be undone and will affect all students in
                this class.
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 px-4 py-3 bg-gray-100 rounded-xl font-semibold hover:bg-gray-200 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSoftDelete}
                  className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-all"
                >
                  Deactivate
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= ACTIVATE CONFIRMATION ================= */}
        {activateModal && studentData && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 animate-scaleIn">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={32} className="text-green-600" />
              </div>

              <h2 className="text-xl font-bold text-center mb-2 text-[var(--text-dark)]">
                Activate User
              </h2>

              <p className="text-[var(--text-gray)] text-center mb-6">
                Are you sure you want to activate{" "}
                <span className="font-semibold text-[var(--text-dark)]">
                  {studentData.name}
                </span>
                ? This action cannot be undone and will affect all students in
                this class.
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setActivateModal(false)}
                  className="flex-1 px-4 py-3 bg-gray-100 rounded-xl font-semibold hover:bg-gray-200 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleActivate}
                  className="flex-1 px-4 py-3 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-all"
                >
                  Activate
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ================= UPLOAD PROFILE PHOTO MODAL ================= */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 animate-scaleIn">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-[var(--text-dark)]">
                Upload Profile Photo
              </h2>
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setUploadingFile(null);
                }}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} className="text-gray-600" />
              </button>
            </div>

            <div className="mb-6">
              <label className="block w-full">
                <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-[var(--primary)] hover:bg-[var(--primary)]/5 transition-all cursor-pointer group">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div className="text-center">
                    <Upload size={32} className="text-gray-400 mx-auto mb-2 group-hover:text-[var(--primary)]" />
                    <p className="text-sm font-medium text-gray-600 group-hover:text-[var(--primary)]">
                      {uploadingFile ? uploadingFile.name : "Click to select or drag photo"}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">PNG, JPG, GIF up to 10MB</p>
                  </div>
                </div>
              </label>
            </div>

            {uploadingFile && (
              <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-700">
                  <span className="font-semibold">Selected:</span> {uploadingFile.name}
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  Size: {(uploadingFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setUploadingFile(null);
                }}
                className="flex-1 px-4 py-3 bg-gray-100 rounded-xl font-semibold hover:bg-gray-200 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleUploadProfilePhoto}
                disabled={!uploadingFile || isUploading}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isUploading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload size={16} />
                    Upload Photo
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= EDIT STUDENT DETAILS MODAL ================= */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl p-6 animate-scaleIn max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-[var(--text-dark)]">
                Edit Student Details
              </h2>
              <button
                onClick={handleEditModalClose}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                disabled={isUpdating}
              >
                <X size={20} className="text-gray-600" />
              </button>
            </div>

            <div className="space-y-5 mb-6">
              {/* Full Name */}
              <div>
                <label className="block text-sm font-semibold text-[var(--text-dark)] mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={editedData.name}
                  onChange={(e) => handleEditInputChange("name", e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)]/20 transition-all"
                  placeholder="Enter full name"
                  disabled={isUpdating}
                />
              </div>

              {/* Student ID */}
              <div>
                <label className="block text-sm font-semibold text-[var(--text-dark)] mb-2">
                  Student ID
                </label>
                <input
                  type="text"
                  value={editedData.studentId}
                  onChange={(e) => handleEditInputChange("studentId", e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)]/20 transition-all"
                  placeholder="Enter student ID"
                  disabled={isUpdating}
                />
              </div>

              {/* Date of Birth */}
              <div>
                <label className="block text-sm font-semibold text-[var(--text-dark)] mb-2">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={editedData.dateOfBirth}
                  onChange={(e) => handleEditInputChange("dateOfBirth", e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)]/20 transition-all"
                  disabled={isUpdating}
                />
              </div>

              {/* Gender */}
              <div>
                <label className="block text-sm font-semibold text-[var(--text-dark)] mb-2">
                  Gender
                </label>
                <select
                  value={editedData.gender}
                  onChange={(e) => handleEditInputChange("gender", e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)]/20 transition-all"
                  disabled={isUpdating}
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Admission Year */}
              <div>
                <label className="block text-sm font-semibold text-[var(--text-dark)] mb-2">
                  Admission Year
                </label>
                <input
                  type="number"
                  value={editedData.admissionYear}
                  onChange={(e) => handleEditInputChange("admissionYear", e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)]/20 transition-all"
                  placeholder="Enter admission year"
                  disabled={isUpdating}
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleEditModalClose}
                disabled={isUpdating}
                className="flex-1 px-4 py-3 bg-gray-100 rounded-xl font-semibold hover:bg-gray-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveStudentDetails}
                disabled={isUpdating}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isUpdating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    Save Changes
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

export default StudentDetails;
