import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Plus,
  Trash2,
  ArrowLeft,
  Save,
  BookOpen,
  Calculator,
  FlaskConical,
  Users,
  Globe,
  Palette,
  Edit3,
} from "lucide-react";
import {
  useCreateTemplateMutation,
  useUpdateTemplateMutation,
} from "../../services/mutation";
import { useFetchTemplateById, useGetCurrentUser } from "../../services/queries";
import type { ITemplateItem } from "../../types/TypeChecks";
import { defaultImage } from "../../utils/constants";

const EditMidtermTemplate = () => {
  const { id } = useParams(); // If id exists, we're in edit mode
  const navigate = useNavigate();
  const isEditMode = !!id;

  const { data: templateQuery, isLoading } = useFetchTemplateById(id || "");
  const { mutate: createTemplate } = useCreateTemplateMutation();
  const { mutate: updateTemplate } = useUpdateTemplateMutation(id || "");
    const { data: currentUser, isLoading: isCurrentUserLoading } = useGetCurrentUser();
  

  // Initial categories structure
  const initialCategories = [
    {
      id: "numeracy",
      name: "NUMERACY",
      icon: Calculator,
      color: "from-blue-500 to-blue-600",
      subjects: [
        "Problem Solving",
        "Quantitative Aptitude",
        "Non Verbal Reasoning",
      ],
    },
    {
      id: "literacy",
      name: "LITERACY",
      icon: BookOpen,
      color: "from-purple-500 to-purple-600",
      subjects: [
        "Comprehension",
        "Grammar",
        "Creative Writing/Poetry",
        "Phonics & Spelling",
        "Verbal Reasoning",
      ],
    },
    {
      id: "science",
      name: "BASIC SCIENCE and TECHNOLOGY",
      icon: FlaskConical,
      color: "from-green-500 to-green-600",
      subjects: [
        "Science",
        "Digital Literacy",
        "Pre-Vocational Studies",
        "Physical and Health Education",
        "Home Economics",
      ],
    },
    {
      id: "social",
      name: "Social and Citizenship Studies",
      icon: Globe,
      color: "from-orange-500 to-orange-600",
      subjects: [
        "Social Studies & Current Affairs",
        "Nigeria History",
        "Reading & Literature",
        "Christian Religious Knowledge",
      ],
    },
    {
      id: "arts",
      name: "Arts and Languages",
      icon: Palette,
      color: "from-pink-500 to-pink-600",
      subjects: [
        "Cultural and Creative Art",
        "French",
        "Hand writing",
        "Music",
        "Yoruba",
      ],
    },
  ];

  const [subjectCategories, setSubjectCategories] = useState(initialCategories);
  const [templateName, setTemplateName] = useState(
    "Christmas Midterm Assessment Report"
  );
  const [termInfo, setTermInfo] = useState({
    term: "Christmas Midterm",
    session: "2025/2026",
  });
  const [maxMarks, setMaxMarks] = useState(20);
  const [comments, setComments] = useState({
    generalAttitude: "",
    parentsHelp: "",
    teacherComment: "",
  });
  const [media] = useState({
    schoolLogo: isCurrentUserLoading ? defaultImage : currentUser?.schoolId.logoUrl || defaultImage,
    teacherSignature: defaultImage,
  });
  const [customSubjects, setCustomSubjects] = useState<{
    [key: string]: string[];
  }>({});

  // Load existing template data in edit mode
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (isEditMode && templateQuery?.data) {
      const template = templateQuery.data;
      setTemplateName(template.templateName);
      setTermInfo(template.termInfo);
      setMaxMarks(template.maxMarks || 20);
      setComments(template.comments);

      // Merge fetched categories with icons and colors
      const mergedCategories = template.subjectCategories.map(
        (cat: ITemplateItem["subjectCategories"][0]) => {
          const initialCat = initialCategories.find((ic) => ic.id === cat.id);
          return {
            ...cat,
            icon: initialCat?.icon || BookOpen,
            color: initialCat?.color || "from-gray-500 to-gray-600",
            subjects: cat.defaultSubjects, // Use the fetched default subjects
          };
        }
      );

      setSubjectCategories(mergedCategories);

      // Set custom subjects
      const customs: { [key: string]: string[] } = {};
      template.subjectCategories.forEach(
        (cat: ITemplateItem["subjectCategories"][0]) => {
          if (cat.customSubjects?.length > 0) {
            customs[cat.id] = cat.customSubjects;
          }
        }
      );
      setCustomSubjects(customs);
    }
  }, [templateQuery, isEditMode]);

  // Functions to edit default subjects
  const addDefaultSubject = (categoryId: string) => {
    setSubjectCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? { ...cat, subjects: [...cat.subjects, ""] }
          : cat
      )
    );
  };

  const updateDefaultSubject = (
    categoryId: string,
    index: number,
    value: string
  ) => {
    setSubjectCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? {
              ...cat,
              subjects: cat.subjects.map((subject, i) =>
                i === index ? value : subject
              ),
            }
          : cat
      )
    );
  };

  const removeDefaultSubject = (categoryId: string, index: number) => {
    setSubjectCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? { ...cat, subjects: cat.subjects.filter((_, i) => i !== index) }
          : cat
      )
    );
  };

  // Custom subjects functions
  const addCustomSubject = (categoryId: string) => {
    setCustomSubjects((prev) => ({
      ...prev,
      [categoryId]: [...(prev[categoryId] || []), ""],
    }));
  };

  const updateCustomSubject = (
    categoryId: string,
    index: number,
    value: string
  ) => {
    setCustomSubjects((prev) => ({
      ...prev,
      [categoryId]: prev[categoryId].map((subject, i) =>
        i === index ? value : subject
      ),
    }));
  };

  const removeCustomSubject = (categoryId: string, index: number) => {
    setCustomSubjects((prev) => ({
      ...prev,
      [categoryId]: prev[categoryId].filter((_, i) => i !== index),
    }));
  };

  const handleSave = () => {
    const payload = {
      templateType: "Midterm",
      templateName,
      termInfo,
      maxMarks,
      subjectCategories: subjectCategories.map((cat) => ({
        id: cat.id,
        name: cat.name,
        defaultSubjects: cat.subjects.filter(
          (subject) => subject.trim() !== ""
        ), // Remove empty
        customSubjects: (customSubjects[cat.id] || []).filter(
          (subject) => subject.trim() !== ""
        ),
      })),
      comments,
      media,
    };

    if (isEditMode) {
      updateTemplate(payload, {
        onSuccess: () => navigate("/templates"),
      });
    } else {
      createTemplate(payload, {
        onSuccess: () => navigate("/templates"),
      });
    }
  };

  const totalSubjects =
    subjectCategories.reduce((sum, cat) => sum + cat.subjects.length, 0) +
    Object.values(customSubjects).reduce(
      (sum, subjects) => sum + subjects.length,
      0
    );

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
            {isEditMode ? "Edit" : "Create"} Midterm Template
          </h1>
          <p className="text-[var(--text-gray)] mb-6">
            {isEditMode
              ? "Update your existing midterm assessment template"
              : "Build a comprehensive midterm assessment template with cognitive ability subjects"}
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
                  setTermInfo((prev) => ({ ...prev, term: e.target.value }))
                }
                placeholder="e.g., Christmas Midterm"
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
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
                  setTermInfo((prev) => ({ ...prev, session: e.target.value }))
                }
                placeholder="e.g., 2025/2026"
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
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

        {/* Stats Card */}
        <div className="bg-gradient-to-r from-[var(--primary)]/10 to-[var(--primary-warm)]/10 border border-[var(--primary)]/20 rounded-xl p-5 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--text-gray)] mb-1">
                Total Subjects
              </p>
              <p className="text-3xl font-bold text-[var(--text-dark)]">
                {totalSubjects}
              </p>
            </div>
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center">
              <BookOpen size={32} className="text-white" />
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
          <p className="text-sm text-blue-800">
            <span className="font-semibold">Note:</span> You can now edit, add,
            or remove any subjects. Changes will be saved to the template and
            used for all future report cards.
          </p>
        </div>

        {/* Subject Categories */}
        {subjectCategories.map((category) => {
          const Icon = category.icon;
          return (
            <div
              key={category.id}
              className="bg-white p-6 rounded-2xl shadow-sm border mb-6"
            >
              {/* Category Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${category.color} flex items-center justify-center`}
                  >
                    <Icon size={24} className="text-white" />
                  </div>
                  <div>
                    <h2 className="font-bold text-lg text-[var(--text-dark)]">
                      {category.name}
                    </h2>
                    <p className="text-sm text-[var(--text-gray)]">
                      {category.subjects.length} subjects
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => addDefaultSubject(category.id)}
                  className="flex items-center gap-2 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white px-4 py-2 rounded-lg hover:shadow-md transition-all"
                >
                  <Plus size={16} />
                  Add Subject
                </button>
              </div>

              {/* Default Subjects - NOW EDITABLE! */}
              <div className="space-y-3 mb-4">
                <p className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                  <Edit3 size={14} />
                  Subjects (Editable):
                </p>
                {category.subjects.map((subject, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 border border-gray-200 p-3 rounded-xl hover:border-[var(--primary)]/50 transition-all"
                  >
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center flex-shrink-0">
                      <BookOpen size={16} className="text-white" />
                    </div>
                    <input
                      type="text"
                      placeholder="Enter subject name..."
                      value={subject}
                      onChange={(e) =>
                        updateDefaultSubject(category.id, index, e.target.value)
                      }
                      className="flex-1 outline-none text-[var(--text-dark)] font-medium"
                    />
                    <span className="text-sm text-[var(--text-gray)]">
                      /{maxMarks}
                    </span>
                    <button
                      onClick={() => removeDefaultSubject(category.id, index)}
                      className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Custom Subjects */}
              {customSubjects[category.id] &&
                customSubjects[category.id].length > 0 && (
                  <div className="space-y-3 pt-4 border-t border-gray-200">
                    <p className="text-sm font-semibold text-[var(--text-dark)]">
                      Custom Subjects:
                    </p>
                    {customSubjects[category.id].map((subject, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 border border-gray-200 p-3 rounded-xl bg-[var(--bg-light)]"
                      >
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center flex-shrink-0">
                          <BookOpen size={16} className="text-white" />
                        </div>
                        <input
                          type="text"
                          placeholder="Enter custom subject..."
                          value={subject}
                          onChange={(e) =>
                            updateCustomSubject(
                              category.id,
                              index,
                              e.target.value
                            )
                          }
                          className="flex-1 outline-none text-[var(--text-dark)] bg-transparent"
                        />
                        <span className="text-sm text-[var(--text-gray)]">
                          /{maxMarks}
                        </span>
                        <button
                          onClick={() =>
                            removeCustomSubject(category.id, index)
                          }
                          className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-all"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

              <button
                onClick={() => addCustomSubject(category.id)}
                className="mt-3 flex items-center gap-2 text-sm text-[var(--primary)] font-medium hover:underline"
              >
                <Plus size={14} />
                Add Custom Subject
              </button>
            </div>
          );
        })}

        {/* Comments, Media, and Grading sections remain the same */}
        {/* Comments Section */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
          <h2 className="font-bold text-lg text-[var(--text-dark)] mb-4 flex items-center gap-2">
            <Users size={20} className="text-[var(--primary)]" />
            Assessment Comments & Feedback
          </h2>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">
                General Attitude and Conduct
              </label>
              <textarea
                rows={3}
                value={comments.generalAttitude}
                onChange={(e) =>
                  setComments((prev) => ({
                    ...prev,
                    generalAttitude: e.target.value,
                  }))
                }
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all resize-none"
                placeholder="Describe the student's general attitude and conduct..."
              ></textarea>
            </div>

            <div>
              <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">
                Ways in Which Parents Might Help
              </label>
              <textarea
                rows={3}
                value={comments.parentsHelp}
                onChange={(e) =>
                  setComments((prev) => ({
                    ...prev,
                    parentsHelp: e.target.value,
                  }))
                }
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all resize-none"
                placeholder="Suggestions for how parents can help their child..."
              ></textarea>
            </div>

            <div>
              <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">
                Teacher's Comments
              </label>
              <textarea
                rows={3}
                value={comments.teacherComment}
                onChange={(e) =>
                  setComments((prev) => ({
                    ...prev,
                    teacherComment: e.target.value,
                  }))
                }
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all resize-none"
                placeholder="Write teacher's overall comment..."
              ></textarea>
            </div>
          </div>
        </div>

        {/* Signatures & Logo */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
          <h2 className="font-bold text-lg text-[var(--text-dark)] mb-4 flex items-center gap-2">
            <Palette size={20} className="text-[var(--primary)]" />
            School Branding & Signature
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* School Logo */}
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

            {/* Teacher Signature */}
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

        {/* Grading Information */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border mb-6">
          <h2 className="font-bold text-lg text-[var(--text-dark)] mb-4">
            Grading Information
          </h2>
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500 flex items-center justify-center flex-shrink-0">
                <Calculator size={20} className="text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--text-dark)] mb-1">
                  Midterm Test Scoring
                </p>
                <p className="text-sm text-[var(--text-gray)]">
                  Each subject will be graded out of{" "}
                  <span className="font-bold text-blue-700">
                    {maxMarks} marks
                  </span>
                  . A total score will be automatically calculated across all
                  subjects.
                </p>
              </div>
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

export default EditMidtermTemplate;
