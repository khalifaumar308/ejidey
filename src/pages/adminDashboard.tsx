import {
  Users,
  GraduationCap,
  BookOpen,
  School,
  FileText,
  Bell,
  Award,
  Clock,
  ChevronRight,
  User,
  Target,
} from "lucide-react";
import { useEffect } from "react";
import useSchoolAccent from "../lib/useSchoolAccent";
import { getAccentVariants, applyAccent } from "../lib/applyAccent";
import {
  useFetchUsers,
  useFetchStudents,
  useFetchClasses,
  useFetchSubjects,
  useFetchTemplates,
  useFetchUnreadNotifications,
} from "../services/queries";
import { useNavigate } from "react-router-dom";
import type { StudentResponse, SubjectResponse } from "../types/TypeChecks";

const AdminDashboard = () => {
  const navigate = useNavigate();

  // Fetch all data
  const { data: usersData } = useFetchUsers();
  const { data: studentsData } = useFetchStudents();
  const { data: classesData } = useFetchClasses();
  const { data: subjectsData } = useFetchSubjects();
  const { data: templatesData } = useFetchTemplates();
  const { data: notificationsData } = useFetchUnreadNotifications();

  const users = usersData?.data || [];
  const students = studentsData?.data || [];
  const classes = classesData?.data || [];
  const subjects = subjectsData?.data || [];
  const templates = templatesData?.data || [];
  const unreadNotifications = notificationsData?.data || [];

  // Calculate statistics
  const totalTeachers = users.filter((u) => u.role === "Teacher").length;
  const totalParents = users.filter((u) => u.role === "Parent").length;
  const activeStudents = students.filter(
    (s: StudentResponse) => s.active
  ).length;
  const inactiveStudents = students.length - activeStudents;
  const activeSubjects = subjects.filter(
    (s: SubjectResponse) => s.active
  ).length;

  // Students by gender
  const maleStudents = students.filter(
    (s: StudentResponse) => s.gender === "Male"
  ).length;
  const femaleStudents = students.filter(
    (s: StudentResponse) => s.gender === "Female"
  ).length;

  // Students with results
  const studentsWithResults = students.filter(
    (s: StudentResponse) => s.results?.length > 0
  ).length;
  const studentsWithoutResults = students.length - studentsWithResults;

  // Students with parents assigned
  const studentsWithParents = students.filter(
    (s: StudentResponse) => s.parentId
  ).length;

  // Class distribution by level
  const classByLevel = classes.reduce<Record<string, number>>((acc, cls) => {
    acc[cls.level] = (acc[cls.level] || 0) + 1;
    return acc;
  }, {});

  // Classes with templates assigned
  const classesWithTemplates = classes.filter(
    (c) => c.templates?.length > 0
  ).length;
  const classesWithoutTemplates = classes.length - classesWithTemplates;

  // Recent students (last 5)
  const recentStudents = students
    .sort(
      (a: StudentResponse, b: StudentResponse) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  // Teachers by subject count
  const teachersWithMostSubjects = users
    .filter((u) => u.role === "Teacher")
    .sort((a, b) => (b.subjects?.length || 0) - (a.subjects?.length || 0))
    .slice(0, 5);

  // Classes needing templates
  const classesNeedingTemplates = classes.filter(
    (c) => !c.templates || c.templates.length === 0
  );

  const { accentColor } = useSchoolAccent();

  // Apply accent variables when this page mounts or accent changes
  useEffect(() => {
    applyAccent(accentColor);
  }, [accentColor]);

  const { primary, primaryWarm } = getAccentVariants(accentColor);

  return (
    <section className="p-4 md:p-6 bg-(--bg-light) h-[90vh] overflow-y-auto">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-(--text-dark) mb-2">
            Admin Dashboard
          </h1>
          <p className="text-(--text-gray)">
            Welcome back! Here's your school overview for{" "}
            {new Date().toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
            .
          </p>
        </div>

        {/* Main Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Students */}
          <div
            onClick={() => navigate("/students")}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between mb-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center shadow-md"
                style={{ background: `linear-gradient(135deg, ${primary}, ${primaryWarm})` }}
              >
                <GraduationCap size={24} className="text-white" />
              </div>
              <ChevronRight size={20} className="text-(--text-gray)" />
            </div>
            <h3 className="text-2xl font-bold text-(--text-dark) mb-1">
              {students.length}
            </h3>
            <p className="text-sm text-(--text-gray) mb-3">
              Total Students
            </p>
            <div className="flex items-center gap-4 text-xs">
              <span className="text-green-600 font-medium">
                {activeStudents} active
              </span>
              <span className="text-gray-400">•</span>
              <span className="text-red-600 font-medium">
                {inactiveStudents} inactive
              </span>
            </div>
          </div>

          {/* Total Users */}
          <div
            onClick={() => navigate("/users")}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between mb-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center shadow-md"
                style={{ background: `linear-gradient(135deg, ${primary}, ${primaryWarm})` }}
              >
                <Users size={24} className="text-white" />
              </div>
              <ChevronRight size={20} className="text-(--text-gray)" />
            </div>
            <h3 className="text-2xl font-bold text-(--text-dark) mb-1">
              {users.length}
            </h3>
            <p className="text-sm text-(--text-gray) mb-3">Total Users</p>
            <div className="flex items-center gap-4 text-xs">
              <span className="text-blue-600 font-medium">
                {totalTeachers} teachers
              </span>
              <span className="text-gray-400">•</span>
              <span className="text-green-600 font-medium">
                {totalParents} parents
              </span>
            </div>
          </div>

          {/* Total Classes */}
          <div
            onClick={() => navigate("/classes")}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between mb-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center shadow-md"
                style={{ background: `linear-gradient(135deg, ${primary}, ${primaryWarm})` }}
              >
                <School size={24} className="text-white" />
              </div>
              <ChevronRight size={20} className="text-(--text-gray)" />
            </div>
            <h3 className="text-2xl font-bold text-(--text-dark) mb-1">
              {classes.length}
            </h3>
            <p className="text-sm text-(--text-gray) mb-3">
              Active Classes
            </p>
            <div className="flex items-center gap-4 text-xs">
              <span className="text-green-600 font-medium">
                {classesWithTemplates} with templates
              </span>
              <span className="text-gray-400">•</span>
              <span className="text-orange-600 font-medium">
                {classesWithoutTemplates} pending
              </span>
            </div>
          </div>

          {/* Total Subjects */}
          <div
            onClick={() => navigate("/subjects")}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between mb-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center shadow-md"
                style={{ background: `linear-gradient(135deg, ${primary}, ${primaryWarm})` }}
              >
                <BookOpen size={24} className="text-white" />
              </div>
              <ChevronRight size={20} className="text-(--text-gray)" />
            </div>
            <h3 className="text-2xl font-bold text-(--text-dark) mb-1">
              {subjects.length}
            </h3>
            <p className="text-sm text-(--text-gray) mb-3">
              Total Subjects
            </p>
            <div className="flex items-center gap-4 text-xs">
              <span className="text-green-600 font-medium">
                {activeSubjects} active
              </span>
              <span className="text-gray-400">•</span>
              <span className="text-gray-600 font-medium">
                Across {Object.keys(classByLevel).length} levels
              </span>
            </div>
          </div>
        </div>

        {/* Secondary Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {/* Templates */}
          <div className="rounded-xl border border-blue-200 p-4" style={{ background: `linear-gradient(135deg, ${primary}20, ${primaryWarm}10)` }}>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center shadow-sm" style={{ background: `linear-gradient(135deg, ${primary}, ${primaryWarm})` }}>
                  <FileText size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-(--text-dark)">
                    {templates.length}
                  </h3>
                  <p className="text-xs text-(--text-gray)">Templates</p>
                </div>
              </div>
          </div>

          {/* Notifications */}
          <div className="rounded-xl border border-red-200 p-4" style={{ background: `linear-gradient(135deg, ${primary}10, ${primaryWarm}05)` }}>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center shadow-sm" style={{ background: `linear-gradient(135deg, ${primary}, ${primaryWarm})` }}>
                <Bell size={20} className="text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-(--text-dark)">
                  {unreadNotifications.length}
                </h3>
                <p className="text-xs text-(--text-gray)">Notifications</p>
              </div>
            </div>
          </div>

          {/* Results Generated */}
          <div className="rounded-xl border border-gray-200 p-4" style={{ background: `linear-gradient(135deg, ${primary}10, ${primaryWarm}05)` }}>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center shadow-sm" style={{ background: `linear-gradient(135deg, ${primary}, ${primaryWarm})` }}>
                <Award size={20} className="text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-(--text-dark)">
                  {studentsWithResults}
                </h3>
                <p className="text-xs text-(--text-gray)">
                  Results Generated
                </p>
              </div>
            </div>
          </div>

          {/* Parents Linked */}
          <div className="rounded-xl border border-green-200 p-4" style={{ background: `linear-gradient(135deg, ${primary}10, ${primaryWarm}05)` }}>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center shadow-sm" style={{ background: `linear-gradient(135deg, ${primary}, ${primaryWarm})` }}>
                <User size={20} className="text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-(--text-dark)">
                  {studentsWithParents}
                </h3>
                <p className="text-xs text-(--text-gray)">
                  Parents Linked
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Class Distribution & Recent Classes */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-(--text-dark)">
                  Class Distribution
                </h2>
                <p className="text-sm text-(--text-gray)">
                  {classes.length} classes across{" "}
                  {Object.keys(classByLevel).length} levels
                </p>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              {Object.entries(classByLevel).map(([level, count]) => {
                const percentage = (count / classes.length) * 100;
                const levelClasses = classes.filter((c) => c.level === level);
                return (
                  <div key={level}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-(--text-dark)">
                        {level}
                      </span>
                      <span className="text-sm text-(--text-gray)">
                        {count} {count === 1 ? "class" : "classes"} (
                        {percentage.toFixed(0)}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2">
                      <div
                          className="h-2.5 rounded-full transition-all"
                          style={{ width: `${percentage}%`, background: `linear-gradient(90deg, ${primary}, ${primaryWarm})` }}
                        ></div>
                    </div>
                    {/* Show class names */}
                    <div className="flex flex-wrap gap-2 ml-1">
                      {levelClasses.map((cls) => (
                        <span
                          key={cls._id}
                          className="text-xs px-2 py-1 bg-(--bg-light) rounded-md text-(--text-gray)"
                        >
                          {cls.name} {cls.section && `- ${cls.section}`}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Classes Needing Templates Alert */}
            {classesNeedingTemplates.length > 0 && (
              <div className="mt-6 pt-6 border-t border-gray-100">
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <Target
                      size={20}
                      className="text-yellow-600 shrink-0 mt-0.5"
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold text-yellow-800 mb-1">
                        {classesNeedingTemplates.length}{" "}
                        {classesNeedingTemplates.length === 1
                          ? "Class Needs"
                          : "Classes Need"}{" "}
                        Templates
                      </h3>
                      <p className="text-xs text-yellow-700 mb-2">
                        Assign templates to these classes to enable result
                        generation
                      </p>
                      <div className="space-y-1">
                        {classesNeedingTemplates.slice(0, 3).map((cls) => (
                          <button
                            key={cls._id}
                            onClick={() =>
                              navigate(`/classes/${cls._id}/assign-template`)
                            }
                            className="text-xs text-yellow-700 hover:text-yellow-900 font-medium hover:underline block"
                          >
                            → {cls.name} {cls.section && `- ${cls.section}`}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Recent Students */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                <Clock size={20} className="text-(--primary)" />
                <h2 className="text-lg font-bold text-(--text-dark)">
                  Recent Students
                </h2>
              </div>
            </div>

            <div className="space-y-3">
              {recentStudents.map((student: StudentResponse) => (
                <div
                  key={student._id}
                  onClick={() => navigate(`/students/${student._id}`)}
                  className="flex items-start gap-3 p-3 bg-(--bg-light) rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-(--primary) to-(--primary-warm) flex items-center justify-center shrink-0 text-white font-bold text-sm shadow-sm">
                    {student.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-(--text-dark) truncate">
                      {student.name}
                    </p>
                    <p className="text-xs text-(--text-gray) truncate">
                      {student.classId?.name}{" "}
                      {student.classId?.section &&
                        `- ${student.classId.section}`}
                    </p>
                    <p className="text-xs text-(--text-gray) mt-1">
                      Added {new Date(student.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => navigate("/students")}
              className="w-full mt-4 py-2 text-sm text-(--primary) font-medium hover:bg-(--bg-light) rounded-lg transition-colors"
            >
              View All Students
            </button>
          </div>
        </div>

        {/* Student Demographics & Top Teachers */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Student Demographics */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-(--text-dark) mb-6">
              Student Demographics
            </h2>

            <div className="space-y-6">
              {/* Gender Distribution */}
              <div>
                <h3 className="text-sm font-semibold text-(--text-gray) mb-3">
                  By Gender
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                    <p className="text-2xl font-bold text-blue-700">
                      {maleStudents}
                    </p>
                    <p className="text-xs text-blue-600 mt-1">
                      Male (
                      {((maleStudents / students.length) * 100).toFixed(0)}%)
                    </p>
                  </div>
                  <div className="p-4 bg-pink-50 border border-pink-200 rounded-xl">
                    <p className="text-2xl font-bold text-pink-700">
                      {femaleStudents}
                    </p>
                    <p className="text-xs text-pink-600 mt-1">
                      Female (
                      {((femaleStudents / students.length) * 100).toFixed(0)}%)
                    </p>
                  </div>
                </div>
              </div>

              {/* Results Status */}
              <div>
                <h3 className="text-sm font-semibold text-(--text-gray) mb-3">
                  Results Status
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
                    <p className="text-2xl font-bold text-green-700">
                      {studentsWithResults}
                    </p>
                    <p className="text-xs text-green-600 mt-1">With Results</p>
                  </div>
                  <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl">
                    <p className="text-2xl font-bold text-orange-700">
                      {studentsWithoutResults}
                    </p>
                    <p className="text-xs text-orange-600 mt-1">
                      Pending Results
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Top Teachers by Workload */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-(--text-dark) mb-6">
              Teachers Overview
            </h2>

            <div className="space-y-3">
              {teachersWithMostSubjects.map((teacher) => (
                <div
                  key={teacher._id}
                  onClick={() => navigate(`/users/${teacher._id}`)}
                  className="flex items-center justify-between p-3 bg-(--bg-light) rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-gray-500 to-gray-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                      {teacher.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-(--text-dark)">
                        {teacher.name}
                      </p>
                      <p className="text-xs text-(--text-gray)">
                        {teacher.email}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-(--primary)">
                      {teacher.subjects?.length || 0}
                    </p>
                    <p className="text-xs text-(--text-gray)">subjects</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => navigate("/users")}
              className="w-full mt-4 py-2 text-sm text-(--primary) font-medium hover:bg-(--bg-light) rounded-lg transition-colors"
            >
              View All Teachers
            </button>
          </div>
        </div>
      </div>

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
        }
      `}</style>
    </section>
  );
};

export default AdminDashboard;
