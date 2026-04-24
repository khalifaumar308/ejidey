/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useLayoutEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  useFetchSecondaryResultById,
  useFetchClassSubjects,
  useFetchSecondaryTemplateById,
  useFetchStudentById,
  useFetchSecondaryResultsForStudent,
} from "../services/queries";
import { useUpdateSecondaryResultMutation } from "../services/mutation";
import type {
  ISecondaryResultScoreRow,
  ISecondaryStudentResult,
  ISecondaryStudentResultPopulated
} from "../types/secondaryTemplateTypes";
import {
  ArrowLeft,
  Save,
  FileText,
  User,
  Target,
  Calendar,
  Award,
  MessageSquare,
  Calculator,
  AlertCircle,
} from "lucide-react";
import { calculateSecondaryResult } from "../utils/functions";

/**
 * EditSecondaryResult Component
 * 
 * Allows teachers to edit existing secondary (high school) student results.
 * Features include:
 * - Edit scores for all subjects based on template columns
 * - Update behavioral and psychomotor skills
 * - Modify attendance records
 * - Edit teacher and head teacher comments
 * - Auto-calculate derived columns
 * - Full responsiveness for mobile and desktop
 */
function EditSecondaryResult(){
  const { id: resultId } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Fetch existing secondary result
  const {
    data: secondaryResultResponse,
    isLoading: resultLoading,
    isError: resultError,
  } = useFetchSecondaryResultById(resultId || "");

  const existingResult = secondaryResultResponse?.data 

  // Fetch student data
  const {
    data: studentData,
    isLoading: studentLoading,
  } = useFetchStudentById(existingResult?.studentId || "");
  // const studentData = studentQuery?.data;

  // Fetch template data
  const templateId = existingResult?.template._id || "";
  const {
    data: templateData,
    isLoading: templateLoading,
  } = useFetchSecondaryTemplateById(templateId);

  // Fetch class subjects
  const {
    data: classSubjectsData,
    isLoading: classSubjectsLoading,
  } = useFetchClassSubjects((existingResult?.classId as any as { _id: string })?._id || "");
  const classSubjects = classSubjectsData?.data;

  // Fetch all secondary results for the class (needed for calculations)
  const {
    data: secondaryResultsData,
  } = useFetchSecondaryResultsForStudent({
    studentId: existingResult?.studentId || "",
    term: existingResult?.term || "",
    session: existingResult?.session || "",
  });

  const {
    mutate: updateSecondaryResult,
    isPending: isSaving,
  } = useUpdateSecondaryResultMutation();

  // State management for form fields
  const [scoreRows, setScoreRows] = useState<ISecondaryResultScoreRow[]>([]);
  const [behaviouralSkills, setBehaviouralSkills] = useState<
    Array<{ skillId: string; grade: string }>
  >([]);
  const [psychomotorSkills, setPsychomotorSkills] = useState<
    Array<{ skillId: string; grade: string }>
  >([]);
  const [attendance, setAttendance] = useState<{
    schoolOpen: string;
    present: string;
    absent: string;
  }>({ schoolOpen: "", present: "", absent: "" });
  const [comments, setComments] = useState<{
    teacher: string;
    headTeacher: string;
  }>({ teacher: "", headTeacher: "" });

  // Ref to track initialization
  const scoreRowsInitialized = useRef<boolean>(false);
  const skillsInitialized = useRef<boolean>(false);
  const attendanceInitialized = useRef<boolean>(false);
  const commentsInitialized = useRef<boolean>(false);

  /**
   * Initialize score rows from existing result and template
   */
  useLayoutEffect(() => {
    if (existingResult && templateData && classSubjects && !scoreRowsInitialized.current) {
      const initialScoreRows = classSubjects.map((subject) => {
        const existingSubjectScores = existingResult.scores.find(
          (row) => row.subject === subject.name
        );

        return {
          subject: subject.name,
          values: templateData.columns
            .filter((column) => column.id !== "subject")
            .map((column) => {
              const existingValue = existingSubjectScores?.values.find(
                (v) => v.columnId === column.id
              );
              return {
                columnId: column.id,
                value: existingValue?.value ?? null,
              };
            }),
        };
      });

      setScoreRows(initialScoreRows);
      scoreRowsInitialized.current = true;
    }
  }, [existingResult, templateData, classSubjects]);

  /**
   * Initialize behavioral and psychomotor skills from existing result
   */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (existingResult && templateData && !skillsInitialized.current) {
      setBehaviouralSkills(
        templateData.behaviouralSkills.map((skill) => {
          const existingSkill = existingResult.behaviouralSkills.find(
            (s) => s.skillId === skill.id
          );
          return {
            skillId: skill.id,
            grade: existingSkill?.grade || "",
          };
        })
      );

      setPsychomotorSkills(
        templateData.psychomotorSkills.map((skill) => {
          const existingSkill = existingResult.psychomotorSkills.find(
            (s) => s.skillId === skill.id
          );
          return {
            skillId: skill.id,
            grade: existingSkill?.grade || "",
          };
        })
      );

      skillsInitialized.current = true;
    }
  }, [existingResult, templateData]);

  /**
   * Initialize attendance from existing result
   */
  useLayoutEffect(() => {
    if (existingResult && !attendanceInitialized.current) {
      setAttendance(existingResult.attendance);
      attendanceInitialized.current = true;
    }
  }, [existingResult]);

  /**
   * Initialize comments from existing result
   */
  useLayoutEffect(() => {
    if (existingResult && !commentsInitialized.current) {
      setComments(existingResult.comments);
      commentsInitialized.current = true;
    }
  }, [existingResult]);

  /**
   * Get column configuration from template
   */
  const getColumnFromScoreRow = (columnId: string) => {
    return templateData?.columns.find((col) => col.id === columnId);
  };

  /**
   * Auto-calculate columns that have formulas
   */
  const fillCalculationColumns = (): void => {
    if (!templateData) return;

    // Transform populated results to the format expected by calculateSecondaryResult
    // Converts template object to template ID string
    const classResults: ISecondaryStudentResult[] = (secondaryResultsData?.data || []).map(
      (result: ISecondaryStudentResultPopulated) => ({
        ...result,
        template: typeof result.template === 'string' ? result.template : result.template._id,
      })
    );

    const updatedScoreRows = calculateSecondaryResult(
      templateData,
      scoreRows,
      classResults,
      existingResult?.studentId || ""
    );
    setScoreRows(updatedScoreRows);
  };

  /**
   * Handle score value change for a specific cell
   */
  const handleScoreChange = (
    rowIndex: number,
    cellIndex: number,
    newValue: string
  ): void => {
    setScoreRows((prevRows) => {
      const updatedRows = [...prevRows];
      updatedRows[rowIndex].values[cellIndex].value = newValue;
      return updatedRows;
    });
  };

  /**
   * Handle behavioral skill grade change
   */
  const handleBehaviouralSkillChange = (
    index: number,
    newGrade: string
  ): void => {
    const newSkills = [...behaviouralSkills];
    newSkills[index].grade = newGrade;
    setBehaviouralSkills(newSkills);
  };

  /**
   * Handle psychomotor skill grade change
   */
  const handlePsychomotorSkillChange = (
    index: number,
    newGrade: string
  ): void => {
    const newSkills = [...psychomotorSkills];
    newSkills[index].grade = newGrade;
    setPsychomotorSkills(newSkills);
  };

  /**
   * Handle attendance field change
   */
  const handleAttendanceChange = (
    field: keyof typeof attendance,
    value: string
  ): void => {
    setAttendance((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  /**
   * Handle comment change
   */
  const handleCommentChange = (
    field: "teacher" | "headTeacher",
    value: string
  ): void => {
    setComments((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  /**
   * Submit updated result
   */
  const handleSaveResult = (): void => {
    if (!resultId) return;

    const resultInput = {
      studentId: existingResult?.studentId || "",
      classId: existingResult?.classId || "",
      template: templateData?._id || "",
      scores: scoreRows,
      behaviouralSkills,
      psychomotorSkills,
      attendance,
      comments,
      term: templateData?.term || "",
      session: templateData?.session || "",
    };

    updateSecondaryResult(
      {
        id: resultId,
        data: resultInput,
      },
      {
        onSuccess: () => {
          navigate(`/students/${existingResult?.studentId}`);
        },
      }
    );
  };

  // Determine if page is loading
  const isLoading =
    resultLoading || templateLoading || classSubjectsLoading || studentLoading;

  // Show error state if result is not found
  if (resultError) {
    return (
      <section className="w-full relative p-4 md:p-6 bg-[var(--bg-light)] h-[90vh] overflow-y-auto">
        <div className="max-w-8xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 flex items-start gap-4">
            <AlertCircle size={24} className="text-red-600 flex-shrink-0" />
            <div>
              <h3 className="text-lg font-bold text-red-900 mb-1">
                Error Loading Result
              </h3>
              <p className="text-red-800 mb-4">
                Unable to load the secondary result. The record may not exist or
                you may not have permission to view it.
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

  return (
    <section className="w-full relative p-4 md:p-6 bg-[var(--bg-light)] min-h-[90vh] overflow-y-auto">
      <div className="max-w-8xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate(`/students/${existingResult?.studentId}`)}
          className="flex items-center gap-2 text-[var(--text-gray)] hover:text-[var(--text-dark)] mb-6 transition-colors"
        >
          <ArrowLeft size={20} />
          <span className="font-medium">Back to Student</span>
        </button>

        {/* Header Section */}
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
                  {templateData?.name} - {templateData?.term}{" "}
                  {templateData?.session}
                </p>
              </div>
            </div>
          </div>

          {/* Student Information */}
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
                  {templateData?.name}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Grading Scale Section */}
        {templateData?.gradingSystem && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Award size={20} className="text-[var(--primary)]" />
              <h2 className="text-lg font-bold text-[var(--text-dark)]">
                Grading Scale
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              {templateData.gradingSystem.map((system, id) => (
                <div
                  key={id}
                  className="bg-gradient-to-br flex-1 min-w-[150px] from-[var(--bg-light)] to-white border border-gray-200 rounded-xl p-3 text-center"
                >
                  <p className="text-2xl font-bold text-[var(--primary)] mb-1">
                    {system.score}
                  </p>
                  <p className="text-xs text-[var(--text-gray)]">
                    {system.range}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Attendance Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-4">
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
            ).map(({ key, label }) => (
              <div key={key}>
                <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">
                  {label}
                </label>
                <input
                  type="number"
                  value={attendance[key]}
                  onChange={(e) => handleAttendanceChange(key, e.target.value)}
                  placeholder="0"
                  className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Result Details Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <h2 className="text-lg font-bold text-[var(--text-dark)] mb-4">
            Result Details
          </h2>
          <p className="text-sm text-[var(--text-gray)] mb-6">
            Update the scores and details for each subject based on the template
            columns.
          </p>

          {/* Score Input Table */}
          <div className="overflow-x-auto">
            <table className="w-full table-auto border-collapse">
              <thead>
                <tr>
                  <th className="border-b border-gray-200 px-4 py-2 text-left text-sm font-semibold text-[var(--text-gray)]">
                    Subject
                  </th>
                  {templateData?.columns
                    .filter((column) => column.id !== "subject")
                    .map((column) => (
                      <th
                        key={column.id}
                        className="border-b border-gray-200 px-4 py-2 text-left text-sm font-semibold text-[var(--text-gray)]"
                      >
                        {column.displayName}
                      </th>
                    ))}
                </tr>
              </thead>
              <tbody>
                {scoreRows.map((row, rowIndex) => (
                  <tr key={rowIndex} className="hover:bg-gray-50">
                    <td className="border-b border-gray-100 px-4 py-3 font-medium text-[var(--text-dark)]">
                      {row.subject}
                    </td>
                    {row.values.map((cell, cellIndex) => {
                      const column = getColumnFromScoreRow(cell.columnId);
                      return (
                        <td key={cellIndex} className="border-b border-gray-100 px-4 py-3">
                          {/* Input field for score */}
                          <input
                            type={column?.inputType || "text"}
                            disabled={column?.isCalculated}
                            value={cell.value ?? ""}
                            onChange={(e) =>
                              handleScoreChange(rowIndex, cellIndex, e.target.value)
                            }
                            className={`w-full border rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all ${
                              column?.isCalculated
                                ? "bg-gray-100 border-gray-200 text-gray-600 cursor-not-allowed"
                                : "border-gray-300"
                            }`}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Behavioral and Psychomotor Skills */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Behavioral Skills */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <MessageSquare size={20} className="text-[var(--primary)]" />
                <h3 className="text-lg font-bold text-[var(--text-dark)]">
                  Behavioral Skills
                </h3>
              </div>
              <div className="space-y-3">
                {behaviouralSkills.map((skill, index) => (
                  <div key={index}>
                    <label className="text-sm font-medium text-[var(--text-gray)]">
                      {templateData?.behaviouralSkills[index]?.name ||
                        skill.skillId}
                    </label>
                    <input
                      type="text"
                      value={skill.grade}
                      onChange={(e) =>
                        handleBehaviouralSkillChange(index, e.target.value)
                      }
                      className="w-full border border-gray-300 rounded-md px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all"
                      placeholder="Enter grade"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Psychomotor Skills */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Target size={20} className="text-[var(--primary)]" />
                <h3 className="text-lg font-bold text-[var(--text-dark)]">
                  Psychomotor Skills
                </h3>
              </div>
              <div className="space-y-3">
                {psychomotorSkills.map((skill, index) => (
                  <div key={index}>
                    <label className="text-sm font-medium text-[var(--text-gray)]">
                      {templateData?.psychomotorSkills[index]?.name ||
                        skill.skillId}
                    </label>
                    <input
                      type="text"
                      value={skill.grade}
                      onChange={(e) =>
                        handlePsychomotorSkillChange(index, e.target.value)
                      }
                      className="w-full border border-gray-300 rounded-md px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all"
                      placeholder="Enter grade"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Comments Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-4">
          <h2 className="text-xl font-bold mb-6 text-[var(--text-dark)] flex items-center gap-2">
            <MessageSquare size={24} className="text-[var(--primary)]" />
            Comments & Remarks
          </h2>

          <div className="space-y-4">
            {/* Teacher's Comment */}
            <div>
              <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">
                Teacher's Comment
              </label>
              <textarea
                rows={4}
                value={comments.teacher}
                onChange={(e) => handleCommentChange("teacher", e.target.value)}
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all resize-none"
                placeholder="Write teacher's comment..."
              />
            </div>

            {/* Head Teacher's Comment */}
            <div>
              <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">
                Head Teacher's Comment
              </label>
              <textarea
                rows={4}
                value={comments.headTeacher}
                onChange={(e) =>
                  handleCommentChange("headTeacher", e.target.value)
                }
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all resize-none"
                placeholder="Write head teacher's comment..."
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <button
            onClick={() => navigate(`/students/${existingResult?.studentId}`)}
            className="flex items-center justify-center gap-2 px-6 py-3 border border-gray-300 rounded-lg text-[var(--text-dark)] hover:bg-gray-50 transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            disabled={!templateData}
            onClick={fillCalculationColumns}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-[#123456] to-[#456789] text-white rounded-lg hover:shadow-lg hover:from-[#0a1d2e] hover:to-[#2d475f] transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Calculator size={20} />
            Fill Calculation Columns
          </button>
          <button
            disabled={!templateData || isSaving}
            onClick={handleSaveResult}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-lg hover:shadow-lg transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save size={20} />
            {isSaving ? "Saving..." : "Update Report Card"}
          </button>
        </div>
      </div>
    </section>
  );
}

export default EditSecondaryResult;