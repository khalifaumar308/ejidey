import { useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  ArrowLeft,
  Save,
  BookOpen,
  Target,
  Users,
  Palette,
  Edit3,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import type { TemplatePayload } from "../../types/TypeChecks";
import {
  useCreateTemplateMutation,
  useUpdateTemplateMutation,
} from "../../services/mutation";
import { useFetchTemplateById, useGetCurrentUser } from "../../services/queries";
import { defaultImage } from "../../utils/constants";

const CustomTemplate = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const { data: templateQuery, isLoading } = useFetchTemplateById(id || "");
  const { mutate: createTemplate } = useCreateTemplateMutation();
  const { mutate: updateTemplate } = useUpdateTemplateMutation(id || "");
  const { data: currentUser, isLoading: isCurrentUserLoading } = useGetCurrentUser();
  const [templateStructure, setTemplateStructure] = useState<
    "subject" | "skill" | "mixed"
  >("subject");
  const [templateName, setTemplateName] = useState("Custom Template");
  const [termInfo, setTermInfo] = useState({ term: "", session: "" });

  const [subjectCategories, setSubjectCategories] = useState<
    {
      id: string;
      name: string;
      defaultSubjects: string[];
      customSubjects: string[];
    }[]
  >([]);

  const [skillCategories, setSkillCategories] = useState<
    {
      id: string;
      name: string;
      defaultSkills: string[];
      customSkills: string[];
    }[]
  >([]);

  // Dynamic Comments
  const [commentFields, setCommentFields] = useState<
    { id: string; label: string; value: string }[]
  >([
    { id: "1", label: "Teacher's Comment", value: "" },
    { id: "2", label: "General Attitude", value: "" },
  ]);

  // Dynamic Grading System
  const [gradingSystem, setGradingSystem] = useState<
    { id: string; grade: string; range: string; description: string }[]
  >([
    { id: "1", grade: "A", range: "90-100", description: "Excellent" },
    { id: "2", grade: "B", range: "70-89", description: "Very Good" },
    { id: "3", grade: "C", range: "60-69", description: "Good" },
    { id: "4", grade: "D", range: "50-59", description: "Pass" },
    { id: "5", grade: "F", range: "0-49", description: "Fail" },
  ]);

  const [maxMarks, setMaxMarks] = useState(100);
  const [media] = useState({
    schoolLogo: isCurrentUserLoading ? defaultImage : currentUser?.schoolId.logoUrl || defaultImage,
    teacherSignature: defaultImage,
  });

  // Load when editing
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (isEditMode && templateQuery?.data) {
      const t = templateQuery.data;
      setTemplateName(t.templateName);
      setTermInfo(t.termInfo);
      setMaxMarks(t.maxMarks || 100);

      if (t.subjectCategories?.length) {
        setTemplateStructure("subject");
        setSubjectCategories(t.subjectCategories);
      }

      if (t.skillCategories?.length) {
        setTemplateStructure("skill");
        setSkillCategories(t.skillCategories);
      }

      if (t.subjectCategories?.length && t.skillCategories?.length) {
        setTemplateStructure("mixed");
      }

      // Load comments
      if (t.comments && typeof t.comments === "object") {
        const loadedComments = Object.entries(t.comments).map(
          ([key, value], index) => ({
            id: (index + 1).toString(),
            label: key
              .replace(/([A-Z])/g, " $1")
              .replace(/^./, (str) => str.toUpperCase()),
            value: value as string,
          })
        );
        if (loadedComments.length > 0) {
          setCommentFields(loadedComments);
        }
      }

      // Load grading system
      if (t.gradingScale && typeof t.gradingScale === "object") {
        const loadedGrading = Object.entries(t.gradingScale).map(
          ([grade, range], index) => ({
            id: (index + 1).toString(),
            grade,
            range: range as string,
            description: "",
          })
        );
        if (loadedGrading.length > 0) {
          setGradingSystem(loadedGrading);
        }
      }
    }
  }, [templateQuery, isEditMode]);

  // ==================== SUBJECT FUNCTIONS ====================
  const addSubjectCategory = () => {
    setSubjectCategories([
      ...subjectCategories,
      {
        id: Date.now().toString(),
        name: "New Category",
        defaultSubjects: [],
        customSubjects: [],
      },
    ]);
  };

  const removeSubjectCategory = (categoryId: string) => {
    setSubjectCategories(
      subjectCategories.filter((cat) => cat.id !== categoryId)
    );
  };

  const updateSubjectCategoryName = (categoryId: string, name: string) => {
    setSubjectCategories((prev) =>
      prev.map((c) => (c.id === categoryId ? { ...c, name } : c))
    );
  };

  const addDefaultSubject = (categoryId: string) => {
    setSubjectCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? { ...cat, defaultSubjects: [...cat.defaultSubjects, ""] }
          : cat
      )
    );
  };

  const updateSubject = (categoryId: string, index: number, value: string) => {
    setSubjectCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? {
              ...cat,
              defaultSubjects: cat.defaultSubjects.map((sub, i) =>
                i === index ? value : sub
              ),
            }
          : cat
      )
    );
  };

  const removeSubject = (categoryId: string, index: number) => {
    setSubjectCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? {
              ...cat,
              defaultSubjects: cat.defaultSubjects.filter(
                (_, i) => i !== index
              ),
            }
          : cat
      )
    );
  };

  // ==================== SKILL FUNCTIONS ====================
  const addSkillCategory = () => {
    setSkillCategories([
      ...skillCategories,
      {
        id: Date.now().toString(),
        name: "New Skill Category",
        defaultSkills: [],
        customSkills: [],
      },
    ]);
  };

  const removeSkillCategory = (categoryId: string) => {
    setSkillCategories(skillCategories.filter((cat) => cat.id !== categoryId));
  };

  const updateSkillCategoryName = (categoryId: string, name: string) => {
    setSkillCategories((prev) =>
      prev.map((c) => (c.id === categoryId ? { ...c, name } : c))
    );
  };

  const addDefaultSkill = (categoryId: string) => {
    setSkillCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? { ...cat, defaultSkills: [...cat.defaultSkills, ""] }
          : cat
      )
    );
  };

  const updateSkill = (categoryId: string, index: number, value: string) => {
    setSkillCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? {
              ...cat,
              defaultSkills: cat.defaultSkills.map((skill, i) =>
                i === index ? value : skill
              ),
            }
          : cat
      )
    );
  };

  const removeSkill = (categoryId: string, index: number) => {
    setSkillCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? {
              ...cat,
              defaultSkills: cat.defaultSkills.filter((_, i) => i !== index),
            }
          : cat
      )
    );
  };

  // ==================== COMMENT FUNCTIONS ====================
  const addCommentField = () => {
    setCommentFields([
      ...commentFields,
      { id: Date.now().toString(), label: "New Comment Field", value: "" },
    ]);
  };

  const updateCommentLabel = (id: string, label: string) => {
    setCommentFields((prev) =>
      prev.map((field) => (field.id === id ? { ...field, label } : field))
    );
  };

  const updateCommentValue = (id: string, value: string) => {
    setCommentFields((prev) =>
      prev.map((field) => (field.id === id ? { ...field, value } : field))
    );
  };

  const removeCommentField = (id: string) => {
    setCommentFields(commentFields.filter((field) => field.id !== id));
  };

  // ==================== GRADING FUNCTIONS ====================
  const addGradingRow = () => {
    setGradingSystem([
      ...gradingSystem,
      { id: Date.now().toString(), grade: "", range: "", description: "" },
    ]);
  };

  const updateGrading = (id: string, field: string, value: string) => {
    setGradingSystem((prev) =>
      prev.map((grade) =>
        grade.id === id ? { ...grade, [field]: value } : grade
      )
    );
  };

  const removeGradingRow = (id: string) => {
    setGradingSystem(gradingSystem.filter((grade) => grade.id !== id));
  };

  // ==================== SAVE FUNCTION ====================
  const handleSave = () => {
    const payload: TemplatePayload = {
      templateType: "Custom",
      templateName,
      termInfo,
      maxMarks,
      media,
    };

    // Convert comments array to object
    const commentsObj: Record<string, string> = {};
    commentFields.forEach((field) => {
      const key = field.label
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "") // Remove all non-alphanumeric characters
        .trim();
      if (key) {
        // Only add if key is not empty
        commentsObj[key] = field.value;
      }
    });
    payload.comments = commentsObj;

    // Convert grading to object
    const gradingObj: Record<string, string> = {};
    gradingSystem.forEach((grade) => {
      if (grade.grade && grade.range) {
        gradingObj[grade.grade] = grade.range;
      }
    });
    payload.gradingScale = gradingObj;

    if (templateStructure === "subject" || templateStructure === "mixed") {
      payload.subjectCategories = subjectCategories.map((cat) => ({
        ...cat,
        defaultSubjects: cat.defaultSubjects.filter((s) => s.trim() !== ""),
      }));
    }

    if (templateStructure === "skill" || templateStructure === "mixed") {
      payload.skillCategories = skillCategories.map((cat) => ({
        ...cat,
        defaultSkills: cat.defaultSkills.filter((s) => s.trim() !== ""),
      }));
    }

    const completedPayload = payload; // For debugging purposes
    // console.log("Payload to save:", completedPayload);

    if (isEditMode) {
      updateTemplate(completedPayload, {
        onSuccess: () => navigate("/Template"),
      });
    } else {
      createTemplate(completedPayload, {
        onSuccess: () => navigate("/Template"),
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[var(--bg-light)]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[var(--primary)] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[var(--text-gray)]">Loading template...</p>
        </div>
      </div>
    );
  }

  return (
    <section className="p-4 md:p-6 h-[90vh] overflow-y-auto bg-[var(--bg-light)]">
      <div className="max-w-6xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-[var(--text-gray)] hover:text-[var(--text-dark)] mb-4 transition-colors"
        >
          <ArrowLeft size={18} />
          Back to Templates
        </button>

        {/* Header */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
          <h1 className="text-3xl font-bold text-[var(--text-dark)] mb-2">
            {isEditMode ? "Edit" : "Create"} Custom Template
          </h1>
          <p className="text-[var(--text-gray)] mb-6">
            Build a fully customizable template with your own subjects, skills,
            comments, and grading system
          </p>

          {/* Template Info */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">
                Template Name
              </label>
              <input
                type="text"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                placeholder="Enter template name"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">
                Term
              </label>
              <input
                type="text"
                value={termInfo.term}
                onChange={(e) =>
                  setTermInfo({ ...termInfo, term: e.target.value })
                }
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                placeholder="e.g., Christmas Midterm"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">
                Session
              </label>
              <input
                type="text"
                value={termInfo.session}
                onChange={(e) =>
                  setTermInfo({ ...termInfo, session: e.target.value })
                }
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                placeholder="e.g., 2024/2025"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">
                Maximum Marks
              </label>
              <input
                type="number"
                value={maxMarks}
                onChange={(e) => setMaxMarks(Number(e.target.value))}
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Structure Selector */}
        {!isEditMode && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
            <h2 className="font-bold text-lg text-[var(--text-dark)] mb-4">
              Choose Template Structure
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={() => setTemplateStructure("subject")}
                className={`p-4 rounded-xl border-2 transition-all ${
                  templateStructure === "subject"
                    ? "border-[var(--primary)] bg-[var(--primary)]/10"
                    : "border-gray-200 hover:border-[var(--primary)]/50"
                }`}
              >
                <BookOpen
                  className={`mx-auto mb-2 ${
                    templateStructure === "subject"
                      ? "text-[var(--primary)]"
                      : "text-gray-400"
                  }`}
                  size={32}
                />
                <p className="font-semibold text-[var(--text-dark)]">
                  Subject-Based
                </p>
                <p className="text-xs text-[var(--text-gray)] mt-1">
                  Grade by subjects and topics
                </p>
              </button>

              <button
                onClick={() => setTemplateStructure("skill")}
                className={`p-4 rounded-xl border-2 transition-all ${
                  templateStructure === "skill"
                    ? "border-[var(--primary)] bg-[var(--primary)]/10"
                    : "border-gray-200 hover:border-[var(--primary)]/50"
                }`}
              >
                <Target
                  className={`mx-auto mb-2 ${
                    templateStructure === "skill"
                      ? "text-[var(--primary)]"
                      : "text-gray-400"
                  }`}
                  size={32}
                />
                <p className="font-semibold text-[var(--text-dark)]">
                  Skill-Based
                </p>
                <p className="text-xs text-[var(--text-gray)] mt-1">
                  Assess developmental skills
                </p>
              </button>

              <button
                onClick={() => setTemplateStructure("mixed")}
                className={`p-4 rounded-xl border-2 transition-all ${
                  templateStructure === "mixed"
                    ? "border-[var(--primary)] bg-[var(--primary)]/10"
                    : "border-gray-200 hover:border-[var(--primary)]/50"
                }`}
              >
                <div className="flex justify-center gap-2 mb-2">
                  <BookOpen
                    className={`${
                      templateStructure === "mixed"
                        ? "text-[var(--primary)]"
                        : "text-gray-400"
                    }`}
                    size={24}
                  />
                  <Target
                    className={`${
                      templateStructure === "mixed"
                        ? "text-[var(--primary)]"
                        : "text-gray-400"
                    }`}
                    size={24}
                  />
                </div>
                <p className="font-semibold text-[var(--text-dark)]">Mixed</p>
                <p className="text-xs text-[var(--text-gray)] mt-1">
                  Both subjects and skills
                </p>
              </button>
            </div>
          </div>
        )}

        {/* Subject Builder */}
        {(templateStructure === "subject" || templateStructure === "mixed") && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-[var(--text-dark)] flex items-center gap-2">
                <BookOpen size={24} className="text-[var(--primary)]" />
                Subject Categories
              </h2>
              <button
                onClick={addSubjectCategory}
                className="flex items-center gap-2 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white px-4 py-2 rounded-lg hover:shadow-md transition-all"
              >
                <Plus size={16} />
                Add Category
              </button>
            </div>

            {subjectCategories.length === 0 && (
              <div className="text-center py-8 text-[var(--text-gray)]">
                <BookOpen size={48} className="mx-auto mb-3 opacity-30" />
                <p>
                  No subject categories yet. Click "Add Category" to start
                  building.
                </p>
              </div>
            )}

            {subjectCategories.map((cat) => (
              <div
                key={cat.id}
                className="border border-gray-200 p-5 mb-4 rounded-xl bg-[var(--bg-light)]"
              >
                <div className="flex items-center gap-3 mb-4">
                  <input
                    type="text"
                    className="flex-1 border border-gray-200 p-3 rounded-lg font-semibold outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                    value={cat.name}
                    onChange={(e) =>
                      updateSubjectCategoryName(cat.id, e.target.value)
                    }
                    placeholder="Category name"
                  />
                  <button
                    onClick={() => removeSubjectCategory(cat.id)}
                    className="text-red-500 hover:bg-red-50 p-3 rounded-lg transition-all"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>

                <div className="space-y-3 mb-3">
                  <p className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                    <Edit3 size={14} />
                    Subjects:
                  </p>
                  {cat.defaultSubjects.map((sub, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 bg-white border border-gray-200 p-3 rounded-xl hover:border-[var(--primary)]/50 transition-all"
                    >
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center flex-shrink-0">
                        <BookOpen size={16} className="text-white" />
                      </div>
                      <input
                        type="text"
                        value={sub}
                        onChange={(e) =>
                          updateSubject(cat.id, i, e.target.value)
                        }
                        className="flex-1 outline-none text-[var(--text-dark)]"
                        placeholder="Enter subject name"
                      />
                      <span className="text-sm text-[var(--text-gray)]">
                        /{maxMarks}
                      </span>
                      <button
                        onClick={() => removeSubject(cat.id, i)}
                        className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => addDefaultSubject(cat.id)}
                  className="flex items-center gap-2 text-sm text-[var(--primary)] font-medium hover:underline"
                >
                  <Plus size={14} />
                  Add Subject
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Skill Builder */}
        {(templateStructure === "skill" || templateStructure === "mixed") && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-[var(--text-dark)] flex items-center gap-2">
                <Target size={24} className="text-[var(--primary)]" />
                Skill Categories
              </h2>
              <button
                onClick={addSkillCategory}
                className="flex items-center gap-2 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white px-4 py-2 rounded-lg hover:shadow-md transition-all"
              >
                <Plus size={16} />
                Add Category
              </button>
            </div>

            {skillCategories.length === 0 && (
              <div className="text-center py-8 text-[var(--text-gray)]">
                <Target size={48} className="mx-auto mb-3 opacity-30" />
                <p>
                  No skill categories yet. Click "Add Category" to start
                  building.
                </p>
              </div>
            )}

            {skillCategories.map((cat) => (
              <div
                key={cat.id}
                className="border border-gray-200 p-5 mb-4 rounded-xl bg-[var(--bg-light)]"
              >
                <div className="flex items-center gap-3 mb-4">
                  <input
                    type="text"
                    className="flex-1 border border-gray-200 p-3 rounded-lg font-semibold outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                    value={cat.name}
                    onChange={(e) =>
                      updateSkillCategoryName(cat.id, e.target.value)
                    }
                    placeholder="Category name"
                  />
                  <button
                    onClick={() => removeSkillCategory(cat.id)}
                    className="text-red-500 hover:bg-red-50 p-3 rounded-lg transition-all"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>

                <div className="space-y-3 mb-3">
                  <p className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                    <Edit3 size={14} />
                    Skills:
                  </p>
                  {cat.defaultSkills.map((skill, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 bg-white border border-gray-200 p-3 rounded-xl hover:border-[var(--primary)]/50 transition-all"
                    >
                      <input
                        type="text"
                        value={skill}
                        onChange={(e) => updateSkill(cat.id, i, e.target.value)}
                        className="flex-1 outline-none text-[var(--text-dark)]"
                        placeholder="Enter skill description"
                      />
                      <button
                        onClick={() => removeSkill(cat.id, i)}
                        className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => addDefaultSkill(cat.id)}
                  className="flex items-center gap-2 text-sm text-[var(--primary)] font-medium hover:underline"
                >
                  <Plus size={14} />
                  Add Skill
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Dynamic Comments Section */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg text-[var(--text-dark)] flex items-center gap-2">
              <Users size={20} className="text-[var(--primary)]" />
              Comment Fields
            </h2>
            <button
              onClick={addCommentField}
              className="flex items-center gap-2 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white px-4 py-2 rounded-lg hover:shadow-md transition-all"
            >
              <Plus size={16} />
              Add Comment Field
            </button>
          </div>

          <div className="space-y-4">
            {commentFields.map((field) => (
              <div
                key={field.id}
                className="border border-gray-200 p-4 rounded-xl bg-[var(--bg-light)]"
              >
                <div className="flex items-center gap-3 mb-3">
                  <input
                    type="text"
                    value={field.label}
                    onChange={(e) =>
                      updateCommentLabel(field.id, e.target.value)
                    }
                    className="flex-1 border border-gray-200 px-3 py-2 rounded-lg font-semibold text-sm outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                    placeholder="Comment field label"
                  />
                  <button
                    onClick={() => removeCommentField(field.id)}
                    className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={field.value}
                  onChange={(e) => updateCommentValue(field.id, e.target.value)}
                  className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all resize-none"
                  placeholder="Default comment text (optional)"
                ></textarea>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Grading System */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg text-[var(--text-dark)]">
              Grading System
            </h2>
            <button
              onClick={addGradingRow}
              className="flex items-center gap-2 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white px-4 py-2 rounded-lg hover:shadow-md transition-all"
            >
              <Plus size={16} />
              Add Grade
            </button>
          </div>

          <div className="space-y-3">
            {gradingSystem.map((grade) => (
              <div
                key={grade.id}
                className="flex items-center gap-3 border border-gray-200 p-3 rounded-xl bg-[var(--bg-light)]"
              >
                <input
                  type="text"
                  value={grade.grade}
                  onChange={(e) =>
                    updateGrading(grade.id, "grade", e.target.value)
                  }
                  className="w-32 border border-gray-200 px-3 py-2 rounded-lg text-center outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                  placeholder="A"
                />
                <input
                  type="text"
                  value={grade.range}
                  onChange={(e) =>
                    updateGrading(grade.id, "range", e.target.value)
                  }
                  className="w-40 border border-gray-200 px-3 py-2 rounded-lg text-center outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                  placeholder="90-100"
                />

                <input
                  type="text"
                  value={grade.description}
                  onChange={(e) =>
                    updateGrading(grade.id, "description", e.target.value)
                  }
                  className="flex-1 border border-gray-200 px-3 py-2 rounded-lg outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                  placeholder="Description (e.g., Excellent)"
                />
                <button
                  onClick={() => removeGradingRow(grade.id)}
                  className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-all"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* School Branding */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
          <h2 className="font-bold text-lg text-[var(--text-dark)] mb-4 flex items-center gap-2">
            <Palette size={20} className="text-[var(--primary)]" />
            School Branding & Signature
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="text-center p-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-[var(--primary)] transition-all">
              <div className="w-24 h-24 mx-auto mb-3">
                <img
                  src={media.schoolLogo}
                  className="w-full h-full rounded-xl object-cover border-2 border-gray-200"
                  alt="School Logo"
                />
              </div>
              <p className="text-sm font-semibold text-[var(--text-dark)] mb-1">
                School Logo
              </p>
              <p className="text-xs text-[var(--text-gray)] mb-2">
                Appears on the report header
              </p>
              <button
                type="button"
                className="text-sm text-[var(--primary)] font-medium hover:underline"
              >
                Upload Logo
              </button>
            </div>

            <div className="text-center p-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-[var(--primary)] transition-all">
              <div className="w-24 h-24 mx-auto mb-3">
                <img
                  src={media.teacherSignature}
                  className="w-full h-full rounded-xl object-cover border-2 border-gray-200"
                  alt="Teacher Signature"
                />
              </div>
              <p className="text-sm font-semibold text-[var(--text-dark)] mb-1">
                Teacher Signature
              </p>
              <p className="text-xs text-[var(--text-gray)] mb-2">
                Digital signature for report card
              </p>
              <button
                type="button"
                className="text-sm text-[var(--primary)] font-medium hover:underline"
              >
                Upload Signature
              </button>
            </div>
          </div>
        </div>

        {/* Save Buttons */}
        <div className="flex gap-4">
          <button
            onClick={() => navigate("/templates")}
            className="flex-1 py-3 border-2 border-gray-200 rounded-xl text-[var(--text-dark)] font-semibold hover:bg-[var(--bg-light)] transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-3 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Save size={20} />
            {isEditMode ? "Update Template" : "Save Template"}
          </button>
        </div>

        <div className="h-10"></div>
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

export default CustomTemplate;
