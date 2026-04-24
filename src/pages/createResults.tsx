import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  FileText,
  User,
  Target,
  Palette,
  BookOpen,
  Calendar,
  AlertCircle,
  Award,
  MessageSquare,
} from "lucide-react";
import { useFetchStudentById, useFetchTemplateById } from "../services/queries";
import { useAddStudentResultMutation } from "../services/mutation";
import type { ITemplateItem } from "../types/TypeChecks";
interface SubjectScore {
  midterm: string;
  classwork: string;
  homework: string;
  exam: string;
  total: number;
  gpa: string;
}

interface UnifiedFormData {
  // PRIMARY TEMPLATE
  subjects?: Record<string, SubjectScore>;
  behaviouralSkills?: Record<string, string>;
  psychomotorSkills?: Record<string, string>;

  attendance?: {
    schoolOpen?: string;
    present?: string;
    absent?: string;
  };

  comments?: Record<string, string>; // teacher + headteacher

  // NURSERY / MIDTERM — dynamic categories
  dynamic?: {
    [categoryId: string]: {
      [index: number]: string;
    };
  };

  // GENERAL TEMPLATE COMMENTS
  generalComments?: Record<string, string>;
}

interface Category {
  id: string;
  name: string;
  defaultSkills?: string[];
  customSkills?: string[];
  defaultSubjects?: string[];
  customSubjects?: string[];
}

