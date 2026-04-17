import { useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  Save,
  BookOpen,
  Palette,
  Award,
  Calendar,
  MessageSquare,
  Target,
  X,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useFetchTemplateById } from "./../../services/queries";
import { useUpdateTemplateMutation } from "../../services/mutation";
import { useParams } from "react-router-dom";
import type {
  Subject,
  BehaviouralSkill,
  PsychomotorSkills,
  GradingItem,
  Attendance,
  Comments,
} from "../../types/TypeChecks";

const EditPrimaryTemplate = () => {
  const { id } = useParams();
  const { data: templateQuery } = useFetchTemplateById(id || "");
  const { mutate: updateTemplate } = useUpdateTemplateMutation(id || "");
  const mockTemplateData = templateQuery?.data;
  const navigate = useNavigate();
  const [templateName, setTemplateName] = useState("");
  const [termInfo, setTermInfo] = useState({ term: "", session: "" });
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [behaviouralSkills, setBehaviouralSkills] = useState<
    BehaviouralSkill[]
  >([]);
  const [psychomotorSkills, setPsychomotorSkills] = useState<
    PsychomotorSkills[]
  >([]);
  const [gradingSystem, setGradingSystem] = useState<GradingItem[]>([]);
  const [attendance, setAttendance] = useState<Attendance>({
    schoolOpen: "",
    present: "",
    absent: "",
  });
  const [comments, setComments] = useState<Comments>({
    teacher: "",
    headTeacher: "",
  });

  // Load mock data on mount
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    setTemplateName(mockTemplateData?.templateName);
    setTermInfo(mockTemplateData?.termInfo);
    setSubjects(mockTemplateData?.structure?.subjects);
    setBehaviouralSkills(mockTemplateData?.structure?.behaviouralSkills);
    setPsychomotorSkills(mockTemplateData?.structure?.psychomotorSkills);
    setGradingSystem(mockTemplateData?.structure?.gradingSystem);
    setAttendance(mockTemplateData?.structure?.attendance);
    setComments(mockTemplateData?.structure?.comments);
  }, [mockTemplateData]);

  // ==================== SUBJECT HANDLERS ====================
  const addSubject = () => {
    setSubjects([
      ...subjects,
      {
        id: Date.now().toString(),
        name: "",
        midterm: "",
        classwork: "",
        homework: "",
        exam: "",
        total: 0,
        gpa: "",
      },
    ]);
  };

  const updateSubject = (
    subjectId: string,
    field: string,
    value: string | number
  ): void => {
    setSubjects((prev) =>
      prev.map((s) => {
        if (s.id !== subjectId) return s;
        const updated = { ...s, [field]: value };
        if (field !== "name" && field !== "id") {
          const m = Number(updated.midterm) || 0;
          const c = Number(updated.classwork) || 0;
          const h = Number(updated.homework) || 0;
          const e = Number(updated.exam) || 0;
          updated.total = m + c + h + e;
          updated.gpa = ((updated.total / 100) * 4).toFixed(2);
        }
        return updated;
      })
    );
  };

  const removeSubject = (subjectId: string) => {
    setSubjects(subjects.filter((s) => s.id !== subjectId));
  };

  // ==================== BEHAVIORAL HANDLERS ====================
  const addBehavioralSkill = () => {
    setBehaviouralSkills([
      ...behaviouralSkills,
      {
        id: Date.now().toString(),
        name: "",
        grade: "",
      },
    ]);
  };

  const updateBehavioralSkill = (
    skillId: string,
    field: string,
    value: string | number
  ) => {
    setBehaviouralSkills((prev) =>
      prev.map((skill) =>
        skill.id === skillId ? { ...skill, [field]: value } : skill
      )
    );
  };

  const removeBehavioralSkill = (skillId: string) => {
    setBehaviouralSkills(behaviouralSkills.filter((s) => s.id !== skillId));
  };

  // ==================== PSYCHOMOTOR HANDLERS ====================
  const addPsychomotorSkill = () => {
    setPsychomotorSkills([
      ...psychomotorSkills,
      {
        id: Date.now().toString(),
        name: "",
        grade: "",
      },
    ]);
  };

  const updatePsychomotorSkill = (
    skillId: string,
    field: string,
    value: string | number
  ) => {
    setPsychomotorSkills((prev) =>
      prev.map((skill) =>
        skill.id === skillId ? { ...skill, [field]: value } : skill
      )
    );
  };

  const removePsychomotorSkill = (skillId: string) => {
    setPsychomotorSkills(psychomotorSkills.filter((s) => s.id !== skillId));
  };

  // ==================== GRADING HANDLERS ====================
  const addGradingRow = () => {
    setGradingSystem([
      ...gradingSystem,
      {
        id: Date.now().toString(),
        score: "",
        range: "",
        GPA: 0,
      },
    ]);
  };

  const updateGrading = (
    gradeId: string,
    field: string,
    value: string | number
  ) => {
    setGradingSystem((prev) =>
      prev.map((grade) =>
        grade.id === gradeId ? { ...grade, [field]: value } : grade
      )
    );
  };

  const removeGrading = (gradeId: string) => {
    setGradingSystem(gradingSystem.filter((g) => g.id !== gradeId));
  };

  // ==================== SAVE HANDLER ====================
  const handleSave = () => {
    const payload = {
      templateType: "Primary",
      templateName,
      termInfo,
      structure: {
        subjects,
        behaviouralSkills,
        psychomotorSkills,
        gradingSystem,
        attendance,
        comments,
      },
    };
    updateTemplate(payload, {
      onSuccess: () => navigate("/Template"),
    });
  };

  return (
    <section className="p-4 md:p-6 h-[90vh] overflow-y-auto bg-gray-50">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-[var(--text-gray)] hover:text-[var(--text-dark)] mb-4 transition-colors"
      >
        <ArrowLeft size={18} />
        Back to Templates
      </button>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Edit Primary Template
          </h1>
          <p className="text-gray-600 mb-6">
            Full CRUD operations: Add, Edit, Remove subjects, skills, grading,
            attendance
          </p>

          {/* Template Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-semibold text-gray-900 mb-2 block">
                Template Name
              </label>
              <input
                type="text"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                placeholder="Template Name"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-900 mb-2 block">
                Term
              </label>
              <input
                type="text"
                value={termInfo?.term || ""}
                onChange={(e) =>
                  setTermInfo({ ...termInfo, term: e.target.value })
                }
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                placeholder="e.g., Third Term"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-900 mb-2 block">
                Session
              </label>
              <input
                type="text"
                value={termInfo?.session ||""}
                onChange={(e) =>
                  setTermInfo({ ...termInfo, session: e.target.value })
                }
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                placeholder="e.g., 2024/2025"
              />
            </div>
          </div>
        </div>

        {/* Subjects Table */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg text-gray-900 flex items-center gap-2">
              <BookOpen size={20} className="text-orange-400" />
              Subjects & Scores
              <span className="text-sm font-normal text-gray-500">
                ({subjects?.length})
              </span>
            </h2>
            <button
              onClick={addSubject}
              className="flex items-center gap-2 bg-gradient-to-r from-orange-400 to-orange-500 text-white px-4 py-2 rounded-lg hover:shadow-lg transition"
            >
              <Plus size={16} />
              Add Subject
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-orange-50 border-b-2 border-orange-400">
                  <th className="p-3 text-left font-bold">Subject Name</th>
                  <th className="p-3 text-center font-bold">Midterm (20)</th>
                  <th className="p-3 text-center font-bold">Classwork (10)</th>
                  <th className="p-3 text-center font-bold">Homework (10)</th>
                  <th className="p-3 text-center font-bold">Exam (60)</th>
                  <th className="p-3 text-center font-bold">Total</th>
                  <th className="p-3 text-center font-bold">GPA</th>
                  <th className="p-3 text-center font-bold">Action</th>
                </tr>
              </thead>
              <tbody>
                {subjects?.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-gray-500">
                      <BookOpen size={48} className="mx-auto mb-3 opacity-30" />
                      <p>No subjects. Click "Add Subject" to start.</p>
                    </td>
                  </tr>
                ) : (
                  subjects?.map((s, i) => (
                    <tr
                      key={s.id}
                      className={`border-b hover:bg-gray-50 ${
                        i % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                      }`}
                    >
                      <td className="p-3">
                        <input
                          value={s.name}
                          onChange={(e) =>
                            updateSubject(s.id, "name", e.target.value)
                          }
                          className="w-full border px-3 py-2 rounded-lg outline-none focus:border-orange-400"
                          placeholder="Subject name"
                        />
                      </td>
                      {["midterm", "classwork", "homework", "exam"].map(
                        (field) => (
                          <td className="p-3" key={field}>
                            <input
                              type="number"
                              value={s[field as keyof Subject]}
                              onChange={(e) =>
                                updateSubject(s.id, field, e.target.value)
                              }
                              className="w-20 border px-2 py-2 rounded-lg text-center outline-none focus:border-orange-400"
                              placeholder="0"
                            />
                          </td>
                        )
                      )}
                      <td className="p-3 text-center">
                        <span className="px-3 py-1 bg-gradient-to-r from-orange-400 to-orange-500 text-white font-bold rounded-lg">
                          {s.total}
                        </span>
                      </td>
                      <td className="p-3 text-center font-semibold text-orange-500">
                        {s.gpa}
                      </td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => removeSubject(s.id)}
                          className="text-red-500 hover:bg-red-50 p-2 rounded-lg"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Behavioural Skills */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg flex items-center gap-2">
              <Target size={20} className="text-orange-400" />
              Behavioural Skills
              <span className="text-sm font-normal text-gray-500">
                ({behaviouralSkills?.length})
              </span>
            </h2>
            <button
              onClick={addBehavioralSkill}
              className="flex items-center gap-2 bg-gradient-to-r from-orange-400 to-orange-500 text-white px-4 py-2 rounded-lg hover:shadow-lg"
            >
              <Plus size={16} />
              Add Skill
            </button>
          </div>

          {behaviouralSkills?.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Target size={48} className="mx-auto mb-3 opacity-30" />
              <p>No behavioral skills added.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-3">
              {behaviouralSkills?.map((skill) => (
                <div
                  key={skill.id}
                  className="flex items-center gap-3 border p-4 rounded-xl bg-gray-50"
                >
                  <input
                    value={skill.name}
                    onChange={(e) =>
                      updateBehavioralSkill(skill.id, "name", e.target.value)
                    }
                    className="flex-1 border px-3 py-2 rounded-lg outline-none focus:border-orange-400"
                    placeholder="Skill name"
                  />
                  <select
                    value={skill.grade}
                    onChange={(e) =>
                      updateBehavioralSkill(skill.id, "grade", e.target.value)
                    }
                    className="border px-4 py-2 rounded-lg outline-none focus:border-orange-400"
                  >
                    <option value="">Select</option>
                    <option value="A">A - Excellent</option>
                    <option value="B">B - Very Good</option>
                    <option value="C">C - Good</option>
                    <option value="D">D - Fair</option>
                  </select>
                  <button
                    onClick={() => removeBehavioralSkill(skill.id)}
                    className="text-red-500 hover:bg-red-50 p-2 rounded-lg"
                  >
                    <X size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Psychomotor Skills */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg flex items-center gap-2">
              <Palette size={20} className="text-orange-400" />
              Psychomotor Skills
              <span className="text-sm font-normal text-gray-500">
                ({psychomotorSkills?.length})
              </span>
            </h2>
            <button
              onClick={addPsychomotorSkill}
              className="flex items-center gap-2 bg-gradient-to-r from-orange-400 to-orange-500 text-white px-4 py-2 rounded-lg hover:shadow-lg"
            >
              <Plus size={16} />
              Add Skill
            </button>
          </div>

          {psychomotorSkills?.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Palette size={48} className="mx-auto mb-3 opacity-30" />
              <p>No psychomotor skills added.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-3">
              {psychomotorSkills?.map((skill) => (
                <div
                  key={skill.id}
                  className="flex items-center gap-3 border p-4 rounded-xl bg-gray-50"
                >
                  <input
                    value={skill.name}
                    onChange={(e) =>
                      updatePsychomotorSkill(skill.id, "name", e.target.value)
                    }
                    className="flex-1 border px-3 py-2 rounded-lg outline-none focus:border-orange-400"
                    placeholder="Skill name"
                  />
                  <select
                    value={skill.grade}
                    onChange={(e) =>
                      updatePsychomotorSkill(skill.id, "grade", e.target.value)
                    }
                    className="border px-4 py-2 rounded-lg outline-none focus:border-orange-400"
                  >
                    <option value="">Select</option>
                    <option value="A">A - Excellent</option>
                    <option value="B">B - Very Good</option>
                    <option value="C">C - Good</option>
                    <option value="D">D - Fair</option>
                  </select>
                  <button
                    onClick={() => removePsychomotorSkill(skill.id)}
                    className="text-red-500 hover:bg-red-50 p-2 rounded-lg"
                  >
                    <X size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Grading System */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg flex items-center gap-2">
              <Award size={20} className="text-orange-400" />
              Grading System
              <span className="text-sm font-normal text-gray-500">
                ({gradingSystem?.length})
              </span>
            </h2>
            <button
              onClick={addGradingRow}
              className="flex items-center gap-2 bg-gradient-to-r from-orange-400 to-orange-500 text-white px-4 py-2 rounded-lg hover:shadow-lg"
            >
              <Plus size={16} />
              Add Grade
            </button>
          </div>

          {gradingSystem?.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Award size={48} className="mx-auto mb-3 opacity-30" />
              <p>No grading scale defined.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {gradingSystem?.map((grade) => (
                <div
                  key={grade.id}
                  className="flex items-center gap-3 border p-3 rounded-xl bg-gray-50"
                >
                  <input
                    type="text"
                    value={grade.score}
                    onChange={(e) =>
                      updateGrading(grade.id, "score", e.target.value)
                    }
                    className="w-24 border px-3 py-2 rounded-lg text-center font-bold outline-none focus:border-orange-400"
                    placeholder="A"
                  />
                  <input
                    type="text"
                    value={grade.range}
                    onChange={(e) =>
                      updateGrading(grade.id, "range", e.target.value)
                    }
                    className="w-32 border px-3 py-2 rounded-lg text-center outline-none focus:border-orange-400"
                    placeholder="90-100"
                  />
                  <input
                    type="number"
                    step="0.1"
                    value={grade.GPA}
                    onChange={(e) =>
                      updateGrading(grade.id, "GPA", parseFloat(e.target.value))
                    }
                    className="w-24 border px-3 py-2 rounded-lg text-center outline-none focus:border-orange-400"
                    placeholder="4.5"
                  />
                  <span className="flex-1 text-sm text-gray-500">
                    GPA Scale
                  </span>
                  <button
                    onClick={() => removeGrading(grade.id)}
                    className="text-red-500 hover:bg-red-50 p-2 rounded-lg"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Attendance */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
          <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Calendar size={20} className="text-orange-400" />
            Attendance Record
          </h2>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { key: "schoolOpen", label: "School Days Open" },
              { key: "present", label: "Days Present" },
              { key: "absent", label: "Days Absent" },
            ].map(({ key, label }) => (
              <div key={key}>
                <label className="text-sm font-semibold mb-2 block">
                  {label}
                </label>
                <input
                  type="number"
                  value={attendance?.[key as keyof typeof attendance]}
                  onChange={(e) =>
                    setAttendance({ ...attendance, [key]: e.target.value })
                  }
                  className="w-full border px-4 py-3 rounded-xl outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                  placeholder="0"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Comments */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
          <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
            <MessageSquare size={20} className="text-orange-400" />
            Comments & Remarks
          </h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold mb-2 block">
                Teacher's Comment
              </label>
              <textarea
                value={comments?.teacher}
                onChange={(e) =>
                  setComments({ ...comments, teacher: e.target.value })
                }
                className="w-full border px-4 py-3 rounded-xl outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 resize-none"
                rows={4}
                placeholder="Write teacher's comment..."
              />
            </div>
            <div>
              <label className="text-sm font-semibold mb-2 block">
                Head Teacher's Comment
              </label>
              <textarea
                value={comments?.headTeacher}
                onChange={(e) =>
                  setComments({ ...comments, headTeacher: e.target.value })
                }
                className="w-full border px-4 py-3 rounded-xl outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 resize-none"
                rows={4}
                placeholder="Write head teacher's comment..."
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex gap-4 pb-6">
          <button className="flex-1 py-3 border-2 rounded-xl font-semibold hover:bg-gray-50">
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-3 bg-gradient-to-r from-orange-400 to-orange-500 text-white rounded-xl font-semibold flex items-center justify-center gap-2 hover:shadow-lg"
          >
            <Save size={20} />
            Save Template
          </button>
        </div>
      </div>
    </section>
  );
};

export default EditPrimaryTemplate;
