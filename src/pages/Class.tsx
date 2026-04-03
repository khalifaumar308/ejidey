/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  BookOpen,
  GraduationCap,
  Users,
  User,
  Search,
  Filter,
} from "lucide-react";
import AddClassModal from "../ui/addClassModal";
import EditClassModal from "../ui/editClassMoal";
import type { IClassItem } from "../types/TypeChecks";
import { useFetchClasses } from "../services/queries";
import { useNavigate } from "react-router-dom";
import { useDeleteClassMutation } from "../services/mutation";
import { hasPermission } from "../lib/permissions";
import useSchoolAccent from "../lib/useSchoolAccent";
import applyAccent from "../lib/applyAccent";

const ClassPage = () => {
  const Rawuser = localStorage.getItem("auth")
    ? JSON.parse(localStorage.getItem("auth") || "")
    : null;
  const user = Rawuser ? Rawuser.user : "";
  const isTeacher = user.role === "Teacher";

  const {
    data: classesData,
    isLoading,
    isError,
  } = useFetchClasses(isTeacher ? { teacherId: user.id } : undefined);
  const [showAddModal, setShowAddModal] = useState(false);
  const { mutate: deleteClass } = useDeleteClassMutation();
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedClass, setSelectedClass] = useState<IClassItem | null>(null);
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("");

  const navigate = useNavigate();

  const { accentColor } = useSchoolAccent();
  useEffect(() => {
    applyAccent(accentColor);
  }, [accentColor]);

  if (isLoading) {
    return <div>Loading...</div>;
  }
  if (isError) {
    return <div>Error loading classes.</div>;
  }
  const classes = classesData?.data || [];
  // console.log("classesData", classes);

  const filteredClasses = classes.filter((cls) => {
    const matchesSearch =
      cls.name.toLowerCase().includes(search.toLowerCase()) ||
      cls.section?.toLowerCase().includes(search.toLowerCase()) ||
      cls.formMaster?.name.toLowerCase().includes(search.toLowerCase());
    const matchesLevel = levelFilter ? cls.level === levelFilter : true;
    return matchesSearch && matchesLevel;
  });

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

  const totalStudents = 0;

  return (
    <section className="w-full p-4 md:p-6 bg-[var(--bg-light)] h-[90vh] overflow-y-auto">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-dark)]">
            Classes
          </h1>
          <p className="text-sm text-[var(--text-gray)] mt-1">
            Manage all classes in your school
          </p>
        </div>

        {hasPermission({ id: user.id, role: user.role }, "add:classes") && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-xl font-medium hover:shadow-lg transition-all hover:scale-105 active:scale-95"
          >
            <Plus size={18} />
            Add Class
          </button>
        )}
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--text-gray)]">Total Classes</p>
              <p className="text-2xl font-bold text-[var(--text-dark)] mt-1">
                {classes.length}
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
              <p className="text-sm text-[var(--text-gray)]">Total Students</p>
              <p className="text-2xl font-bold text-[var(--text-dark)] mt-1">
                {totalStudents}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
              <Users size={24} className="text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--text-gray)]">Primary Level</p>
              <p className="text-2xl font-bold text-[var(--text-dark)] mt-1">
                {classes.filter((c) => c.level === "Primary").length}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
              <GraduationCap size={24} className="text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--text-gray)]">Secondary Level</p>
              <p className="text-2xl font-bold text-[var(--text-dark)] mt-1">
                {classes.filter((c) => c.level === "Secondary").length}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
              <GraduationCap size={24} className="text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* SEARCH + FILTER BAR */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="flex items-center gap-2 border border-gray-200 px-4 py-2.5 rounded-xl bg-white flex-1 transition-all hover:border-[var(--primary-soft)] focus-within:border-[var(--primary)] focus-within:shadow-sm">
          <Search size={18} className="text-[var(--text-gray)]" />
          <input
            type="text"
            placeholder="Search classes, sections, or form masters..."
            className="w-full outline-none text-sm text-[var(--text-dark)] placeholder:text-[var(--text-gray)]"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 border border-gray-200 px-4 py-2.5 rounded-xl bg-white transition-all hover:border-[var(--primary-soft)] focus-within:border-[var(--primary)]">
          <Filter size={18} className="text-[var(--text-gray)]" />
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="outline-none text-sm text-[var(--text-dark)] bg-transparent cursor-pointer"
          >
            <option value="">All Levels</option>
            <option value="Nursery">Nursery</option>
            <option value="Primary">Primary</option>
            <option value="Secondary">Secondary</option>
          </select>
        </div>
      </div>

      {/* CLASS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredClasses.map((cls) => (
          <div
            key={cls._id}
            onClick={() => navigate(`${cls._id}`)}
            className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all group"
          >
            {/* Gradient Header */}
            <div className="h-2 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)]"></div>

            <div className="p-5">
              {/* CLASS NAME & LEVEL */}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h2 className="text-xl font-bold text-[var(--text-dark)] mb-1">
                    {cls.name}
                    {cls.section && (
                      <span className="text-[var(--primary)] text-base ml-2">
                        ({cls.section})
                      </span>
                    )}
                  </h2>
                  <span
                    className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-medium border ${getLevelColor(
                      cls.level
                    )}`}
                  >
                    <GraduationCap size={12} className="mr-1" />
                    {cls.level}
                  </span>
                </div>
              </div>

              {/* DETAILS GRID */}
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 p-2 bg-[var(--bg-light)] rounded-lg">
                  <User className=" w-3.5 h-3.5 text-[var(--text-gray)]" />
                  <div>
                    <p className="text-xs text-[var(--text-gray)]">
                      Form Master
                    </p>
                    <p className="text-sm font-semibold text-[var(--text-dark)]">
                      {cls.formMaster?.name}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 p-2 bg-[var(--bg-light)] rounded-lg">
                  <BookOpen className="w-3.5 h-3.5 text-[var(--text-gray)]" />
                  {cls.level === "Secondary" ? (
                    <div>
                      <p className="text-xs text-[var(--text-gray)]">Template</p>
                      <p className="text-xs font-semibold text-[var(--text-dark)]">
                        
                        Secondary - {(cls.activeTemplate as any)?.name}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs text-[var(--text-gray)]">Template</p>
                      <p className="text-xs font-semibold text-[var(--text-dark)]">
                        {cls.activeTemplate?.templateType} -{" "}
                        {cls.activeTemplate?.templateName}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* DESCRIPTION */}
              <p className="text-sm text-[var(--text-gray)] line-clamp-2 mb-4">
                {cls.description}
              </p>

              {/* STATS BAR */}
              <div className="flex items-center justify-between p-3 bg-gradient-to-r from-[var(--primary)]/10 to-[var(--primary-warm)]/10 rounded-lg mb-4">
                <div className="flex items-center gap-2">
                  <Users size={18} className="text-[var(--primary)]" />
                  <span className="text-sm font-semibold text-[var(--text-dark)]">
                    {cls.studentCount} Students
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen size={18} className="text-[var(--primary)]" />
                  <span className="text-sm font-semibold text-[var(--text-dark)]">
                    {cls.subjects.length} Subjects
                  </span>
                </div>
              </div>

              {/* ACTIONS */}
              {hasPermission(
                { id: user.id, role: user.role },
                "edit_delete:classes"
              ) && (
                <div className="flex gap-2 pt-3 border-t border-gray-100">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedClass(cls);
                      setShowEditModal(true);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors font-medium text-sm"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedClass(cls);
                      setShowDeleteModal(true);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium text-sm"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {filteredClasses.length === 0 && (
          <div className="col-span-full text-center py-12 text-[var(--text-gray)]">
            <GraduationCap size={48} className="text-gray-300 mx-auto mb-4" />
            <p className="font-medium text-lg">No classes found</p>
            <p className="text-sm">Try adjusting your search or filters</p>
          </div>
        )}
      </div>

      {/* ================= ADD CLASS MODAL ================= */}
      {showAddModal && <AddClassModal onClose={() => setShowAddModal(false)} />}

      {/* ================= EDIT CLASS MODAL ================= */}
      {showEditModal && selectedClass && (
        <EditClassModal
          onClose={() => setShowEditModal(false)}
          classData={selectedClass}
        />
      )}

      {/* ================= DELETE CONFIRMATION ================= */}
      {showDeleteModal && selectedClass && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 animate-scaleIn">
            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <Trash2 size={32} className="text-red-600" />
            </div>

            <h2 className="text-xl font-bold text-center mb-2 text-[var(--text-dark)]">
              Delete Class
            </h2>

            <p className="text-[var(--text-gray)] text-center mb-6">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[var(--text-dark)]">
                {selectedClass.name}{" "}
                {selectedClass.section && `(${selectedClass.section})`}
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
                onClick={() => {
                  deleteClass(selectedClass._id);
                  setShowDeleteModal(false);
                }}
                className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }

        .animate-scaleIn {
          animation: scaleIn 0.3s ease-out;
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
    </section>
  );
};

export default ClassPage;
