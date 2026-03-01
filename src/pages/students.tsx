import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Users,
  GraduationCap,
  ChevronRight,
  Filter,
  Calendar,
  UserCircle,
} from "lucide-react";
import AddStudentModal from "../ui/addStudents";
import { useFetchStudents } from "../services/queries";
import type { StudentResponse } from "../types/TypeChecks";
import BulkUploadStudentsModal from "../ui/addBulkStudentModal";
import useSchoolAccent from "../lib/useSchoolAccent";
import { getAccentVariants, applyAccent } from "../lib/applyAccent";

const Studentpage = () => {
  const Rawuser = localStorage.getItem("auth")
    ? JSON.parse(localStorage.getItem("auth") || "")
    : null;
  const user = Rawuser ? Rawuser.user : "";
  const isTeacher = user.role === "Teacher";
  const [search, setSearch] = useState("");
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [genderFilter, setGenderFilter] = useState("");
  const [classFilter, setclassFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const { data: studentsDataquery, isLoading } = useFetchStudents(
    isTeacher ? { teacherId: user.id } : {}
  );
  const studentsData: StudentResponse[] = studentsDataquery?.data || [];
  const navigate = useNavigate();

  const { accentColor } = useSchoolAccent();
  useEffect(() => {
    applyAccent(accentColor);
  }, [accentColor]);

  const { primary, primaryWarm } = getAccentVariants(accentColor);

  if (!studentsData || isLoading) {
    return <div>Loading...</div>;
  }
  const filteredStudents = studentsData.filter((student: StudentResponse) => {
    const matchesSearch =
      student.name.toLowerCase().includes(search.toLowerCase()) ||
      student.studentId.toLowerCase().includes(search.toLowerCase()) ||
      `${student.classId?.name || ""} ${student.classId?.section || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesGender = genderFilter ? student.gender === genderFilter : true;
    const matchesStatus = statusFilter
      ? statusFilter === "active"
        ? student.active
        : !student.active
      : true;

    const matchClass = classFilter
      ? student?.classId?.level === classFilter
      : true;
    return matchesSearch && matchesGender && matchesStatus && matchClass;
  });

  // console.log("srudents", studentsData);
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

  const activeCount = studentsData.filter((s) => s.active).length;
  const maleCount = studentsData.filter((s) => s.gender === "Male").length;
  const femaleCount = studentsData.filter((s) => s.gender === "Female").length;

  return (
    <section className="p-4 md:p-6 bg-(--bg-light) h-[90vh] overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-(--text-dark)">
            Students
          </h1>
          <p className="text-sm text-(--text-gray) mt-1">
            Manage all students in your school
          </p>
        </div>

        <div className="flex gap-2">
          <>
            <button
              onClick={() => setShowAddStudent(true)}
              style={{ background: `linear-gradient(90deg, ${primary}, ${primaryWarm})` }}
              className="flex items-center gap-2 px-4 py-2.5 text-white rounded-xl font-medium hover:shadow-lg transition-all hover:scale-105 active:scale-95"
            >
              <Plus size={18} />
              Add Student
            </button>
            <button
              onClick={() => setShowBulkUpload(true)}
              style={{ background: primary }}
              className="px-4 py-2 rounded-xl text-white font-medium hover:scale-105 transition-all"
            >
              Bulk Upload Students
            </button>
          </>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-(--text-gray)">Total Students</p>
              <p className="text-2xl font-bold text-[var(--text-dark)] mt-1">
                {studentsData.length}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${primary}, ${primaryWarm})` }}>
              <Users size={24} className="text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--text-gray)]">Active</p>
              <p className="text-2xl font-bold text-[var(--text-dark)] mt-1">
                {activeCount}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
              <Users size={24} className="text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--text-gray)]">Male</p>
              <p className="text-2xl font-bold text-[var(--text-dark)] mt-1">
                {maleCount}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
              <UserCircle size={24} className="text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--text-gray)]">Female</p>
              <p className="text-2xl font-bold text-[var(--text-dark)] mt-1">
                {femaleCount}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-pink-100 flex items-center justify-center">
              <UserCircle size={24} className="text-pink-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="flex items-center gap-2 border border-gray-200 px-4 py-2.5 rounded-xl bg-white flex-1 transition-all hover:border-(--primary-soft) focus-within:border-(--primary) focus-within:shadow-sm">
          <Search size={18} className="text-[var(--text-gray)]" />
          <input
            type="text"
            placeholder="Search by name, ID or class..."
            className="w-full outline-none text-sm text-[var(--text-dark)] placeholder:text-[var(--text-gray)]"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 border border-gray-200 px-4 py-2.5 rounded-xl bg-white transition-all hover:border-[var(--primary-soft)] focus-within:border-[var(--primary)]">
          <Filter size={18} className="text-[var(--text-gray)]" />
          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="outline-none text-sm text-[var(--text-dark)] bg-transparent cursor-pointer"
          >
            <option value="">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="flex items-center gap-2 border border-gray-200 px-4 py-2.5 rounded-xl bg-white transition-all hover:border-[var(--primary-soft)] focus-within:border-[var(--primary)]">
          <Filter size={18} className="text-[var(--text-gray)]" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="outline-none text-sm text-[var(--text-dark)] bg-transparent cursor-pointer"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <div className="flex items-center gap-2 border border-gray-200 px-4 py-2.5 rounded-xl bg-white transition-all hover:border-[var(--primary-soft)] focus-within:border-[var(--primary)]">
          <Filter size={18} className="text-[var(--text-gray)]" />
          <select
            value={classFilter}
            onChange={(e) => setclassFilter(e.target.value)}
            className="outline-none text-sm text-[var(--text-dark)] bg-transparent cursor-pointer"
          >
            <option value="">All Levels</option>
            <option value="Nursery">Nursery</option>
            <option value="Primary">Primary</option>
          </select>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr style={{ background: `linear-gradient(90deg, ${primary}, ${primaryWarm})` }} className="text-white">
              <th className="text-left p-4 text-sm font-semibold">Student</th>
              <th className="text-left p-4 text-sm font-semibold">Gender</th>
              <th className="text-left p-4 text-sm font-semibold">Age</th>
              <th className="text-left p-4 text-sm font-semibold">
                Student ID
              </th>
              <th className="text-left p-4 text-sm font-semibold">Class</th>
              <th className="text-left p-4 text-sm font-semibold">
                Admission Year
              </th>
              <th className="text-left p-4 text-sm font-semibold">Status</th>
              <th className="p-4"></th>
            </tr>
          </thead>

          <tbody>
            {filteredStudents.map((student: StudentResponse) => (
              <tr
                key={student._id}
                onClick={() => navigate(`${student._id}`)}
                className="border-b border-gray-100 hover:bg-[var(--bg-light)] transition-colors"
              >
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    {student.profilePhoto ? (
                      <img
                        src={student.profilePhoto}
                        alt={student.name}
                        className="w-10 h-10 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md" style={{ background: `linear-gradient(135deg, ${primary}, ${primaryWarm})` }}>
                        {getInitials(student.name)}
                      </div>
                    )} 
                    <div>
                      <p className="font-semibold text-[var(--text-dark)]">
                        {student.name}
                      </p>
                      {student.parentId && (
                        <p className="text-xs text-[var(--text-gray)]">
                          Parent: {student.parentId.name}
                        </p>
                      )}
                    </div>
                  </div>
                </td>

                <td className="p-4 text-sm text-[var(--text-dark)]">
                  {student.gender}
                </td>

                <td className="p-4 text-sm text-[var(--text-dark)]">
                  <div className="flex items-center gap-1">
                    <Calendar size={14} className="text-[var(--text-gray)]" />
                    {calculateAge(student.dateOfBirth)} yrs
                  </div>
                </td>

                <td className="p-4 text-sm text-[var(--text-dark)]">
                  {student.studentId}
                </td>

                <td className="p-4 text-sm">
                  <div className="flex items-center gap-2">
                    <GraduationCap
                      size={16}
                      className="text-[var(--primary)]"
                    />
                    <span className="text-[var(--text-dark)]">
                      {student.classId?.name || "No Class Assigned"}
                      {student.classId?.section
                        ? ` - ${student.classId.section}`
                        : ""}
                    </span>
                  </div>
                </td>

                <td className="p-4 text-sm text-[var(--text-dark)]">
                  {student.admissionYear}
                </td>

                <td className="p-4">
                  <span
                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      student.active
                        ? "bg-green-100 text-green-700 border border-green-200"
                        : "bg-gray-100 text-gray-700 border border-gray-200"
                    }`}
                  >
                    {student.active ? "Active" : "Inactive"}
                  </span>
                </td>

                <td className="p-4 text-right">
                  <button className="p-2 rounded-xl hover:bg-[var(--bg-light)] transition-all">
                    <ChevronRight
                      size={20}
                      className="text-[var(--text-gray)]"
                    />
                  </button>
                </td>
              </tr>
            ))}

            {filteredStudents.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="p-12 text-center text-[var(--text-gray)]"
                >
                  <Users size={48} className="text-gray-300 mx-auto mb-4" />
                  <p className="font-medium text-lg">No students found</p>
                  <p className="text-sm">
                    Try adjusting your search or filters
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* addStudnetModal */}
      {showAddStudent && (
        <AddStudentModal onClose={() => setShowAddStudent(false)} />
      )}
      {showBulkUpload && (
        <BulkUploadStudentsModal onClose={() => setShowBulkUpload(false)} />
      )}
      {/* Mobile Cards */}
      <div className="md:hidden space-y-4">
        {filteredStudents.map((student: StudentResponse) => (
          <div
            key={student._id}
            className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
          >
            <div className="flex items-start gap-3 mb-3">
              {student.profilePhoto ? (
                <img
                  src={student.profilePhoto}
                  alt={student.name}
                  className="w-12 h-12 rounded-xl object-cover"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold shadow-md" style={{ background: `linear-gradient(135deg, ${primary}, ${primaryWarm})` }}>
                  {getInitials(student.name)}
                </div>
              )}
              <div className="flex-1">
                <h3 className="font-bold text-[var(--text-dark)]">
                  {student.name}
                </h3>
                <p className="text-sm text-[var(--text-gray)]">
                  {student.studentId}
                </p>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium mt-1 ${
                    student.active
                      ? "bg-green-100 text-green-700 border border-green-200"
                      : "bg-gray-100 text-gray-700 border border-gray-200"
                  }`}
                >
                  {student.active ? "Active" : "Inactive"}
                </span>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-gray)]">Gender:</span>
                <span className="text-[var(--text-dark)] font-medium">
                  {student.gender}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-gray)]">Age:</span>
                <span className="text-[var(--text-dark)] font-medium">
                  {calculateAge(student.dateOfBirth)} years
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-gray)]">Class:</span>
                <span className="text-[var(--text-dark)] font-medium flex items-center gap-1">
                  <GraduationCap size={14} className="text-[var(--primary)]" />
                  {student.classId?.name || "No Class Assigned"}
                  {student.classId?.section
                    ? ` - ${student.classId.section}`
                    : ""}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-gray)]">Admission:</span>
                <span className="text-[var(--text-dark)] font-medium">
                  {student.admissionYear}
                </span>
              </div>
              {student.parentId && (
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-gray)]">Parent:</span>
                  <span className="text-[var(--text-dark)] font-medium">
                    {student.parentId?.name || "No Parent"}
                  </span>
                </div>
              )}
            </div>

            <button className="w-full mt-3 py-2 bg-[var(--bg-light)] text-[var(--text-dark)] rounded-lg font-medium hover:bg-[var(--primary)]/10 transition-all flex items-center justify-center gap-2">
              View Details
              <ChevronRight size={16} />
            </button>
          </div>
        ))}

        {filteredStudents.length === 0 && (
          <div className="text-center py-12 text-[var(--text-gray)]">
            <Users size={48} className="text-gray-300 mx-auto mb-4" />
            <p className="font-medium text-lg">No students found</p>
            <p className="text-sm">Try adjusting your search or filters</p>
          </div>
        )}
      </div>


    </section>
  );
};

export default Studentpage;
