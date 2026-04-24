/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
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
import {
  useFetchStudentById,
  useFetchTemplateById,
  useFetchStudentResult,
} from "../services/queries";
import { useUpdateStudentResultMutation } from "../services/mutation";
import type { ITemplateItem, IResultResponseData } from "../types/TypeChecks";

/**
 * EditResults Component
 *
 * Allows teachers to edit existing student results for Primary, Nursery, and Custom templates.
 * Features include:
 * - Edit subject scores and grades for Primary templates
 * - Update behavioral and psychomotor skills
 * - Modify attendance records
 * - Edit teacher and head teacher comments
 * - Support for dynamic categories (Nursery, Midterm templates)
 * - Full responsiveness for mobile and desktop
 */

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

  comments?: Record<string, string>;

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

/**
 * Result data structure from API
 */
interface ParsedResultData {
  subjects?: Record<string, SubjectScore>;
  behaviouralSkills?: Record<string, string>;
  psychomotorSkills?: Record<string, string>;
  attendance?: Record<string, string>;
  comments?: Record<string, string>;
  categories?: Array<{
    id: string;
    name: string;
    items: Array<{ label: string; value: string }>;
  }>;
}

const EditResults = () => {
  const { resultId, studentId } = useParams<{
    resultId: string;
    studentId: string;
  }>();
  const navigate = useNavigate();
  // console.log("Editing result:", { resultId, studentId });

  // Fetch existing result
  const {
    data: resultResponse,
    isLoading: resultLoading,
    isError: resultError,
  } = useFetchStudentResult(studentId || "", resultId || "");

  const existingResult = resultResponse?.data as
    | IResultResponseData
    | undefined;

  // Fetch student data
  const { data: studentData, isLoading: studentLoading } = useFetchStudentById(
    studentId || ""
  );

  // Fetch template data
  const { data: templateQuery, isLoading: templateLoading, refetch } =
    useFetchTemplateById((existingResult?.template as any)?._id || "");
  const templateData: ITemplateItem = templateQuery?.data;

  // console.log("Fetched data:", { existingResult, templateData });
  // Mutation for updating result
  const { mutate: updateResult, isPending } =
    useUpdateStudentResultMutation();

  useEffect(() => {
    if (existingResult) {
      refetch();
    }
  }, [existingResult, refetch]);
  // State for form data
  const [formData, setFormData] = useState<UnifiedFormData>({});
  const [comments, setComments] = useState<Record<string, string>>({});

  /**
   * Initialize form with existing result data
   */
  useEffect(() => {
    if (existingResult && templateData) {
      try {
        const parsedData: ParsedResultData = JSON.parse(
          existingResult.data
        );
        // console.log(parsedData.subjects, "Parsed Data Subjectsss")

        const isPrimaryTemplate =
          !!templateData.structure?.subjects &&
          templateData.templateType === "Primary";

        if (isPrimaryTemplate && parsedData.subjects) {
          const nSubjects: Record<string, SubjectScore> = {}
          const templeteSubjects = templateData.structure.subjects;
          Object.entries(parsedData.subjects || {}).forEach(([key, value]) => {
            const matchingSub = templeteSubjects.find((s) => s.id === key || s.name === key)?.name || key;
            // console.log(matchingSub, "Matching subject for", value)
            nSubjects[matchingSub] = {
              ...value,
            };
          });
          // console.log("nsubjects", nSubjects, "nsubjects");
          // console.log("templateSubjects", parsedData.subjects, "templateSubjects");
          setFormData({
            subjects: nSubjects,
            behaviouralSkills: parsedData.behaviouralSkills || {},
            psychomotorSkills: parsedData.psychomotorSkills || {},
            attendance: parsedData.attendance || {},
            comments: parsedData.comments || {},
          });
        } else if (parsedData.categories) {
          // For Nursery/Midterm templates
          const dynamicData: UnifiedFormData["dynamic"] = {};

          parsedData.categories.forEach((category) => {
            dynamicData[category.id] = {};
            category.items.forEach((item, index) => {
              dynamicData[category.id]![index] = item.value;
            });
          });

          setFormData({
            dynamic: dynamicData,
            attendance: parsedData.attendance || {},
          });
          setComments(parsedData.comments || {});
        }
      } catch (error) {
        console.error("Error parsing result data:", error);
      }
    }
  }, [existingResult, templateData]);

  /**
   * Initialize comments from template
   */
  useEffect(() => {
    if (templateData?.comments) {
      const initialComments: Record<string, string> = {};
      Object.keys(templateData.comments).forEach((key) => {
        initialComments[key] = "";
      });
      setComments(initialComments);
    }
  }, [templateData]);

  // Determine if loading
  const isLoading = resultLoading || templateLoading || studentLoading || !studentData;

  // Show error state
  if (resultError) {
    return (
      <section className="w-full relative p-4 md:p-6 bg-[var(--bg-light)] min-h-[90vh] flex items-center justify-center">
        <div className="max-w-2xl w-full">
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 flex items-start gap-4">
            <AlertCircle
              size={24}
              className="text-red-600 flex-shrink-0 mt-1"
            />
            <div>
              <h3 className="text-lg font-bold text-red-900 mb-1">
                Error Loading Result
              </h3>
              <p className="text-red-800 mb-4">
                Unable to load the result. The record may not exist or you may
                not have permission to view it.
              </p>
              <button
                onClick={() => navigate(-1)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Show loading state
  if (isLoading) {
    return (
      <section className="w-full relative p-4 md:p-6 bg-[var(--bg-light)] h-[90vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[var(--primary)]/20 border-t-[var(--primary)] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[var(--text-gray)]">Loading result details...</p>
        </div>
      </section>
    );
  }

  if (!templateData) {
    return (
      <section className="w-full relative p-4 md:p-6 bg-[var(--bg-light)] min-h-[90vh]">
        <div className="max-w-2xl mx-auto flex items-center justify-center h-96">
          <div className="text-center bg-white p-8 rounded-2xl shadow-sm border">
            <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-[var(--text-dark)] mb-2">
              No Template Found
            </h2>
            <p className="text-[var(--text-gray)]">
              The template for this result could not be found.
            </p>
          </div>
        </div>
      </section>
    );
  }

  // Helper functions
  const hasSkills = templateData.skillCategories?.length > 0;
  const categories: Category[] = hasSkills
    ? templateData.skillCategories
    : templateData.subjectCategories;

  const normalizedGradingScale: Record<string, string> = {};
  templateData?.structure?.gradingSystem.forEach(
    (g: { score: string; range: string }) =>
      (normalizedGradingScale[g.score] = g.range)
  );
  const gradingScale =
    templateData?.gradingScale || normalizedGradingScale || {};
  const hasGradingScale = Object.keys(gradingScale).length > 0;

  const isPrimary =
    !!templateData.structure?.subjects &&
    templateData.templateType === "Primary";

  const formatLabel = (key: string): string => {
    return key
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  };

  const getGradeForScore = (score: number): string => {
    for (const [grade, range] of Object.entries(gradingScale)) {
      const [min, max] = (range as string).split("-").map(Number);
      if (score >= min && score <= max) {
        return grade;
      }
    }
    return "";
  };

  /**
   * Handle input change for dynamic categories
   */
  const handleInputChange = (
    categoryId: string,
    itemIndex: number,
    value: string
  ): void => {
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

  /**
   * Handle comment change
   */
  const handleCommentChange = (key: string, value: string): void => {
    setComments((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  /**
   * Handle form submission to update result
   */
  const handleSubmit = (): void => {
    if (!resultId) return;

    let payloadData: ParsedResultData;

    if (isPrimary) {
      // PRIMARY TEMPLATE PAYLOAD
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

    const payload = {
      template: templateData._id,
      data: JSON.stringify(payloadData),
      term: templateData.termInfo?.term || "",
      session: templateData.termInfo?.session || "",
      classId: studentData.classId._id,
      teacherId: studentData.classId.formMaster?._id || "",
    };

    updateResult(
      {
        id: resultId,
        data: payload,
      },
      {
        onSuccess: () => navigate(`/students/${studentId}`),
      }
    );
  };

  /**
   * Calculate progress percentage
   */
  const getProgress = (): number => {
    const totalItems = categories?.reduce(
      (sum: number, cat) =>
        sum +
        (hasSkills
          ? (cat.defaultSkills?.length || 0) + (cat.customSkills?.length || 0)
          : (cat.defaultSubjects?.length || 0) +
          (cat.customSubjects?.length || 0)),
      0
    );

    const filledItems = Object.values(formData.dynamic || {}).reduce(
      (sum: number, catData) =>
        sum + Object.values(catData || {}).filter((val) => val !== "").length,
      0
    );

    const progress = totalItems > 0 ? (filledItems / totalItems) * 100 : 0;
    return Math.min(Math.round(progress), 100);
  };

  return (
    <section className="w-full relative p-4 md:p-6 bg-[var(--bg-light)] min-h-[90vh] overflow-y-auto">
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
                  Edit Report Card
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
                  {studentData?.name}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar size={20} className="text-[var(--text-gray)]" />
              <div>
                <p className="text-xs text-[var(--text-gray)]">Class</p>
                <p className="font-semibold text-[var(--text-dark)]">
                  {studentData?.classId?.name}
                  {studentData?.classId?.section &&
                    ` - ${studentData.classId.section}`}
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
            <div className="flex flex-wrap gap-3">
              {Object.entries(gradingScale).map(([grade, range]) => (
                <div
                  key={grade}
                  className="bg-gradient-to-br flex-1 min-w-[150px] from-[var(--bg-light)] to-white border border-gray-200 rounded-xl p-3 text-center"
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
          {/* Dynamic Categories (for Nursery/Midterm) */}
          {!isPrimary &&
            categories?.map((category: Category) => {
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
                              // Skills-based rating
                              <select
                                value={currentValue}
                                onChange={(e) =>
                                  handleInputChange(
                                    category.id,
                                    index,
                                    e.target.value
                                  )
                                }
                                className="w-48 border border-gray-200 px-4 py-2 rounded-lg outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 cursor-pointer transition-all"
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
                                  className="w-20 border border-gray-200 px-3 py-2 rounded-lg outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 text-center font-semibold transition-all"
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

          {/* PRIMARY TEMPLATE SECTIONS */}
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
                        (sub: { id: string; name: string }, idx: number) => {
                          const subjectState =
                            formData.subjects?.[sub.name] || {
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
                          ): void => {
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
                                [sub.name]: updated,
                              },
                            }));
                          };

                          return (
                            <tr
                              key={sub.id}
                              className={`border-b border-gray-100 hover:bg-[var(--bg-light)] transition-colors ${idx % 2 === 0 ? "bg-white" : "bg-gray-50/50"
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

              {/* BEHAVIORAL SKILLS */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-xl font-bold mb-6 text-[var(--text-dark)] flex items-center gap-2">
                  <Target size={24} className="text-[var(--primary)]" />
                  Behavioral Skills
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {templateData.structure.behaviouralSkills.map(
                    (skill: { id: string; name: string }) => {
                      const skillValue =
                        formData.behaviouralSkills?.[skill.id] || "";

                      const updateSkill = (value: string): void => {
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
                    }
                  )}
                </div>
              </div>

              {/* PSYCHOMOTOR SKILLS */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-xl font-bold mb-6 text-[var(--text-dark)] flex items-center gap-2">
                  <Palette size={24} className="text-[var(--primary)]" />
                  Psychomotor Skills
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {templateData.structure.psychomotorSkills.map(
                    (skill: { id: string; name: string }) => {
                      const skillValue =
                        formData.psychomotorSkills?.[skill.id] || "";

                      const updateSkill = (value: string): void => {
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
                    }
                  )}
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

                    const update = (val: string): void => {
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
                          placeholder={`Write ${key === "teacher" ? "teacher's" : "head teacher's"
                            } comment...`}
                        />
                      </div>
                    );
                  })}
                </div>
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
              {(
                [
                  { key: "schoolOpen", label: "School Days Open" },
                  { key: "present", label: "Days Present" },
                  { key: "absent", label: "Days Absent" },
                ] as const
              ).map(({ key, label }) => {
                const value =
                  formData.attendance?.[
                  key as "schoolOpen" | "present" | "absent"
                  ] || "";

                const update = (val: string): void => {
                  setFormData((prev) => ({
                    ...prev,
                    attendance: {
                      ...prev.attendance,
                      [key]: val,
                    },
                  }));
                };

                return (
                  <div key={key}>
                    <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">
                      {label}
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
                      className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 resize-none transition-all"
                      placeholder={`Enter ${formatLabel(
                        commentKey
                      ).toLowerCase()}...`}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 pb-6">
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
                  Update Report Card
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default EditResults;
