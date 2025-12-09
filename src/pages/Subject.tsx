import { useState, useEffect } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  BookOpen,
  Code,
  GraduationCap,
  Search,
  Filter,
} from "lucide-react";
import AddSubjectModal from "../ui/addSubjectModal";
import { useFetchSubjects } from "../services/queries";
import EditSubjectModal from "../ui/editSubjectModal";
import type { SubjectResponse } from "../types/TypeChecks";
import DeleteSubjectModal from "../ui/deleteSubjectModal";
import useSchoolAccent from "../lib/useSchoolAccent";
import { getAccentVariants, applyAccent } from "../lib/applyAccent";
import { hasPermission } from "../lib/permissions";

const Subjects = () => {
  const Rawuser = localStorage.getItem("auth")
    ? JSON.parse(localStorage.getItem("auth") || "")
    : null;
  const user = Rawuser ? Rawuser.user : "";
  const isTeacher = user.role === "Teacher";

  const { accentColor } = useSchoolAccent();
  useEffect(() => {
    applyAccent(accentColor);
  }, [accentColor]);

  const { primary, primaryWarm } = getAccentVariants(accentColor);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<SubjectResponse>(
    {} as SubjectResponse
  );
  const [search, setSearch] = useState("");
  const { data: subjectsData, isLoading } = useFetchSubjects(
    isTeacher ? { teacherId: user.id } : {}
  );
  const [levelFilter, setLevelFilter] = useState("");

  if (isLoading) return <h1>loading subjects</h1>;
  const subjects = subjectsData?.data || [];

  const filteredSubjects = subjects.filter((subj: SubjectResponse) => {
    const matchesSearch =
      subj.name.toLowerCase().includes(search.toLowerCase()) ||
      subj.code.toLowerCase().includes(search.toLowerCase());
    const matchesLevel = levelFilter ? subj.level === levelFilter : true;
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

  return (
    <section className="w-full p-4 md:p-6 bg-[var(--bg-light)] h-[90vh] overflow-y-auto">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-dark)]">
            Subjects
          </h1>
          <p className="text-sm text-[var(--text-gray)] mt-1">
            Manage subjects across all levels
          </p>
        </div>

        {hasPermission({ id: user.id, role: user.role }, "add:subjects") && (
          <button
            onClick={() => setShowAddModal(true)}
            style={{ background: `linear-gradient(90deg, ${primary}, ${primaryWarm})` }}
            className="flex items-center gap-2 px-4 py-2.5 text-white rounded-xl font-medium hover:shadow-lg transition-all hover:scale-105 active:scale-95"
          >
            <Plus size={18} />
            Add Subject
          </button>
        )}
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--text-gray)]">Total Subjects</p>
              <p className="text-2xl font-bold text-[var(--text-dark)] mt-1">
                {subjects.length}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${primary}, ${primaryWarm})` }}>
              <BookOpen size={24} className="text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--text-gray)]">Primary Level</p>
              <p className="text-2xl font-bold text-[var(--text-dark)] mt-1">
                {
                  subjects.filter((s: SubjectResponse) => s.level === "Primary")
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
              <p className="text-sm text-[var(--text-gray)]">Active Subjects</p>
              <p className="text-2xl font-bold text-[var(--text-dark)] mt-1">
                {subjects.filter((s: SubjectResponse) => s.active).length}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
              <BookOpen size={24} className="text-green-600" />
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
            placeholder="Search subjects by name or code..."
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

      {/* SUBJECT GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredSubjects.map((subj: SubjectResponse) => (
          <div
            key={subj._id}
            className="bg-white border border-gray-100 shadow-sm rounded-xl overflow-hidden hover:shadow-lg transition-all group"
          >
            {/* Header with gradient */}
            <div className="h-2" style={{ background: `linear-gradient(90deg, ${primary}, ${primaryWarm})` }}></div>

            <div className="p-5">
              {/* TITLE & LEVEL */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `linear-gradient(135deg, ${primary}, ${primaryWarm})` }}>
                    <BookOpen size={20} className="text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-[var(--text-dark)]">
                      {subj.name}
                    </h2>
                  </div>
                </div>
              </div>

              {/* CODE & LEVEL */}
              <div className="flex items-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                  <Code size={12} />
                  {subj.code}
                </span>
                <span
                  className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-medium border ${getLevelColor(
                    subj.level
                  )}`}
                >
                  <GraduationCap size={12} className="mr-1" />
                  {subj.level}
                </span>
              </div>

              {/* DESCRIPTION */}
              <p className="text-sm text-[var(--text-gray)] line-clamp-2 mb-4">
                {subj.description}
              </p>
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-500 mb-1">
                  Teachers
                </p>

                {subj.teachers && subj.teachers.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {subj.teachers.map((t) => (
                      <span
                        key={t._id}
                        className="px-2 py-1 text-xs rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] font-medium"
                      >
                        {t.name}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 italic">
                    No assigned teachers
                  </p>
                )}
              </div>
              {/* ACTIONS */}
              {hasPermission(
                { id: user.id, role: user.role },
                "edit_delete:subjects"
              ) && (
                <div className="flex items-center  gap-2 pt-3 border-t border-gray-100">
                  <button
                    onClick={() => {
                      setSelectedSubject(subj);
                      setShowEditModal(true);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 p-2 bg-blue-50 rounded-lg hover:bg-blue-100 text-blue-600 transition-colors font-medium text-sm"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => {
                      setSelectedSubject(subj);
                      setShowDeleteModal(true);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 p-2 bg-red-50 rounded-lg hover:bg-red-100 text-red-600 transition-colors font-medium text-sm"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {filteredSubjects.length === 0 && (
          <div className="col-span-full text-center py-12 text-[var(--text-gray)]">
            <BookOpen size={48} className="text-gray-300 mx-auto mb-4" />
            <p className="font-medium text-lg">No subjects found</p>
            <p className="text-sm">Try adjusting your search or filters</p>
          </div>
        )}
      </div>

      {/* ================= ADD SUBJECT MODAL ================= */}
      {showAddModal && (
        <AddSubjectModal onClose={() => setShowAddModal(false)} />
      )}

      {/* ================= EDIT SUBJECT MODAL ================= */}
      {showEditModal && selectedSubject && (
        <EditSubjectModal
          onClose={() => setShowEditModal(false)}
          subject={selectedSubject}
        />
      )}

      {/* ================= DELETE CONFIRMATION MODAL ================= */}
      {showDeleteModal && selectedSubject && (
        <DeleteSubjectModal
          onClose={() => setShowDeleteModal(false)}
          selectedSubject={selectedSubject}
        />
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

export default Subjects;
