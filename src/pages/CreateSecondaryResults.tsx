import { useState, useLayoutEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useFetchClassSubjects, useFetchSecondaryResultsByClass, useFetchSecondaryTemplateById, useFetchStudentById } from "../services/queries";
import type { ISecondaryResultScoreRow } from "../types/secondaryTemplateTypes";
import { useAddSecondaryResultMutation } from "../services/mutation";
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
} from "lucide-react";
import { calculateSecondaryResult } from "../utils/functions";

function CreateSecondaryResults() {
  const { id: studentId, classId } = useParams();
  const navigate = useNavigate();
  const { data: studentData, isLoading: studentLoading } = useFetchStudentById(
    studentId || ""
  );
  const templateId = studentData?.classId?.activeTemplate;
  const { data: templateData, isLoading: templateLoading } =
    useFetchSecondaryTemplateById(templateId || "");
  const { data: classSubjectsData, isLoading: classSubjectsLoading } = useFetchClassSubjects(classId || "");
  const classSubjects = classSubjectsData?.data;

  const { data: secondaryResultsData } = useFetchSecondaryResultsByClass(classId || "", { term: templateData?.term, session: templateData?.session });
  const { mutate: addSecondaryResult, isPending } = useAddSecondaryResultMutation(studentId || "");


  const [scoreRows, setScoreRows] = useState<ISecondaryResultScoreRow[]>([]);
  const [behaviouralSkills, setBehaviouralSkills] = useState<{ skillId: string; grade: string }[]>([]);
  const [psychomotorSkills, setPsychomotorSkills] = useState<{ skillId: string; grade: string }[]>([]);
  const [attendance, setAttendance] = useState<{ schoolOpen: string; present: string; absent: string }>({ schoolOpen: "", present: "", absent: "" });
  const [comments, setComments] = useState<{ teacher: string; headTeacher: string }>({ teacher: "", headTeacher: "" });
  const scoreRowsInitialized = useRef(false);
  const skillsInitialized = useRef(false);

  useLayoutEffect(() => {
    if (templateData && classSubjects && !scoreRowsInitialized.current) {
      const initialScoreRows = classSubjects.map(subject => ({
        subject: subject.name,
        values: templateData.columns.filter(column => column.id !== 'subject').map(column => ({
          columnId: column.id,
          value: null,
        })),
      }));
      setScoreRows(initialScoreRows);
      scoreRowsInitialized.current = true;
    }
  }, [templateData, classSubjects]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (templateData && !skillsInitialized.current) {
      setBehaviouralSkills(templateData.behaviouralSkills.map(skill => ({ skillId: skill.id, grade: "" })));
      setPsychomotorSkills(templateData.psychomotorSkills.map(skill => ({ skillId: skill.id, grade: "" })));
      skillsInitialized.current = true;
    }
  }, [templateData]);

  const getColumnFromScoreRow = (columnId: string) => {
    return templateData?.columns.find(col => col.id === columnId);
  }

  const fillcalculationColumns = () => {
    if (!templateData) return;

    const updatedScoreRows = calculateSecondaryResult(templateData, scoreRows, secondaryResultsData?.data || [], studentId!);
    setScoreRows(updatedScoreRows);
  };

  const saveResult = () => {
    const resultInput = {
      studentId: studentId!,
      classId: classId!,
      template: templateData?._id || "",
      scores: scoreRows,
      behaviouralSkills,
      psychomotorSkills,
      attendance,
      comments,
      term: templateData?.term || "",
      session: templateData?.session || "",
    };
    addSecondaryResult(resultInput, {
      onSuccess: () => {
        navigate(`/students/${studentId}`);
      },
    });
  }


  return (studentLoading || templateLoading || classSubjectsLoading || !studentData) ? (
    <div className="flex items-center justify-center h-[90vh] overflow-y-auto bg-[var(--bg-light)]">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-[var(--primary)] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-[var(--text-gray)]">Loading...</p>
      </div>
    </div>
  ) : (
    <section className="w-full relative p-4 md:p-6 bg-[var(--bg-light)] h-[90vh] overflow-y-auto">
      <div className="max-w-8xl mx-auto">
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
                  {templateData?.name} - {templateData?.term}{" "}
                  {templateData?.session}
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
                  {templateData?.name}
                </p>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          {/* <div className="mt-4 pt-4 border-t border-gray-100">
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
          </div> */}
        </div>

        {templateData?.gradingSystem && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Award size={20} className="text-[var(--primary)]" />
              <h2 className="text-lg font-bold text-[var(--text-dark)]">
                Grading Scale
              </h2>
            </div>
            <div className="flex justify-between gap-3">
              {templateData.gradingSystem.map((system, id) => (
                <div
                  key={id}
                  className="bg-gradient-to-br flex-1 from-[var(--bg-light)] to-white border border-gray-200 rounded-xl p-3 text-center"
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

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-4">
          <h2 className="text-xl font-bold mb-6 text-[var(--text-dark)] flex items-center gap-2">
            <Calendar size={24} className="text-[var(--primary)]" />
            Attendance Record
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {["schoolOpen", "present", "absent"].map((field) => {
              const value = attendance[field as keyof typeof attendance];

              const update = (val: string) => {
                setAttendance((prev) => ({
                  ...prev,
                  [field]: val,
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

        {/* Result Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <h2 className="text-lg font-bold text-[var(--text-dark)] mb-4">
            Result Details
          </h2>
          <p className="text-sm text-[var(--text-gray)] mb-6">
            Fill in the scores and details for each subject based on the template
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
                    .filter(column => column.id !== 'subject')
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
                    <td className="border-b border-gray-100 px-4 py-3">
                      {row.subject}
                    </td>
                    {row.values.map((cell, cellIndex) => {
                      const column = getColumnFromScoreRow(cell.columnId)!;
                      return (
                        <td key={cellIndex} className="border-b border-gray-100 px-4 py-3">
                          {/* Input field for score */}
                          <input
                            type={column.inputType}
                            disabled={column.isCalculated}
                            value={cell.value ?? ""}
                            onChange={(e) => {
                              const newValue = e.target.value;
                              setScoreRows(prevRows => {
                                const updatedRows = [...prevRows];
                                updatedRows[rowIndex].values[cellIndex].value = newValue;
                                return updatedRows;
                              });
                            }}
                            className="w-full border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
                          />
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Behavioural and Psychomotor Skills */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Behavioural Skills */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <MessageSquare size={20} className="text-[var(--primary)]" />
                <h3 className="text-lg font-bold text-[var(--text-dark)]">
                  Behavioural Skills
                </h3>
              </div>
              <div className="space-y-3">
                {behaviouralSkills.map((skill, index) => (
                  <div key={index}>
                    <label className="text-sm font-medium text-[var(--text-gray)]">
                      {skill.skillId}
                    </label>
                    <input
                      type="text"
                      value={skill.grade}
                      onChange={(e) => {
                        const newSkills = [...behaviouralSkills];
                        newSkills[index].grade = e.target.value;
                        setBehaviouralSkills(newSkills);
                      }}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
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
                      {skill.skillId}
                    </label>
                    <input
                      type="text"
                      value={skill.grade}
                      onChange={(e) => {
                        const newSkills = [...psychomotorSkills];
                        newSkills[index].grade = e.target.value;
                        setPsychomotorSkills(newSkills);
                      }}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* COMMENTS */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-4">
          <h2 className="text-xl font-bold mb-6 text-[var(--text-dark)] flex items-center gap-2">
            <MessageSquare size={24} className="text-[var(--primary)]" />
            Comments & Remarks
          </h2>

          <div className="space-y-4">

            <div>
              <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">
                Teacher's Comment
              </label>
              <textarea
                rows={4}
                value={comments.teacher}
                onChange={(e) => setComments(
                  prev => ({ ...prev, teacher: e.target.value })
                )}
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all resize-none"
                placeholder={`Write"teacher's comment...`}
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">Head Teacher's Comment
              </label>

              <textarea
                rows={4}
                value={comments.headTeacher}
                onChange={(e) => setComments(
                  prev => ({ ...prev, headTeacher: e.target.value })
                )}
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all resize-none"
                placeholder={`Write head teacher's comment...`}
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={() => navigate(`/students/${studentId}`)}
            className="flex items-center justify-center gap-2 px-6 py-3 border border-gray-300 rounded-lg text-[var(--text-dark)] hover:bg-gray-50 transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            disabled={!secondaryResultsData}
            className="cursor-pointer flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-[#123456] to-[#456789] text-white rounded-lg hover:shadow-lg transition-all font-medium"
            onClick={fillcalculationColumns}
          >
            <Calculator size={20} />
            Fill Calculation Columns
          </button>
          <button
            disabled={!secondaryResultsData || isPending}
            onClick={saveResult}
            className="cursor-pointer flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-lg hover:shadow-lg transition-all font-medium"
          >
            <Save size={20} />
            {isPending ? "Saving..." : "Save Report Card"}
          </button>
        </div>
      </div>
    </section>
  );
}

export default CreateSecondaryResults