const CreateResults = () => {
  const { id: studentId } = useParams();
  const navigate = useNavigate();
  const { data: studentData, isLoading: studentLoading } = useFetchStudentById(
    studentId || ""
  );
  const templateId = studentData?.classId?.activeTemplate;
  const { data: templateQuery, isLoading: templateLoading } =
    useFetchTemplateById(templateId || "");
  const templateData: ITemplateItem = templateQuery?.data;
  const { mutate: addResult, isPending } = useAddStudentResultMutation(
    studentId || ""
  );

  console.log("Template Data:", templateData);

  // State for form data
  const [formData, setFormData] = useState<UnifiedFormData>({});
  const [comments, setComments] = useState<{ [key: string]: string }>({});

  // Initialize comments from template
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (templateData?.comments) {
      const initialComments: { [key: string]: string } = {};
      Object.keys(templateData.comments).forEach((key) => {
        initialComments[key] = "";
      });
      setComments(initialComments);
    }
  }, [templateData]);

  // Initialize formData with template structure
  useEffect(() => {
    if (templateData) {
      const initialFormData: UnifiedFormData = {};

      const isPrimaryLocal =
        !!templateData.structure?.subjects &&
        templateData.templateType === "Primary";

      const hasSkills = templateData.skillCategories?.length > 0;
      const categoriesLocal: Category[] = hasSkills
        ? templateData.skillCategories
        : templateData.subjectCategories;

      if (isPrimaryLocal) {
        // Initialize subjects
        initialFormData.subjects = {};
        templateData.structure.subjects.forEach((sub) => {
          initialFormData.subjects![sub.name] = {
            midterm: "0",
            classwork: "0",
            homework: "0",
            exam: "0",
            total: 0,
            gpa: "",
          };
        });

        // Initialize behaviouralSkills
        initialFormData.behaviouralSkills = {};
        templateData.structure.behaviouralSkills.forEach((skill) => {
          initialFormData.behaviouralSkills![skill.id] = "F";
        });

        // Initialize psychomotorSkills
        initialFormData.psychomotorSkills = {};
        templateData.structure.psychomotorSkills.forEach((skill) => {
          initialFormData.psychomotorSkills![skill.id] = "F";
        });

        // Initialize comments
        initialFormData.comments = {};
        Object.keys(templateData.structure.comments).forEach((key) => {
          initialFormData.comments![key] = "";
        });
      } else {
        // For secondary/nursery/midterm
        initialFormData.dynamic = {};
        categoriesLocal.forEach((cat) => {
          initialFormData.dynamic![cat.id] = {};
        });
      }

      // Initialize attendance for all templates
      initialFormData.attendance = {
        schoolOpen: "",
        present: "",
        absent: "",
      };

      setFormData(initialFormData);
    }
  }, [templateData]);

  if (studentLoading || templateLoading || !studentData) {
    return (
      <div className="flex items-center justify-center h-[90vh] overflow-y-auto bg-[var(--bg-light)]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[var(--primary)] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[var(--text-gray)]">Loading...</p>
        </div>
      </div>
    );
  }

  if (!templateData) {
    return (
      <div className="flex items-center justify-center h-[90vh] overflow-y-auto bg-[var(--bg-light)]">
        <div className="text-center bg-white p-8 rounded-2xl shadow-sm border">
          <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-[var(--text-dark)] mb-2">
            No Template Found
          </h2>
          <p className="text-[var(--text-gray)] mb-4">
            This student's class doesn't have a template assigned yet.
          </p>
          <button
            onClick={() => navigate(`/students/${studentId}`)}
            className="px-4 py-2 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-lg"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const hasSkills = templateData.skillCategories?.length > 0;
  // const hasSubjects = templateData.subjectCategories?.length > 0;
  const categories: Category[] = hasSkills
    ? templateData.skillCategories
    : templateData.subjectCategories;

  // Get grading scale
  const normalizedgradingScale: Record<string, string> = {};
  templateData.structure.gradingSystem.forEach(
    (g: { score: string; range: string }) =>
      (normalizedgradingScale[g.score] = g.range)
  );
  const gradingScale =
    templateData.gradingScale || normalizedgradingScale || {};
  const hasGradingScale = Object.keys(gradingScale).length > 0;

  // Format label for display (convert camelCase to Title Case)
  const formatLabel = (key: string) => {
    return key
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  };

  const handleInputChange = (
    categoryId: string,
    itemIndex: number,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      dynamic: {
        ...prev.dynamic,
        [categoryId]: {
          ...(prev.dynamic?.[categoryId] || {}),
          [itemIndex]: value,
        },
      },
    }));
  };

  const handleCommentChange = (key: string, value: string) => {
    setComments((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSubmit = () => {
    let payloadData;

    if (isPrimary) {
      // PRIMARY TEMPLATE PAYLOAD
      console.log("Submitting primary template data", formData.subjects);
      payloadData = {
        subjects: formData.subjects || {},
        behaviouralSkills: formData.behaviouralSkills || {},
        psychomotorSkills: formData.psychomotorSkills || {},
        attendance: formData.attendance || {},
        comments: formData.comments || {},
      };
    } else {
      // NURSERY / MIDTERM TEMPLATE PAYLOAD
      payloadData = {
        categories: categories.map((category: Category) => {
          const items = hasSkills
            ? [
                ...(category.defaultSkills || []),
                ...(category.customSkills || []),
              ]
            : [
                ...(category.defaultSubjects || []),
                ...(category.customSubjects || []),
              ];

          return {
            id: category.id,
            name: category.name,
            items: items.map((item: string, index: number) => ({
              label: item,
              value: formData.dynamic?.[category.id]?.[index] || "",
            })),
          };
        }),
        attendance: formData.attendance || {},
        comments: comments,
      };
    }
    console.log(payloadData, "Payload Data before submission");
    const payload = {
      template: templateData._id,
      data: JSON.stringify(payloadData),
      term: templateData.termInfo?.term || "",
      session: templateData.termInfo?.session || "",
      classId: studentData?.classId._id,
      teacherId: studentData?.classId.formMaster?._id || "",
    };

    // console.log("FINAL PAYLOAD SENT TO BACKEND:", payload);

    addResult(payload, {
      onSuccess: () => navigate(`/students/${studentId}`),
    });
  };

  const getProgress = () => {
    const totalItems = categories.reduce(
      (sum: number, cat) =>
        sum +
        (hasSkills
          ? (cat.defaultSkills?.length || 0) + (cat.customSkills?.length || 0)
          : (cat.defaultSubjects?.length || 0) +
            (cat.customSubjects?.length || 0)),
      0
    );

    const filledItems = Object.values(formData).reduce(
      (sum: number, catData) =>
        sum + Object.values(catData || {}).filter((val) => val !== "").length,
      0
    );

    const progress = totalItems > 0 ? (filledItems / totalItems) * 100 : 0;
    return Math.min(Math.round(progress), 100); // Cap at 100%
  };
  const isPrimary =
    !!templateData.structure?.subjects &&
    templateData.templateType === "Primary";

  // Get grade for a score
  const getGradeForScore = (score: number) => {
    for (const [grade, range] of Object.entries(gradingScale)) {
      const [min, max] = (range as string).split("-").map(Number);
      if (score >= min && score <= max) {
        return grade;
      }
    }
    return "";
  };

  return (
    <section className="w-full relative p-4 md:p-6 bg-[var(--bg-light)] h-[90vh] overflow-y-auto">
      <div className="max-w-6xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate(`/students/${studentId}`)}
          className="flex items-center gap-2 text-[var(--text-gray)] hover:text-[var(--text-dark)] mb-6 transition-colors"
        >
          <ArrowLeft size={20} />
          <span className="font-medium">Back to Student</span>
        </button>

        {/* Header */}
        <div className="bg-white sticky top-0 z-10 rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center">
                <FileText size={32} className="text-white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-dark)]">
                  Create Report Card
                </h1>
                <p className="text-sm text-[var(--text-gray)] mt-1">
                  {templateData.templateName} - {templateData.termInfo?.term}{" "}
                  {templateData.termInfo?.session}
                </p>
              </div>
            </div>
          </div>

          {/* Student Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-3">
              <User size={20} className="text-[var(--text-gray)]" />
              <div>
                <p className="text-xs text-[var(--text-gray)]">Student</p>
                <p className="font-semibold text-[var(--text-dark)]">
                  {studentData.name}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar size={20} className="text-[var(--text-gray)]" />
              <div>
                <p className="text-xs text-[var(--text-gray)]">Class</p>
                <p className="font-semibold text-[var(--text-dark)]">
                  {studentData.classId.name}{" "}
                  {studentData.classId.section &&
                    `- ${studentData.classId.section}`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <FileText size={20} className="text-[var(--text-gray)]" />
              <div>
                <p className="text-xs text-[var(--text-gray)]">Template</p>
                <p className="font-semibold text-[var(--text-dark)]">
                  {templateData.templateType}
                </p>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-[var(--text-dark)]">
                Completion Progress
              </span>
              <span className="text-sm font-semibold text-[var(--primary)]">
                {getProgress()}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div
                className="bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${getProgress()}%` }}
              ></div>
            </div>
            {getProgress() === 100 && (
              <p className="text-xs text-green-600 mt-2 font-medium">
                ✓ All fields completed! Ready to save.
              </p>
            )}
          </div>
        </div>

        {/* Grading Scale Info */}
        {hasGradingScale && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Award size={20} className="text-[var(--primary)]" />
              <h2 className="text-lg font-bold text-[var(--text-dark)]">
                Grading Scale
              </h2>
            </div>
            <div className="flex justify-between gap-3">
              {Object.entries(gradingScale).map(([grade, range]) => (
                <div
                  key={grade}
                  className="bg-gradient-to-br flex-1 from-[var(--bg-light)] to-white border border-gray-200 rounded-xl p-3 text-center"
                >
                  <p className="text-2xl font-bold text-[var(--primary)] mb-1">
                    {grade}
                  </p>
                  <p className="text-xs text-[var(--text-gray)]">
                    {range as string}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Assessment Form */}
        <div className="space-y-6">
          {categories?.map((category: Category) => {
            const items = hasSkills
              ? [
                  ...(category.defaultSkills || []),
                  ...(category.customSkills || []),
                ]
              : [
                  ...(category.defaultSubjects || []),
                  ...(category.customSubjects || []),
                ];

            return (
              <div
                key={category.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
              >
                <h2 className="text-xl font-bold text-[var(--text-dark)] mb-4">
                  {category.name}
                </h2>

                <div className="space-y-3">
                  {items.map((item: string, index: number) => {
                    const currentValue =
                      formData.dynamic?.[category.id]?.[index] || "";
                    const numericValue = parseInt(currentValue);
                    const currentGrade =
                      !isNaN(numericValue) && hasGradingScale
                        ? getGradeForScore(numericValue)
                        : "";

                    return (
                      <div
                        key={index}
                        className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-[var(--bg-light)] rounded-xl gap-3"
                      >
                        <div className="flex-1">
                          <p className="text-sm font-medium text-[var(--text-dark)]">
                            {item}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          {hasSkills ? (
                            // Skills-based rating (for Nursery templates)
                            <select
                              value={currentValue}
                              onChange={(e) =>
                                handleInputChange(
                                  category.id,
                                  index,
                                  e.target.value
                                )
                              }
                              className="w-48 border border-gray-200 px-4 py-2 rounded-lg outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 cursor-pointer"
                            >
                              <option value="">Select Rating</option>
                              {Object.entries(gradingScale).map(
                                ([grade, range]) => (
                                  <option key={grade} value={grade}>
                                    {grade} ({range as string})
                                  </option>
                                )
                              )}
                            </select>
                          ) : (
                            // Subject-based scoring
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                min="0"
                                max={templateData.maxMarks || 100}
                                value={currentValue}
                                onChange={(e) =>
                                  handleInputChange(
                                    category.id,
                                    index,
                                    e.target.value
                                  )
                                }
                                className="w-20 border border-gray-200 px-3 py-2 rounded-lg outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 text-center font-semibold"
                                placeholder="0"
                              />
                              <span className="text-sm text-[var(--text-gray)]">
                                / {templateData.maxMarks || 100}
                              </span>
                              {currentGrade && (
                                <span className="ml-2 px-3 py-1 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-lg text-sm font-bold">
                                  {currentGrade}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
          {/* PRIMARY TEMPLATE RENDER */}
          {isPrimary && (
            <div className="space-y-6">
              {/* SUBJECTS */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-xl font-bold text-[var(--text-dark)] mb-6 flex items-center gap-2">
                  <BookOpen size={24} className="text-[var(--primary)]" />
                  Subjects & Scores
                </h2>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gradient-to-r from-[var(--primary)]/10 to-[var(--primary-warm)]/10 border-b-2 border-[var(--primary)]">
                        <th className="p-3 text-left font-bold text-[var(--text-dark)]">
                          Subject
                        </th>
                        <th className="p-3 text-center font-bold text-[var(--text-dark)]">
                          Midterm (20)
                        </th>
                        <th className="p-3 text-center font-bold text-[var(--text-dark)]">
                          Classwork (10)
                        </th>
                        <th className="p-3 text-center font-bold text-[var(--text-dark)]">
                          Homework (10)
                        </th>
                        <th className="p-3 text-center font-bold text-[var(--text-dark)]">
                          Exam (60)
                        </th>
                        <th className="p-3 text-center font-bold text-[var(--text-dark)]">
                          Total
                        </th>
                        <th className="p-3 text-center font-bold text-[var(--text-dark)]">
                          Grade
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {templateData.structure.subjects.map(
                        (sub, idx: number) => {
                          const subjectState = formData.subjects?.[sub.id] || {
                            midterm: "",
                            classwork: "",
                            homework: "",
                            exam: "",
                            total: 0,
                            gpa: "",
                          };

                          const updateSubject = (
                            field: string,
                            value: string
                          ) => {
                            const updated = {
                              ...subjectState,
                              [field]: value,
                            };

                            const m = parseInt(updated.midterm || "0");
                            const c = parseInt(updated.classwork || "0");
                            const h = parseInt(updated.homework || "0");
                            const e = parseInt(updated.exam || "0");

                            updated.total = m + c + h + e;
                            updated.gpa =
                              !isNaN(updated.total) && hasGradingScale
                                ? getGradeForScore(updated.total)
                                : "";

                            setFormData((prev) => ({
                              ...prev,
                              subjects: {
                                ...prev.subjects,
                                [sub.id]: updated,
                              },
                            }));
                          };

                          return (
                            <tr
                              key={sub.id}
                              className={`border-b border-gray-100 hover:bg-[var(--bg-light)] transition-colors ${
                                idx % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                              }`}
                            >
                              <td className="p-3 font-semibold text-[var(--text-dark)]">
                                {sub.name}
                              </td>

                              <td className="p-3">
                                <input
                                  type="number"
                                  placeholder="0"
                                  value={subjectState.midterm}
                                  onChange={(e) =>
                                    updateSubject("midterm", e.target.value)
                                  }
                                  className="w-20 border border-gray-200 px-2 py-2 rounded-lg text-center outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                                />
                              </td>

                              <td className="p-3">
                                <input
                                  type="number"
                                  placeholder="0"
                                  value={subjectState.classwork}
                                  onChange={(e) =>
                                    updateSubject("classwork", e.target.value)
                                  }
                                  className="w-20 border border-gray-200 px-2 py-2 rounded-lg text-center outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                                />
                              </td>

                              <td className="p-3">
                                <input
                                  type="number"
                                  placeholder="0"
                                  value={subjectState.homework}
                                  onChange={(e) =>
                                    updateSubject("homework", e.target.value)
                                  }
                                  className="w-20 border border-gray-200 px-2 py-2 rounded-lg text-center outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                                />
                              </td>

                              <td className="p-3">
                                <input
                                  type="number"
                                  placeholder="0"
                                  value={subjectState.exam}
                                  onChange={(e) =>
                                    updateSubject("exam", e.target.value)
                                  }
                                  className="w-20 border border-gray-200 px-2 py-2 rounded-lg text-center outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                                />
                              </td>

                              <td className="p-3 text-center">
                                <span className="inline-block px-3 py-1 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white font-bold rounded-lg">
                                  {subjectState.total}
                                </span>
                              </td>

                              <td className="p-3 text-center">
                                {subjectState.gpa && (
                                  <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 font-bold rounded-lg">
                                    {subjectState.gpa}
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        }
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* BEHAVIOURAL SKILLS */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-xl font-bold mb-6 text-[var(--text-dark)] flex items-center gap-2">
                  <Target size={24} className="text-[var(--primary)]" />
                  Behavioural Skills
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {templateData.structure.behaviouralSkills.map((skill) => {
                    const skillValue =
                      formData.behaviouralSkills?.[skill.id] || "";

                    const updateSkill = (value: string) => {
                      setFormData((prev) => ({
                        ...prev,
                        behaviouralSkills: {
                          ...prev.behaviouralSkills,
                          [skill.id]: value,
                        },
                      }));
                    };

                    return (
                      <div
                        key={skill.id}
                        className="flex items-center justify-between border border-gray-200 p-4 rounded-xl hover:border-[var(--primary)]/50 transition-all"
                      >
                        <p className="font-semibold text-[var(--text-dark)]">
                          {skill.name}
                        </p>

                        <select
                          value={skillValue}
                          onChange={(e) => updateSkill(e.target.value)}
                          className="border border-gray-200 px-4 py-2 rounded-lg outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all cursor-pointer"
                        >
                          <option value="">Select</option>
                          {Object.keys(gradingScale).map((grade) => (
                            <option key={grade} value={grade}>
                              {grade} ({gradingScale[grade]})
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* PSYCHOMOTOR SKILLS */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-xl font-bold mb-6 text-[var(--text-dark)] flex items-center gap-2">
                  <Palette size={24} className="text-[var(--primary)]" />
                  Psychomotor Skills
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {templateData.structure.psychomotorSkills.map((skill) => {
                    const skillValue =
                      formData.psychomotorSkills?.[skill.id] || "";

                    const updateSkill = (value: string) => {
                      setFormData((prev) => ({
                        ...prev,
                        psychomotorSkills: {
                          ...prev.psychomotorSkills,
                          [skill.id]: value,
                        },
                      }));
                    };

                    return (
                      <div
                        key={skill.id}
                        className="flex items-center justify-between border border-gray-200 p-4 rounded-xl hover:border-[var(--primary)]/50 transition-all"
                      >
                        <p className="font-semibold text-[var(--text-dark)]">
                          {skill.name}
                        </p>

                        <select
                          value={skillValue}
                          onChange={(e) => updateSkill(e.target.value)}
                          className="border border-gray-200 px-4 py-2 rounded-lg outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all cursor-pointer"
                        >
                          <option value="">Select</option>
                          {Object.keys(gradingScale).map((grade) => (
                            <option key={grade} value={grade}>
                              {grade} ({gradingScale[grade]})
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* COMMENTS */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-xl font-bold mb-6 text-[var(--text-dark)] flex items-center gap-2">
                  <MessageSquare size={24} className="text-[var(--primary)]" />
                  Comments & Remarks
                </h2>

                <div className="space-y-4">
                  {Object.keys(templateData.structure.comments).map((key) => {
                    const value = formData.comments?.[key] || "";

                    const update = (val: string) => {
                      setFormData((prev) => ({
                        ...prev,
                        comments: {
                          ...prev.comments,
                          [key]: val,
                        },
                      }));
                    };

                    return (
                      <div key={key}>
                        <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">
                          {key === "teacher"
                            ? "Teacher's Comment"
                            : "Head Teacher's Comment"}
                        </label>

                        <textarea
                          rows={4}
                          value={value}
                          onChange={(e) => update(e.target.value)}
                          className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all resize-none"
                          placeholder={`Write ${
                            key === "teacher" ? "teacher's" : "head teacher's"
                          } comment...`}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Dynamic Comments Section */}
          {Object.keys(templateData.comments || {}).length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center gap-2 mb-4">
                <MessageSquare size={20} className="text-[var(--primary)]" />
                <h2 className="text-xl font-bold text-[var(--text-dark)]">
                  Comments & Feedback
                </h2>
              </div>

              <div className="space-y-4">
                {Object.keys(templateData.comments).map((commentKey) => (
                  <div key={commentKey}>
                    <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">
                      {formatLabel(commentKey)}
                    </label>
                    <textarea
                      rows={4}
                      value={comments[commentKey] || ""}
                      onChange={(e) =>
                        handleCommentChange(commentKey, e.target.value)
                      }
                      className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 resize-none"
                      placeholder={`Enter ${formatLabel(
                        commentKey
                      ).toLowerCase()}...`}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ATTENDANCE - Available for all templates */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-bold mb-6 text-[var(--text-dark)] flex items-center gap-2">
              <Calendar size={24} className="text-[var(--primary)]" />
              Attendance Record
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {["schoolOpen", "present", "absent"].map((field) => {
                const value =
                  formData.attendance?.[
                    field as "schoolOpen" | "present" | "absent"
                  ] || "";

                const update = (val: string) => {
                  setFormData((prev) => ({
                    ...prev,
                    attendance: {
                      ...prev.attendance,
                      [field]: val,
                    },
                  }));
                };

                const labels = {
                  schoolOpen: "School Days Open",
                  present: "Days Present",
                  absent: "Days Absent",
                };

                return (
                  <div key={field}>
                    <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">
                      {labels[field as keyof typeof labels]}
                    </label>
                    <input
                      type="number"
                      value={value}
                      onChange={(e) => update(e.target.value)}
                      placeholder="0"
                      className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pb-6">
            <button
              type="button"
              onClick={() => navigate(`/students/${studentId}`)}
              className="flex-1 px-6 py-3 border-2 border-gray-200 rounded-xl text-[var(--text-dark)] font-semibold hover:bg-[var(--bg-light)] transition-all"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isPending}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isPending ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save size={20} />
                  Save Report Card
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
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

export default CreateResults;
