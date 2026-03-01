import { X, BookOpen, Hash, Layers, FileText } from "lucide-react";
import { useUpdateSubjectMutation } from "../services/mutation";
import type { User } from "../types/TypeChecks";
import { Formik, Form, Field } from "formik";
import type { SubjectResponse } from "../types/TypeChecks";
import { useFetchUsers } from "./../services/queries";
interface EditSubjectModalProps {
  onClose: () => void;
  subject: SubjectResponse;
}

const EditSubjectModal = ({ onClose, subject }: EditSubjectModalProps) => {
  const { mutate: updateSubject } = useUpdateSubjectMutation();
  const { data: usersDataQuery } = useFetchUsers("Teacher");
  const usersData = usersDataQuery?.data || [];

  const normalizedTeachers = Array.isArray(subject.teachers)
    ? subject.teachers.map((t) => (typeof t === "string" ? t : t._id))
    : [];
  const initialValues = {
    teachers: normalizedTeachers,
    name: subject.name,
    code: subject.code,
    level: subject.level,
    description: subject.description || "",
    search: "",
  };
  // console.log(subject);
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white  w-[50%] rounded-2xl shadow-2xl relative animate-scaleIn overflow-hidden">
        {/* Header with Gradient */}
        <div className="bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] px-6 py-5 relative">
          <h2 className="text-2xl font-bold text-white">Edit Subject</h2>
          <p className="text-white/90 text-sm mt-1">
            Update subject information
          </p>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-lg transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Content */}
        <Formik
          initialValues={initialValues}
          onSubmit={(values) => {
            const payload = {
              name: values.name,
              code: values.code,
              level: values.level,
              description: values.description,
              teachers: values.teachers,
            };

            updateSubject({ id: subject._id!, data: payload });
            onClose();
          }}
        >
          {({ values, setFieldValue }) => (
            <Form className="p-6 max-h-[calc(100vh-200px)] overflow-y-auto">
              <div className="space-y-5">
                {/* Subject Name */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                    <BookOpen size={16} className="text-[var(--text-gray)]" />
                    Subject Name
                  </label>
                  <Field
                    name="name"
                    type="text"
                    placeholder="e.g., Mathematics"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none transition-all text-[var(--text-dark)] hover:border-[var(--primary-soft)]"
                  />
                </div>

                {/* Subject Code and Level in Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Subject Code */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                      <Hash size={16} className="text-[var(--text-gray)]" />
                      Subject Code
                    </label>
                    <Field
                      name="code"
                      type="text"
                      placeholder="e.g., MATH101"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none transition-all text-[var(--text-dark)] hover:border-[var(--primary-soft)]"
                    />
                  </div>

                  {/* Level */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                      <Layers size={16} className="text-[var(--text-gray)]" />
                      Level
                    </label>

                    <Field
                      as="select"
                      name="level"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none transition-all text-[var(--text-dark)] cursor-pointer hover:border-[var(--primary-soft)]"
                    >
                      <option value="" className="text-[var(--text-gray)]">
                        Select Level
                      </option>
                      <option value="Nursery">Nursery</option>
                      <option value="Primary">Primary</option>
                      <option value="Secondary">Secondary</option>
                    </Field>
                  </div>
                </div>
                {/* Teachers Searchable Multi-select */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[var(--text-dark)]">
                    Teachers
                  </label>

                  {/* Search Input */}
                  <div className="flex items-center gap-2 border border-gray-200 px-3 py-2 rounded-xl bg-white">
                    <svg
                      className="w-5 h-5 text-gray-500"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M21 21l-4.35-4.35M10 18a8 8 0 100-16 8 8 0 000 16z"
                      />
                    </svg>

                    <input
                      type="text"
                      placeholder="Search teachers..."
                      value={values.search || ""}
                      onChange={(e) => setFieldValue("search", e.target.value)}
                      className="w-full outline-none text-sm"
                    />
                  </div>

                  {/* Selected Chips */}
                  <div className="flex flex-wrap gap-2">
                    {values.teachers.map((id) => {
                      const teacher = usersData.find((u: User) => u._id === id);

                      return (
                        <span
                          key={id}
                          className="px-3 py-1 bg-[var(--primary)]/10 text-[var(--primary)] rounded-xl text-sm font-medium flex items-center gap-2"
                        >
                          {teacher?.name || "Unknown"}
                          <button
                            type="button"
                            onClick={() =>
                              setFieldValue(
                                "teachers",
                                values.teachers.filter((x) => x !== id)
                              )
                            }
                            className="text-[var(--primary)] hover:text-red-600"
                          >
                            ×
                          </button>
                        </span>
                      );
                    })}
                  </div>

                  {/* Filtered Teacher List */}
                  <div className="border border-gray-200 rounded-xl max-h-36  custom-scroll overflow-y-auto p-2 mt-2">
                    {usersData
                      .filter((t: User) =>
                        t.name
                          .toLowerCase()
                          .includes((values.search || "").toLowerCase())
                      )
                      .map((teacher: User) => {
                        const selected = values.teachers.includes(teacher._id!);

                        return (
                          <div
                            key={teacher._id}
                            className={`flex items-center justify-between px-4 py-2 rounded-lg cursor-pointer mb-1 transition-all ${
                              selected
                                ? "bg-[var(--primary-soft)]/20 border border-[var(--primary)]"
                                : "hover:bg-gray-50 border border-gray-200"
                            }`}
                            onClick={() => {
                              if (selected) {
                                setFieldValue(
                                  "teachers",
                                  values.teachers.filter(
                                    (id) => id !== teacher._id
                                  )
                                );
                              } else {
                                setFieldValue("teachers", [
                                  ...values.teachers,
                                  teacher._id,
                                ]);
                              }
                            }}
                          >
                            <span className="text-sm">{teacher.name}</span>

                            <div
                              className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                                selected
                                  ? "bg-[var(--primary)] border-[var(--primary)] text-white"
                                  : "border-gray-300"
                              }`}
                            >
                              {selected && <span>&#10003;</span>}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
                {/* Description */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                    <FileText size={16} className="text-[var(--text-gray)]" />
                    Description
                  </label>
                  <Field
                    as="textarea"
                    name="description"
                    placeholder="Brief description of the subject..."
                    rows={3}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none transition-all text-[var(--text-dark)] resize-none hover:border-[var(--primary-soft)]"
                  />

                  <p className="text-xs text-[var(--text-gray)] ml-1">
                    Optional: Add key topics or learning objectives
                  </p>
                </div>

                {/* Info Box */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <p className="text-sm text-blue-800">
                    <span className="font-semibold">Note:</span> This subject
                    will be available for assignment to teachers and students
                    across the selected level. Subject codes should be unique.
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-col-reverse md:flex-row justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-3 rounded-xl border-2 border-gray-200 bg-white hover:bg-[var(--bg-light)] text-[var(--text-dark)] font-semibold transition-all text-sm"
                  >
                    Cancel
                  </button>

                  <button className="px-6 py-3 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] hover:shadow-lg text-white font-semibold transition-all text-sm hover:scale-105 active:scale-95">
                    Edit Subject
                  </button>
                </div>
              </div>
            </Form>
          )}
        </Formik>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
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
    </div>
  );
};

export default EditSubjectModal;
