import { useState, useEffect, useReducer } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Plus,
  Trash2,
  ArrowLeft,
  Save,
  BookOpen,
  Palette,
  Award,
  Calendar,
  MessageSquare,
  Target,
  Edit2,
  X,
  Calculator,
} from "lucide-react";

import {
  useCreateTemplateMutation,
  useUpdateTemplateMutation,
} from "../../services/mutation";
import { useFetchTemplateById, useGetCurrentUser } from "../../services/queries";
import { defaultImage } from "../../utils/constants";

// generate IDs outside component render to avoid impure calls during render
const makeId = () => `id-${Date.now()}`;

const PrimaryTemplate = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const { data: templateQuery, isLoading } = useFetchTemplateById(id || "");
  const { mutate: createTemplate } = useCreateTemplateMutation();
  const { mutate: updateTemplate } = useUpdateTemplateMutation(id || "");
    const { data: currentUser, isLoading: isCurrentUserLoading } = useGetCurrentUser();

  // console.log("Template Query Data:", templateQuery);

  // Types
  type ColumnType = "numeric" | "text";

  type ColumnHeader = {
    id: string;
    name: string;
    type: ColumnType;
    maxScore?: number;
    formula?: string;
  };

  type Subject = {
    id: string;
    name: string;
    total: number;
    gpa: string;
    // dynamic columns (numeric or text) will be added as keys
    [colId: string]: string | number | undefined;
  };

  // Default Grading System
  const defaultGradingSystem: { id: string; score: string; range: string; GPA: number }[] = [
    { id: "1", score: "A", range: "90-100", GPA: 4.5 },
    { id: "2", score: "B", range: "70-89", GPA: 3.5 },
    { id: "3", score: "C", range: "60-69", GPA: 3.0 },
    { id: "4", score: "D", range: "50-59", GPA: 2.0 },
    { id: "5", score: "F", range: "0-49", GPA: 1.0 },
  ];

  // Default Column Headers with formulas and types
  const defaultColumnHeaders: ColumnHeader[] = [
    { id: "midterm", name: "Midterm", type: "numeric", maxScore: 20 },
    { id: "classwork", name: "Classwork", type: "numeric", maxScore: 10 },
    { id: "homework", name: "Homework", type: "numeric", maxScore: 10 },
    { id: "exam", name: "Exam", type: "numeric", maxScore: 60 },
    { id: "total", name: "Total", type: "numeric", maxScore: 100, formula: "sum" },
  ];

  const [editingColumn, setEditingColumn] = useState<string | null>(null);

  // Default Subjects
  const defaultSubjectNames = [
    "Mathematics",
    "English",
    "Science",
    "Social Studies",
    "Computer",
    "French",
    "Handwriting",
    "Creative Art",
    "Verbal Reasoning",
    "Quantitative Reasoning",
    "CRK",
    "CCA",
  ];

  const initialSubjects: Subject[] = defaultSubjectNames.map((name) => {
    const subject: Subject = {
      id: name.toLowerCase().replace(/\s+/g, "-"),
      name,
      total: 0,
      gpa: "",
    } as Subject;

    defaultColumnHeaders.forEach((col) => {
      if (col.id !== "total" && col.id !== "gpa") {
        subject[col.id] = "";
      }
    });

    return subject;
  });

  // Behavioural & Psychomotor defaults
  const defaultBehaviouralSkills = [
    "Punctuality",
    "Neatness",
    "Politeness",
    "Attitude to Work",
    "Honesty",
    "Leadership",
  ];

  const initialBehavioural = defaultBehaviouralSkills.map((name) => ({
    id: name.toLowerCase().replace(/\s+/g, "-"),
    name,
    grade: "",
  }));

  const defaultPsychomotorSkills = [
    "Handwriting",
    "Drawing",
    "Games",
    "Music",
    "Verbal Fluency",
  ];

  const initialPsychomotor = defaultPsychomotorSkills.map((name) => ({
    id: name.toLowerCase().replace(/\s+/g, "-"),
    name,
    grade: "",
  }));

  // STATE (single reducer)
  type TemplateState = {
    templateName: string;
    termInfo: { term: string; session: string };
    subjects: Subject[];
    behaviouralSkills: { id: string; name: string; grade: string }[];
    psychomotorSkills: { id: string; name: string; grade: string }[];
    attendance: { schoolOpen: string; present: string; absent: string };
    comments: { teacher: string; headTeacher: string };
    gradingSystem: { id: string; score: string; range: string; GPA: number }[];
    columnHeaders: ColumnHeader[];
  };

  const initialTemplateState: TemplateState = {
    templateName: "Primary End of Term Report",
    termInfo: { term: "Third Term", session: "2024/2025" },
    subjects: initialSubjects,
    behaviouralSkills: initialBehavioural,
    psychomotorSkills: initialPsychomotor,
    attendance: { schoolOpen: "", present: "", absent: "" },
    comments: { teacher: "", headTeacher: "" },
    gradingSystem: defaultGradingSystem,
    columnHeaders: defaultColumnHeaders,
  };

  type TemplateAction =
    | { type: "LOAD_TEMPLATE"; payload: Partial<TemplateState> }
    | { type: "UPDATE_TEMPLATE_NAME"; payload: string }
    | { type: "UPDATE_TERM_INFO"; payload: { term: string; session: string } }
    | { type: "UPDATE_ATTENDANCE"; payload: { [key: string]: string } }
    | { type: "UPDATE_COMMENTS"; payload: { [key: string]: string } }
    | { type: "UPDATE_SUBJECT_FIELD"; payload: { subjectId: string; field: string; value: string | number } }
    | { type: "ADD_SUBJECT"; payload: Subject }
    | { type: "REMOVE_SUBJECT"; payload: string }
    | { type: "UPDATE_COLUMN_HEADER"; payload: { columnId: string; field: string; value: string | number } }
    | { type: "ADD_COLUMN"; payload: ColumnHeader }
    | { type: "REMOVE_COLUMN"; payload: string; newSubjects: Subject[] }
    | { type: "SET_SUBJECTS"; payload: Subject[] }
    | { type: "SET_COLUMN_HEADERS"; payload: ColumnHeader[] }
    | { type: "UPDATE_GRADING_FIELD"; payload: { gradeId: string; field: string; value: number | string } }
    | { type: "ADD_GRADE_ROW"; payload: { id: string; score: string; range: string; GPA: number } }
    | { type: "REMOVE_GRADE_ROW"; payload: string }
    | { type: "SET_GRADING_SYSTEM"; payload: { id: string; score: string; range: string; GPA: number }[] }
    | { type: "UPDATE_BEHAVIOURAL_SKILL"; payload: { skillId: string; grade: string } }
    | { type: "SET_BEHAVIOURAL_SKILLS"; payload: { id: string; name: string; grade: string }[] }
    | { type: "UPDATE_PSYCHOMOTOR_SKILL"; payload: { skillId: string; grade: string } }
    | { type: "SET_PSYCHOMOTOR_SKILLS"; payload: { id: string; name: string; grade: string }[] };

  const templateReducer = (state: TemplateState, action: TemplateAction): TemplateState => {
    switch (action.type) {
      case "LOAD_TEMPLATE":
        return { ...state, ...action.payload };
      case "UPDATE_TEMPLATE_NAME":
        return { ...state, templateName: action.payload };
      case "UPDATE_TERM_INFO":
        return { ...state, termInfo: action.payload };
      case "UPDATE_ATTENDANCE":
        return { ...state, attendance: { ...state.attendance, ...action.payload } };
      case "UPDATE_COMMENTS":
        return { ...state, comments: { ...state.comments, ...action.payload } };
      case "UPDATE_SUBJECT_FIELD": {
        const newSubjects = state.subjects.map((s: Subject) => {
          if (s.id !== action.payload.subjectId) return s;
          const updated: Subject = { ...s, [action.payload.field]: action.payload.value } as Subject;
          const calculableColumns = state.columnHeaders.filter(
            (col: ColumnHeader) => !col.formula && col.type === "numeric"
          );
          let total = 0;
          calculableColumns.forEach((col: ColumnHeader) => {
            total += Number(updated[col.id as keyof typeof updated]) || 0;
          });
          updated.total = total;
          updated.gpa = ((total / 100) * 4).toFixed(2);
          return updated;
        });
        return { ...state, subjects: newSubjects };
      }
      case "ADD_SUBJECT":
        return { ...state, subjects: [...state.subjects, action.payload] };
      case "REMOVE_SUBJECT":
        return { ...state, subjects: state.subjects.filter((s) => s.id !== action.payload) };
      case "UPDATE_COLUMN_HEADER": {
        const newHeaders = state.columnHeaders.map((col) =>
          col.id === action.payload.columnId ? { ...col, [action.payload.field]: action.payload.value } : col
        );
        return { ...state, columnHeaders: newHeaders as ColumnHeader[] };
      }
      case "ADD_COLUMN":
        return { ...state, columnHeaders: [...state.columnHeaders, action.payload] as ColumnHeader[] };
      case "REMOVE_COLUMN":
        return { ...state, columnHeaders: action.newSubjects ? state.columnHeaders.filter((col) => col.id !== action.payload) : state.columnHeaders, subjects: action.newSubjects };
      case "SET_SUBJECTS":
        return { ...state, subjects: action.payload };
      case "SET_COLUMN_HEADERS":
        return { ...state, columnHeaders: action.payload };
      case "UPDATE_GRADING_FIELD": {
        const newGS = state.gradingSystem.map((item) =>
          item.id === action.payload.gradeId ? { ...item, [action.payload.field]: action.payload.value } : item
        );
        return { ...state, gradingSystem: newGS };
      }
      case "ADD_GRADE_ROW":
        return { ...state, gradingSystem: [...state.gradingSystem, action.payload] };
      case "REMOVE_GRADE_ROW":
        return { ...state, gradingSystem: state.gradingSystem.filter((g) => g.id !== action.payload) };
      case "SET_GRADING_SYSTEM":
        return { ...state, gradingSystem: action.payload };
      case "UPDATE_BEHAVIOURAL_SKILL": {
        const newBS = state.behaviouralSkills.map((b) =>
          b.id === action.payload.skillId ? { ...b, grade: action.payload.grade } : b
        );
        return { ...state, behaviouralSkills: newBS };
      }
      case "SET_BEHAVIOURAL_SKILLS":
        return { ...state, behaviouralSkills: action.payload };
      case "UPDATE_PSYCHOMOTOR_SKILL": {
        const newPS = state.psychomotorSkills.map((p) =>
          p.id === action.payload.skillId ? { ...p, grade: action.payload.grade } : p
        );
        return { ...state, psychomotorSkills: newPS };
      }
      case "SET_PSYCHOMOTOR_SKILLS":
        return { ...state, psychomotorSkills: action.payload };
      default:
        return state;
    }
  };

  const [state, dispatch] = useReducer(
    templateReducer,
    initialTemplateState
  );

  const {
    templateName,
    termInfo,
    subjects,
    behaviouralSkills,
    psychomotorSkills,
    attendance,
    comments,
    gradingSystem,
    columnHeaders,
  } = state;

  const [media] = useState({
    schoolLogo: defaultImage,
    teacherSignature: defaultImage,
    headTeacherSignature: defaultImage,
  });

  // Load template data in edit mode
  useEffect(() => {
    if (isEditMode && templateQuery?.data) {
      const t = templateQuery.data;
      // Defer and dispatch a single LOAD_TEMPLATE action to update reducer state
      Promise.resolve().then(() => {
        dispatch({
          type: "LOAD_TEMPLATE",
          payload: {
            templateName: t.templateName,
            termInfo: t.termInfo,
            comments: t.comments,
            subjects: t.subjects,
            behaviouralSkills: t.behaviouralSkills,
            psychomotorSkills: t.psychomotorSkills,
            attendance: t.attendance,
            gradingSystem: t.gradingSystem,
            columnHeaders: t.columnHeaders,
          },
        });
      });
    }
  }, [templateQuery, isEditMode]);

  // HANDLERS
  const updateSubjectField = (
    subjectId: string,
    field: string,
    value: string | number
  ) => {
    const newSubjects = subjects.map((s: Subject) => {
      if (s.id !== subjectId) return s;

      const updated: Subject = { ...s, [field]: value } as Subject;

      // Calculate total from non-calculated numeric columns only
      const calculableColumns = columnHeaders.filter(
        (col: ColumnHeader) => !col.formula && col.type === "numeric"
      );
      let total = 0;
      calculableColumns.forEach((col: ColumnHeader) => {
        total += Number(updated[col.id as keyof typeof updated]) || 0;
      });

      updated.total = total;
      updated.gpa = ((total / 100) * 4).toFixed(2);

      return updated;
    });

    dispatch({ type: "SET_SUBJECTS", payload: newSubjects });
  };

  const updateColumnHeader = (
    columnId: string,
    field: string,
    value: string | number
  ) => {
    dispatch({ type: "UPDATE_COLUMN_HEADER", payload: { columnId, field, value } });
  };

  const addColumnHeader = () => {
    const newColId = `col-${makeId()}`;
    const newCol = { id: newColId, name: "New Column", type: "numeric" as ColumnType, maxScore: 10 };
    dispatch({ type: "ADD_COLUMN", payload: newCol });
  };

  const removeColumnHeader = (columnId: string) => {
    const newSubjects = subjects.map((s: Subject) => {
      const copy = { ...s } as Subject;
      if (columnId in copy) {
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore - dynamic delete on index signature
        delete copy[columnId];
      }
      return copy;
    });
    dispatch({ type: "REMOVE_COLUMN" as const, payload: columnId, newSubjects } as TemplateAction);
  };

  const updateGradingField = (
    gradeId: string,
    field: string,
    value: number | string
  ) => {
    dispatch({ type: "UPDATE_GRADING_FIELD", payload: { gradeId, field, value } });
  };

  const addSubject = () => {
    const id = makeId();
    const newSubject: Subject = {
      id,
      name: "",
      total: 0,
      gpa: "",
    } as Subject;

    // Add fields for each column
    columnHeaders.forEach((col: ColumnHeader) => {
      if (col.id !== "total" && col.id !== "gpa") {
        newSubject[col.id] = "";
      }
    });

    dispatch({ type: "ADD_SUBJECT", payload: newSubject });
  };

  const removeSubject = (subjectId: string) => {
    dispatch({ type: "REMOVE_SUBJECT", payload: subjectId });
  };

  const addGradeRow = () => {
    const newRow = { id: makeId(), score: "", range: "", GPA: 0 };
    dispatch({ type: "ADD_GRADE_ROW", payload: newRow });
  };

  const removeGradeRow = (gradeId: string) => {
    dispatch({ type: "REMOVE_GRADE_ROW", payload: gradeId });
  };

  const handleSave = () => {
    const payload = {
      templateType: "Primary",
      templateName,
      termInfo,
      structure: {
        subjects,
        behaviouralSkills,
        psychomotorSkills,
        attendance,
        gradingSystem,
        comments,
        columnHeaders, // Save column headers configuration
      },

      media,
    };

    // console.log("Payload:", payload);
    if (isEditMode) {
      updateTemplate(payload, {
        onSuccess: () => navigate("/Template"),
      });
    } else {
      createTemplate(payload, {
        onSuccess: () => navigate("/Template"),
      });
    }
  };

  // Loading Screen
  if (isLoading || isCurrentUserLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-(--bg-light)">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-(--primary) border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-(--text-gray)">Loading template...</p>
        </div>
      </div>
    );
  }

  return (
    <section className="p-4 md:p-6 h-[90vh] overflow-y-auto bg-(--bg-light)">
      <div className="max-w-6xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-(--text-gray) hover:text-(--text-dark) mb-4 transition-colors"
        >
          <ArrowLeft size={18} />
          Back to Templates
        </button>

        {/* Header */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
          <h1 className="text-3xl font-bold text-(--text-dark) mb-2">
            {isEditMode ? "Edit" : "Create"} Primary Template
          </h1>
          <p className="text-(--text-gray) mb-6">
            Configure comprehensive end-of-term report with subjects, behavior,
            and attendance
          </p>

          {/* Template Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-semibold text-(--text-dark) mb-2 block">
                Template Name
              </label>
              <input
                type="text"
                value={templateName}
                onChange={(e) => dispatch({ type: "UPDATE_TEMPLATE_NAME", payload: e.target.value })}
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-(--primary) focus:ring-2 focus:ring-(--primary)/20 transition-all"
                placeholder="Template Name"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-(--text-dark) mb-2 block">
                Term
              </label>
              <input
                type="text"
                value={termInfo.term}
                onChange={(e) =>
                  dispatch({ type: "UPDATE_TERM_INFO", payload: { ...termInfo, term: e.target.value } })
                }
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-(--primary) focus:ring-2 focus:ring-(--primary)/20 transition-all"
                placeholder="e.g., Third Term"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-(--text-dark) mb-2 block">
                Session
              </label>
              <input
                type="text"
                value={termInfo.session}
                onChange={(e) =>
                  dispatch({ type: "UPDATE_TERM_INFO", payload: { ...termInfo, session: e.target.value } })
                }
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-(--primary) focus:ring-2 focus:ring-(--primary)/20 transition-all"
                placeholder="e.g., 2024/2025"
              />
            </div>
          </div>
        </div>

        {/* Subjects Table */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg text-(--text-dark) flex items-center gap-2">
              <BookOpen size={20} className="text-(--primary)" />
              Subjects & Scores
            </h2>
            <button
              onClick={addSubject}
              className="flex items-center gap-2 bg-linear-to-r from-(--primary) to-(--primary-warm) text-white px-4 py-2 rounded-lg hover:shadow-md transition-all"
            >
              <Plus size={16} />
              Add Subject
            </button>
          </div>

          {/* Column Headers Management */}
          <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
            <div className="flex items-center gap-2 mb-3">
              <Calculator size={16} className="text-blue-600" />
              <h3 className="font-semibold text-sm text-blue-900">
                Manage Columns
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {columnHeaders.map((col: ColumnHeader) => (
                <div
                  key={col.id}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${
                    col.formula
                      ? "bg-amber-100 border-amber-300"
                      : "bg-white border-gray-300"
                  }`}
                >
                  {editingColumn === col.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={col.name}
                        onChange={(e) =>
                          updateColumnHeader(col.id, "name", e.target.value)
                        }
                        className="border border-gray-300 px-2 py-1 rounded text-sm"
                        placeholder="Column name"
                      />
                      <select
                        value={col.type}
                        onChange={(e) =>
                          updateColumnHeader(col.id, "type", e.target.value)
                        }
                        className="border border-gray-300 px-2 py-1 rounded text-sm"
                      >
                        <option value="numeric">Numeric</option>
                        <option value="text">Text/Grade</option>
                      </select>
                      {col.type === "numeric" && (
                        <input
                          type="number"
                          value={col.maxScore || ""}
                          onChange={(e) =>
                            updateColumnHeader(col.id, "maxScore", Number(e.target.value) || 0)
                          }
                          className="border border-gray-300 px-2 py-1 rounded text-sm w-16"
                          placeholder="Max"
                        />
                      )}
                      <button
                        onClick={() => setEditingColumn(null)}
                        className="text-green-600 hover:bg-green-100 p-1 rounded transition-colors"
                      >
                        ✓
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="text-sm font-medium">
                        {col.name} {col.type === "numeric" && `(${col.maxScore})`}
                      </span>
                      {col.type === "text" && (
                        <span className="text-xs bg-purple-200 px-2 py-0.5 rounded text-purple-900">
                          text
                        </span>
                      )}
                      {col.formula && (
                        <span className="text-xs bg-amber-200 px-2 py-0.5 rounded text-amber-900">
                          {col.formula}
                        </span>
                      )}
                      {col.id !== "total" && col.id !== "gpa" && (
                        <>
                          <button
                            onClick={() => setEditingColumn(col.id)}
                            className="text-blue-600 hover:bg-blue-100 p-1 rounded transition-colors"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => removeColumnHeader(col.id)}
                            className="text-red-600 hover:bg-red-100 p-1 rounded transition-colors"
                          >
                            <X size={14} />
                          </button>
                        </>
                      )}
                    </>
                  )}
                </div>
              ))}
              <button
                onClick={addColumnHeader}
                className="flex items-center gap-1 px-3 py-2 rounded-lg border-2 border-dashed border-blue-400 text-blue-600 hover:bg-blue-50 transition-colors"
              >
                <Plus size={14} />
                <span className="text-sm">Add Column</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-linear-to-r from-(--primary)/10 to-(--primary-warm)/10 border-b-2 border-(--primary)">
                  <th className="p-3 text-left font-bold text-(--text-dark)">
                    Subject
                  </th>
                  {columnHeaders
                    .filter((col: ColumnHeader) => col.id !== "gpa" && col.id !== "total")
                    .map((col: ColumnHeader) => (
                      <th
                        key={col.id}
                        className="p-3 text-center font-bold text-(--text-dark)"
                      >
                        {col.name}
                        {col.maxScore && !col.formula && (
                          <span className="block text-xs font-normal text-(--text-gray)">
                            ({col.maxScore})
                          </span>
                        )}
                      </th>
                    ))}
                  <th className="p-3 text-center font-bold text-(--text-dark)">
                    Total
                  </th>
                  <th className="p-3 text-center font-bold text-(--text-dark)">
                    GPA
                  </th>
                  <th className="p-3 text-center font-bold text-(--text-dark)">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                  {subjects.map((s: Subject, i: number) => (
                  <tr
                    key={s.id}
                    className={`border-b border-gray-100 hover:bg-(--bg-light) transition-colors ${
                      i % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                    }`}
                  >
                    <td className="p-3">
                      <input
                        value={s.name}
                        onChange={(e) =>
                          updateSubjectField(s.id, "name", e.target.value)
                        }
                        className="w-full border border-gray-200 px-3 py-2 rounded-lg outline-none focus:border-(--primary) focus:ring-2 focus:ring-(--primary)/20 transition-all"
                        placeholder="Subject name"
                      />
                    </td>

                    {columnHeaders
                      .filter((col: ColumnHeader) => col.id !== "gpa" && col.id !== "total")
                      .map((col: ColumnHeader) => (
                        <td className="p-3" key={col.id}>
                          {col.type === "numeric" ? (
                            <input
                              type="number"
                              value={s[col.id as keyof typeof s] || ""}
                              onChange={(e) =>
                                updateSubjectField(s.id, col.id, e.target.value)
                              }
                              max={col.maxScore}
                              className="w-20 border border-gray-200 px-2 py-2 rounded-lg text-center outline-none focus:border-(--primary) focus:ring-2 focus:ring-(--primary)/20 transition-all"
                              placeholder="0"
                            />
                          ) : (
                            <input
                              type="text"
                              value={s[col.id as keyof typeof s] || ""}
                              onChange={(e) =>
                                updateSubjectField(s.id, col.id, e.target.value)
                              }
                              className="w-20 border border-gray-200 px-2 py-2 rounded-lg text-center outline-none focus:border-(--primary) focus:ring-2 focus:ring-(--primary)/20 transition-all uppercase"
                              placeholder="A"
                              maxLength={3}
                            />
                          )}
                        </td>
                      ))}

                    <td className="p-3 text-center">
                      <span className="inline-block px-3 py-1 bg-linear-to-r from-(--primary) to-(--primary-warm) text-white font-bold rounded-lg">
                        {s.total}
                      </span>
                    </td>
                    <td className="p-3 text-center font-semibold text-(--primary)">
                      {s.gpa}
                    </td>

                    <td className="p-3 text-center">
                      <button
                        onClick={() => removeSubject(s.id)}
                        className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Behavioural Skills */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
          <h2 className="font-bold text-lg mb-4 text-(--text-dark) flex items-center gap-2">
            <Target size={20} className="text-(--primary)" />
            Behavioural Skills
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {behaviouralSkills.map((b: { id: string; name: string; grade: string }) => (
              <div
                key={b.id}
                className="flex items-center justify-between border border-gray-200 p-4 rounded-xl hover:border-(--primary)/50 transition-all"
              >
                <span className="font-medium text-(--text-dark)">
                  {b.name}
                </span>
                <select
                  value={b.grade}
                  onChange={(e) =>
                    dispatch({ type: "UPDATE_BEHAVIOURAL_SKILL", payload: { skillId: b.id, grade: e.target.value } })
                  }
                  className="border border-gray-200 px-4 py-2 rounded-lg outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all cursor-pointer"
                >
                  <option value="">Select</option>
                  <option value="A">A - Excellent</option>
                  <option value="B">B - Very Good</option>
                  <option value="C">C - Good</option>
                  <option value="D">D - Fair</option>
                </select>
              </div>
            ))}
          </div>
        </div>

        {/* Psychomotor Skills */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
          <h2 className="font-bold text-lg mb-4 text-(--text-dark) flex items-center gap-2">
            <Palette size={20} className="text-(--primary)" />
            Psychomotor Skills
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {psychomotorSkills.map((p: { id: string; name: string; grade: string }) => (
              <div
                key={p.id}
                className="flex items-center justify-between border border-gray-200 p-4 rounded-xl hover:border-(--primary)/50 transition-all"
              >
                <span className="font-medium text-(--text-dark)">
                  {p.name}
                </span>
                <select
                  value={p.grade}
                  onChange={(e) =>
                    dispatch({ type: "UPDATE_PSYCHOMOTOR_SKILL", payload: { skillId: p.id, grade: e.target.value } })
                  }
                  className="border border-gray-200 px-4 py-2 rounded-lg outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all cursor-pointer"
                >
                  <option value="">Select</option>
                  <option value="A">A - Excellent</option>
                  <option value="B">B - Very Good</option>
                  <option value="C">C - Good</option>
                  <option value="D">D - Fair</option>
                </select>
              </div>
            ))}
          </div>
        </div>

        {/* Grading System */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg text-(--text-dark) flex items-center gap-2">
              <Award size={20} className="text-(--primary)" />
              Grading System
            </h2>
            <button
              onClick={addGradeRow}
              className="flex items-center gap-2 bg-gradient-to-r from-(--primary) to-(--primary-warm) text-white px-4 py-2 rounded-lg hover:shadow-md transition-all"
            >
              <Plus size={16} />
              Add Grade
            </button>
          </div>

          <div className="space-y-3">
            {gradingSystem.map((grade: { id: string; score: string; range: string; GPA: number }) => (
              <div
                key={grade.id}
                className="flex items-center gap-3 border border-gray-200 p-3 rounded-xl bg-(--bg-light) hover:border-(--primary)/50 transition-all"
              >
                <input
                  type="text"
                  value={grade.score}
                  onChange={(e) =>
                    updateGradingField(grade.id, "score", e.target.value)
                  }
                  className="w-24 border border-gray-200 px-3 py-2 rounded-lg text-center font-bold outline-none focus:border-(--primary) focus:ring-2 focus:ring-(--primary)/20 transition-all"
                  placeholder="A"
                />
                <input
                  type="text"
                  value={grade.range}
                  onChange={(e) =>
                    updateGradingField(grade.id, "range", e.target.value)
                  }
                  className="w-32 border border-gray-200 px-3 py-2 rounded-lg text-center outline-none focus:border-(--primary) focus:ring-2 focus:ring-(--primary)/20 transition-all"
                  placeholder="90-100"
                />
                <input
                  type="number"
                  step="0.1"
                  value={grade.GPA}
                  onChange={(e) =>
                    updateGradingField(
                      grade.id,
                      "GPA",
                      parseFloat(e.target.value)
                    )
                  }
                  className="w-24 border border-gray-200 px-3 py-2 rounded-lg text-center outline-none focus:border-(--primary) focus:ring-2 focus:ring-(--primary)/20 transition-all"
                  placeholder="4.5"
                />
                <span className="flex-1 text-sm text-[var(--text-gray)]">
                  GPA Scale
                </span>
                <button
                  onClick={() => removeGradeRow(grade.id)}
                  className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-all"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Attendance */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
          <h2 className="font-bold text-lg mb-4 text-[var(--text-dark)] flex items-center gap-2">
            <Calendar size={20} className="text-[var(--primary)]" />
            Attendance Record
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { key: "schoolOpen", label: "School Days Open" },
              { key: "present", label: "Days Present" },
              { key: "absent", label: "Days Absent" },
            ].map(({ key, label }) => (
              <div key={key}>
                <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">
                  {label}
                </label>
                <input
                  type="number"
                  value={attendance[key as keyof typeof attendance]}
                  onChange={(e) =>
                      dispatch({ type: "UPDATE_ATTENDANCE", payload: { [key]: e.target.value } })
                  }
                  className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
                  placeholder="0"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Comments */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
          <h2 className="font-bold text-lg mb-4 text-[var(--text-dark)] flex items-center gap-2">
            <MessageSquare size={20} className="text-[var(--primary)]" />
            Comments & Remarks
          </h2>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">
                Teacher's Comment
              </label>
              <textarea
                value={comments.teacher}
                onChange={(e) =>
                  dispatch({ type: "UPDATE_COMMENTS", payload: { teacher: e.target.value } })
                }
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all resize-none"
                placeholder="Write teacher's comment..."
                rows={4}
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-[var(--text-dark)] mb-2 block">
                Head Teacher's Comment
              </label>
              <textarea
                value={comments.headTeacher}
                onChange={(e) =>
                  dispatch({ type: "UPDATE_COMMENTS", payload: { headTeacher: e.target.value } })
                }
                className="w-full border border-gray-200 px-4 py-3 rounded-xl outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 transition-all resize-none"
                placeholder="Write head teacher's comment..."
                rows={4}
              />
            </div>
          </div>
        </div>

        {/* School Branding */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
          <h2 className="font-bold text-lg text-[var(--text-dark)] mb-4 flex items-center gap-2">
            <Palette size={20} className="text-[var(--primary)]" />
            School Branding & Signatures
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                src: currentUser?.schoolId?.logoUrl || defaultImage,
                label: "School Logo",
                alt: "School Logo",
              },
              {
                src: media.teacherSignature,
                label: "Teacher Signature",
                alt: "Teacher Signature",
              },
              {
                src: media.headTeacherSignature,
                label: "Head Teacher Signature",
                alt: "Head Teacher Signature",
              },
            ].map(({ src, label, alt }) => (
              <div
                key={label}
                className="text-center p-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-[var(--primary)] transition-all"
              >
                <div className="w-24 h-24 mx-auto mb-3">
                  <img
                    src={src}
                    className="w-full h-full rounded-xl object-cover border-2 border-gray-200"
                    alt={alt}
                  />
                </div>
                <p className="text-sm font-semibold text-[var(--text-dark)] mb-1">
                  {label}
                </p>
                <button
                  type="button"
                  className="text-sm text-[var(--primary)] font-medium hover:underline"
                >
                  Upload
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Save Buttons */}
        <div className="flex gap-4 pb-6">
          <button
            onClick={() => navigate("/Template")}
            className="flex-1 py-3 border-2 border-gray-200 rounded-xl text-[var(--text-dark)] font-semibold hover:bg-[var(--bg-light)] transition-all"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            className="flex-1 py-3 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-xl font-semibold flex items-center justify-center gap-2 hover:shadow-lg transition-all"
          >
            <Save size={20} />
            {isEditMode ? "Update Template" : "Save Template"}
          </button>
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
        }
      `}</style>
    </section>
  );
};

export default PrimaryTemplate;
