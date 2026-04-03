import { useState } from "react";
import { Formik, Form, Field } from "formik";
import { useParams, useNavigate } from "react-router-dom";
import type {
  StudentResponse,
  TemplatePayload,
  User,
} from "../types/TypeChecks";
import SearchableSelect from "../ui/searchableSelect";
import { useFetchUsers, useFetchTemplates } from "../services/queries";
import {
  ArrowLeft,
  Edit,
  Search,
  Trash2,
  Save,
  X,
  GraduationCap,
  User as UserSingleICon,
  BookOpen,
  Users as UserIcon,
  FileText,
  Plus,
  Trash,
} from "lucide-react";
import { useFetchSubjects } from "../services/queries";
import AddSubjectToClass from "../ui/addSubjectsToClass";
import { useFetchClassById } from "../services/queries";
import { useFetchStudents } from "../services/queries";
import { useRemoveSubjectFromClassMutation } from "../services/mutation";
import {
  useUpdateClassMutation,
  useAssignClassToStudentMutation,
} from "../services/mutation";
import { hasPermission } from "../lib/permissions";
import { toast } from "react-hot-toast";

const ClassDetails = () => {
  const Rawuser = localStorage.getItem("auth")
    ? JSON.parse(localStorage.getItem("auth") || "")
    : null;
  const user = Rawuser ? Rawuser.user : "";
  const [isEditing, setIsEditing] = useState(false);
  const { id } = useParams();
  const { data: classDataQuery, isLoading: isClassLoading } = useFetchClassById(
    id || ""
  );
  const [selectedStudent, setSelectedStudent] = useState("");
  const { mutate: removeSubjectFromClass } = useRemoveSubjectFromClassMutation(
    id || ""
  );
  // console.log(classDataQuery)
  const [search, setSearch] = useState("");
  const [showAddSubjectModal, setShowAddSubjectModal] = useState(false);
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const { data: usersDataQuery } = useFetchUsers("Teacher");
  const { data: studentsDataQuery } = useFetchStudents({ classId: id || "" });
  const { data: allStudentsQuery } = useFetchStudents();
  const { data: templateQuery } = useFetchTemplates();
  const { mutate: assignClassToStudent } = useAssignClassToStudentMutation();
  const { data: subjectsDataQuery } = useFetchSubjects();
  const navigate = useNavigate();
  const { mutate: updateClass } = useUpdateClassMutation(id || "");

  const usersData = usersDataQuery?.data || [];
  const subjectsData = subjectsDataQuery?.data || [];
  const templateData = templateQuery?.data || [];
  const studentsData = studentsDataQuery?.data || [];
  const allStudents = allStudentsQuery?.data || [];
  const classData = classDataQuery?.data.class;

  const getLevelColor = (level: string) => {
    switch (level) {
      case "Nursery":
        return "bg-pink-100 text-pink-700 border-pink-200";
      case "Primary":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "Secondary":
        return "bg-purple-100 text-purple-700 border-purple-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };
  const handleAddStudent = () => {
    if (!selectedStudent) return;

    const alreadyInClass = studentsData.some(
      (stu: StudentResponse) => stu._id === selectedStudent
    );

    if (alreadyInClass) {
      toast.error("This student is already in this class");
      return;
    }
    assignClassToStudent(
      { studentId: selectedStudent, classId: id! },
      {
        onSuccess: () => {
          setShowAddStudentModal(false);
          setSelectedStudent("");
        },
      }
    );
  };

  const handleRemoveSubject = (subjectId: string) => {
    removeSubjectFromClass(subjectId);
  };

  const initialValues = {
    name: classData?.name,
    section: classData?.section || "",
    level: classData?.level,
    activeTemplate: classData?.activeTemplate?._id ?? "",
    formMaster: classData?.formMaster?._id,
    description: classData?.description || "",
  };

  return isClassLoading ? (
    <div>Loading...</div>
  ) :!classData?(<div>Class not found</div>): (
    <section className="w-full p-4 md:p-6 bg-(--bg-light)  h-[90vh] overflow-y-auto">
      {/* Back Button */}
      <button
        onClick={() => window.history.back()}
        className="flex items-center gap-2 text-(--text-gray) hover:text-(--text-dark) mb-6 transition-colors"
      >
        <ArrowLeft size={20} />
        <span className="font-medium">Back to Classes</span>
      </button>

      <Formik
        initialValues={initialValues}
        onSubmit={(values) => {
          updateClass(values);
          // console.log("Form submitted:", values);
          setIsEditing(false);
        }}
      >
        {({ values, setFieldValue }) => (
          <Form>
            {/* Header Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
              {/* Gradient Background */}
              <div className="h-32 bg-gradient-to-r from-(--primary) to-(--primary-warm) relative">
                <div className="absolute bottom-4 left-6">
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-xl bg-white shadow-lg flex items-center justify-center">
                      <GraduationCap
                        size={32}
                        className="text-[var(--primary)]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Class Info */}
              <div className="px-6 pb-6 pt-4">
                <div className="flex flex-col md:flex-row md:items-end md:justify-between">
                  {/* Name and Details */}
                  <div className="mb-4 md:mb-0">
                    {isEditing ? (
                      <div className="space-y-3">
                        <div className="flex gap-3">
                          <Field
                            type="text"
                            name="name"
                            className="px-3 py-2 border border-gray-200 rounded-lg outline-none focus:border-(--primary) text-xl font-bold"
                            placeholder="Class Name"
                          />
                          <Field
                            type="text"
                            name="section"
                            className="px-3 py-2 border border-gray-200 rounded-lg outline-none focus:border-(--primary) w-32"
                            placeholder="Section"
                          />
                        </div>
                        <div className="flex gap-3">
                          <Field
                            as="select"
                            name="level"
                            className="px-3 py-2 border border-gray-200 rounded-lg outline-none focus:border-(--primary) cursor-pointer"
                          >
                            <option value="Nursery">Nursery</option>
                            <option value="Primary">Primary</option>
                            <option value="Secondary">Secondary</option>
                          </Field>
                          <div className="space-y-2">
                            <Field
                              as="select"
                              name="activeTemplate"
                              className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-(--primary) focus:border-(--primary) outline-none transition-all text-(--text-dark) cursor-pointer hover:border-(--primary-soft)"
                            >
                              {templateData.map((temp: TemplatePayload) => {
                                return (
                                  <option
                                    className="text-xs"
                                    value={`${temp._id}`}
                                  >
                                    {temp.templateType} - {temp.templateName}
                                  </option>
                                );
                              })}
                            </Field>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-dark)] mb-2">
                          {classData.name}
                          {classData.section && (
                            <span className="text-[var(--primary)] ml-2">
                              ({classData.section})
                            </span>
                          )}
                        </h1>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getLevelColor(
                              classData.level
                            )}`}
                          >
                            <GraduationCap size={14} className="mr-1" />
                            {classData.level}
                          </span>
                          <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                            Template: {classData.activeTemplate?.templateType} -{" "}
                            {classData.activeTemplate?.templateName}
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Action Buttons */}
                  {hasPermission(
                    { id: user.id, role: user.role },
                    "edit_delete:classdetails"
                  ) && (
                    <div className="flex gap-3">
                      {isEditing ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setIsEditing(false)}
                            className="flex items-center gap-2 px-4 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[var(--text-dark)] font-medium hover:bg-[var(--bg-light)] transition-all"
                          >
                            <X className="w-4 h-4" />
                          </button>
                          <button className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-xl font-medium hover:shadow-lg transition-all hover:scale-105">
                            <Save className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => setIsEditing(true)}
                            className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 text-blue-600 rounded-xl font-medium hover:bg-blue-100 transition-all"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            className="flex items-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 rounded-xl font-medium hover:bg-red-100 transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm ext-(--text-gray)">
                      Total Students
                    </p>
                    <p className="text-3xl font-bold text-(--text-dark) mt-1">
                      {studentsData.length}
                    </p>
                  </div>
                  <div className="w-14 h-14 rounded-full bg-linear-to-br from-blue-300 to-blue-500 flex items-center justify-center">
                    <UserIcon size={28} className="text-white" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-[var(--text-gray)]">Subjects</p>
                    <p className="text-3xl font-bold text-[var(--text-dark)] mt-1">
                      {classData.subjects.length}
                    </p>
                  </div>
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center">
                    <BookOpen size={28} className="text-white" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-[var(--text-gray)]">
                      Form Master
                    </p>
                    <p className="text-lg font-bold text-[var(--text-dark)] mt-1">
                      {classData.formMaster?.name}
                    </p>
                  </div>
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
                    <UserSingleICon size={28} className="text-white" />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column - Description & Form Master */}
              <div className="lg:col-span-1 space-y-6">
                {/* Description Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <FileText size={20} className="text-[var(--primary)]" />
                    <h2 className="text-lg font-bold text-[var(--text-dark)]">
                      Description
                    </h2>
                  </div>
                  {isEditing ? (
                    <Field
                      as="textarea"
                      name="description"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:border-[var(--primary)] resize-none"
                      rows={4}
                    />
                  ) : (
                    <p className="text-sm text-[var(--text-gray)]">
                      {classData.description || "No description provided"}
                    </p>
                  )}
                </div>

                {/* Form Master Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  {isEditing &&
                  hasPermission(
                    { id: user.id, role: user.role },
                    "assign:Teacher"
                  ) ? (
                    <SearchableSelect
                      label="Form Master"
                      name="formMaster"
                      value={values.formMaster}
                      onChange={(val) => setFieldValue("formMaster", val)}
                      options={
                        usersData?.map((user: User) => ({
                          label: user.name,
                          value: user._id!,
                        })) || []
                      }
                    />
                  ) : (
                    <>
                      <div className="flex items-center gap-2 mb-4">
                        <UserSingleICon
                          size={20}
                          className="text-[var(--primary)]"
                        />
                        <h2 className="text-lg font-bold text-[var(--text-dark)]">
                          Form Master
                        </h2>
                      </div>
                      <div className="flex items-center gap-3 p-4 bg-[var(--bg-light)] rounded-lg">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center text-white font-bold">
                          {classData.formMaster?.name
                            .split(" ")
                            .map((n: string) => n[0])
                            .join("")
                            .toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-[var(--text-dark)]">
                            {classData.formMaster?.name}
                          </p>
                          <p className="text-sm text-[var(--text-gray)]">
                            {classData.formMaster?.email}
                          </p>
                        </div>
                      </div>{" "}
                    </>
                  )}
                </div>
              </div>

              {/* Right Column - Subjects & Students */}
              <div className="lg:col-span-2 space-y-6">
                {/* Subjects Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <BookOpen size={20} className="text-[var(--primary)]" />
                      <h2 className="text-lg font-bold text-[var(--text-dark)]">
                        Subjects ({classData.subjects.length})
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAddSubjectModal(true)}
                      className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-lg text-sm font-medium hover:shadow-md transition-all"
                    >
                      <Plus size={16} />
                      Add Subject
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {classData.subjects.map(
                      (subject: {
                        _id: string;
                        name: string;
                        code: string;
                        level: string;
                      }) => (
                        <div
                          key={subject._id}
                          className="flex items-center justify-between p-3 bg-[var(--bg-light)] rounded-lg hover:bg-gradient-to-r hover:from-[var(--primary)]/10 hover:to-[var(--primary-warm)]/10 transition-all group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center">
                              <BookOpen className="text-white w-4 h-4" />
                            </div>
                            <div>
                              <p className="font-semibold text-[var(--text-dark)]">
                                {subject.name}
                              </p>
                              <p className="text-xs text-[var(--text-gray)]">
                                {subject.code}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveSubject(subject._id)}
                            className="opacity-0 group-hover:opacity-100 p-2 hover:bg-red-50 text-red-600 rounded-lg transition-all"
                          >
                            <Trash size={16} />
                          </button>
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* Students Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <UserIcon size={20} className="text-[var(--primary)]" />
                      <h2 className="text-lg font-bold text-[var(--text-dark)]">
                        Students
                        {/* ({classData.students.length}) */}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAddStudentModal(true)}
                      className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-lg text-sm font-medium hover:shadow-md transition-all"
                    >
                      <Plus size={16} />
                      Add Student
                    </button>
                  </div>

                  <div className="space-y-2 h-[20vh] overflow-y-auto pr-1 custom-scroll">
                    {studentsData.map(
                      (student: StudentResponse, index: number) => (
                        <div
                          key={student._id}
                          onClick={() => navigate(`/Students/${student._id}`)}
                          className="flex items-center justify-between p-3 bg-[var(--bg-light)] rounded-lg hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-50/50 transition-all group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-300 to-blue-500 flex items-center justify-center text-white font-bold text-sm">
                              {index + 1}
                            </div>
                            <div>
                              <p className="font-semibold text-[var(--text-dark)]">
                                {student.name}
                              </p>
                              <p className="text-xs text-[var(--text-gray)]">
                                {student.studentId}
                              </p>
                            </div>
                          </div>
                          <button className="opacity-0 group-hover:opacity-100 p-2 hover:bg-red-50 text-red-600 rounded-lg transition-all">
                            <Trash size={16} />
                          </button>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>
          </Form>
        )}
      </Formik>

      {/* Add Subject Modal */}
      {showAddSubjectModal && (
        <AddSubjectToClass
          id={id || ""}
          subjects={subjectsData || []}
          onClose={() => setShowAddSubjectModal(false)}
        />
      )}

      {/* Add Student Modal */}
      {/* Add Student Modal */}
      {showAddStudentModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] px-6 py-5 relative">
              <h2 className="text-xl font-bold text-white">
                Add Student to Class
              </h2>
              <p className="text-white/90 text-sm mt-1">
                Search and select a student to add to {classData.name}
              </p>
              <button
                onClick={() => {
                  setShowAddStudentModal(false);
                  setSelectedStudent("");
                  setSearch("");
                }}
                className="absolute top-5 right-5 text-white/80 hover:text-white p-2 rounded-lg hover:bg-white/20 transition-all"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
              {/* Search Bar */}
              <div className="flex items-center gap-2 border border-gray-200 px-4 py-3 rounded-xl bg-white mb-4 transition-all hover:border-[var(--primary-soft)] focus-within:border-[var(--primary)] focus-within:shadow-sm">
                <Search size={18} className="text-[var(--text-gray)]" />
                <input
                  type="text"
                  placeholder="Search by student name or ID..."
                  className="w-full outline-none text-sm text-[var(--text-dark)] placeholder:text-[var(--text-gray)]"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              {/* Available Students Count */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-4">
                <p className="text-sm text-blue-800">
                  <span className="font-semibold">
                    {
                      allStudents.filter(
                        (st: StudentResponse) =>
                          (st.classId === null || st.classId._id !== id) &&
                          (st.name
                            .toLowerCase()
                            .includes(search.toLowerCase()) ||
                            st.studentId
                              .toLowerCase()
                              .includes(search.toLowerCase()))
                      ).length
                    }
                  </span>
                  students available to add
                </p>
              </div>

              {/* Student List */}
              <div className="max-h-[400px] overflow-y-auto pr-2 custom-scroll mb-4">
                {allStudents
                  .filter(
                    (st: StudentResponse) =>
                      st.classId === null || st.classId._id !== id
                  )
                  .filter(
                    (st: StudentResponse) =>
                      st.name.toLowerCase().includes(search.toLowerCase()) ||
                      st.studentId.toLowerCase().includes(search.toLowerCase())
                  ).length > 0 ? (
                  <div className="space-y-2">
                    {allStudents
                      .filter(
                        (st: StudentResponse) =>
                          st.classId === null || st.classId._id !== id
                      )
                      .filter(
                        (st: StudentResponse) =>
                          st.name
                            .toLowerCase()
                            .includes(search.toLowerCase()) ||
                          st.studentId
                            .toLowerCase()
                            .includes(search.toLowerCase())
                      )
                      .map((student: StudentResponse) => (
                        <button
                          key={student._id}
                          type="button"
                          onClick={() => setSelectedStudent(student._id)}
                          className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                            selectedStudent === student._id
                              ? "border-[var(--primary)] bg-gradient-to-r from-[var(--primary)]/10 to-[var(--primary-warm)]/10 shadow-md"
                              : "border-gray-200 hover:border-[var(--primary)]/50 hover:bg-gray-50"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold shadow-md flex-shrink-0">
                              {student.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .toUpperCase()
                                .slice(0, 2)}
                            </div>
                            <div className="flex-1">
                              <p className="font-semibold text-[var(--text-dark)]">
                                {student.name}
                              </p>
                              <p className="text-sm text-[var(--text-gray)]">
                                {student.studentId}
                              </p>
                            </div>
                            {selectedStudent === student._id && (
                              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center flex-shrink-0">
                                <svg
                                  className="w-4 h-4 text-white"
                                  fill="none"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path d="M5 13l4 4L19 7"></path>
                                </svg>
                              </div>
                            )}
                          </div>
                        </button>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <UserIcon
                      size={48}
                      className="text-gray-300 mx-auto mb-4"
                    />
                    <p className="font-medium text-[var(--text-gray)]">
                      {search ? "No students found" : "No available students"}
                    </p>
                    <p className="text-sm text-[var(--text-gray)] mt-1">
                      {search
                        ? "Try adjusting your search"
                        : "All students are already assigned to classes"}
                    </p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddStudentModal(false);
                    setSelectedStudent("");
                    setSearch("");
                  }}
                  className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl text-[var(--text-dark)] font-semibold hover:bg-[var(--bg-light)] transition-all"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddStudent}
                  disabled={!selectedStudent}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
                >
                  Add to Class
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
  .custom-scroll::-webkit-scrollbar {
    width: 6px;
  }

  .custom-scroll::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 10px;
  }

  .custom-scroll::-webkit-scrollbar-thumb {
    background: var(--primary);
    border-radius: 10px;
  }

  .custom-scroll::-webkit-scrollbar-thumb:hover {
    background: var(--primary-warm);
  }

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

export default ClassDetails;
