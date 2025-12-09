import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import type { ITemplateItem } from "../../types/TypeChecks";
import { useFetchTemplates, useFetchClassById } from "../../services/queries";
import { useAssignTemplateToClassMutation } from "../../services/mutation";
import {
  CheckCircle,
  ArrowLeft,
  FileText,
  BookOpen,
  Target,
  Calendar,
  Info,
  Layers,
} from "lucide-react";

const AssignTemplate = () => {
  const { id: classId } = useParams();
  const navigate = useNavigate();

  const { data: classQuery } = useFetchClassById(classId || "");
  const { data: templateQuery, isLoading } = useFetchTemplates();

  const { mutate: assignTemplate, isPending: isAssigning } =
    useAssignTemplateToClassMutation();

  const classData = classQuery?.data;
  const templateData = templateQuery?.data || [];

  const [selectedTemplate, setSelectedTemplate] = useState("");

  const handleAssign = () => {
    if (!selectedTemplate) return;
    const payload = { classId: classId!, templateId: selectedTemplate };

    assignTemplate(payload, {
      onSuccess: () => {
        navigate(`/Classes`);
      },
    });
  };

  const getTemplateIcon = (type: string) => {
    switch (type) {
      case "Nursery":
        return <BookOpen size={24} className="text-pink-600" />;
      case "Primary":
        return <FileText size={24} className="text-blue-600" />;
      case "Midterm":
        return <Calendar size={24} className="text-purple-600" />;
      case "Custom":
        return <Target size={24} className="text-orange-600" />;
      default:
        return <FileText size={24} className="text-gray-600" />;
    }
  };

  const getTemplateColor = (type: string) => {
    switch (type) {
      case "Nursery":
        return "from-pink-200 to-pink-300";

      case "Primary":
        return "from-blue-200 to-blue-300";

      case "Midterm":
        return "from-purple-200 to-purple-300";

      case "Custom":
        return "from-orange-200 to-orange-300";

      default:
        return "from-gray-200 to-gray-300";
    }
  };

  const getTemplateDescription = (template: ITemplateItem) => {
    const type = template.templateType;
    if (type === "Nursery") {
      return "Skills-based assessment for early years education";
    } else if (type === "Primary") {
      return "Comprehensive subject grading with attendance tracking";
    } else if (type === "Midterm") {
      return "Quick progress check for mid-semester assessment";
    } else if (type === "Custom") {
      const hasSubjects = template.subjectCategories?.length > 0;
      const hasSkills = template.skillCategories?.length > 0;
      if (hasSubjects && hasSkills) {
        return "Custom template with both subjects and skills assessment";
      } else if (hasSubjects) {
        return "Custom subject-based assessment template";
      } else if (hasSkills) {
        return "Custom skills-based assessment template";
      }
      return "Custom assessment template";
    }
    return "Assessment template for student results";
  };

  const selectedTemplateData = templateData.find(
    (t) => t._id === selectedTemplate
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[90vh] overflow-y-auto bg-[var(--bg-light)]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[var(--primary)] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[var(--text-gray)]">Loading templates...</p>
        </div>
      </div>
    );
  }

  return (
    <section className="p-4 md:p-6 bg-[var(--bg-light)] h-[90vh] overflow-y-auto">
      <div className=" mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-[var(--text-gray)] hover:text-[var(--text-dark)] mb-6 transition-colors"
        >
          <ArrowLeft size={20} />
          <span className="font-medium">Back to Classes</span>
        </button>

        {/* Header Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center flex-shrink-0">
              <Layers size={28} className="text-white" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-dark)] mb-2">
                Assign Template to {classData?.name}
              </h1>
              <p className="text-sm text-[var(--text-gray)]">
                Choose a result template that will be used for this class's
                progress reports and assessments.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Templates List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-xl font-bold text-[var(--text-dark)] mb-4">
                Available Templates
              </h2>

              {templateData.length === 0 ? (
                <div className="text-center py-16">
                  <FileText size={64} className="text-gray-300 mx-auto mb-4" />
                  <p className="text-[var(--text-gray)] font-medium mb-2">
                    No templates found
                  </p>
                  <p className="text-sm text-[var(--text-gray)] mb-4">
                    Create a template first before assigning it to a class
                  </p>
                  <button
                    onClick={() => navigate("/templates/create")}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white font-semibold hover:shadow-lg transition-all"
                  >
                    Create Template
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {templateData.map((temp) => (
                    <div
                      key={temp._id}
                      onClick={() => setSelectedTemplate(temp._id)}
                      className={`p-5 rounded-xl border-2 cursor-pointer transition-all hover:shadow-md ${
                        selectedTemplate === temp._id
                          ? "border-[var(--primary)] bg-gradient-to-br from-[var(--primary)]/5 to-[var(--primary-warm)]/5 shadow-sm"
                          : "border-gray-200 hover:border-[var(--primary)]/50"
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        {/* Icon */}
                        <div
                          className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getTemplateColor(
                            temp.templateType
                          )} flex items-center justify-center flex-shrink-0 shadow-md`}
                        >
                          {getTemplateIcon(temp.templateType)}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-3 mb-2">
                            <h3 className="font-bold text-lg text-[var(--text-dark)]">
                              {temp.templateName}
                            </h3>
                            {selectedTemplate === temp._id && (
                              <CheckCircle
                                className="text-[var(--primary)] flex-shrink-0"
                                size={24}
                              />
                            )}
                          </div>

                          <p className="text-sm text-[var(--text-gray)] mb-3">
                            {getTemplateDescription(temp)}
                          </p>

                          {/* Meta Info */}
                          <div className="flex flex-wrap gap-2">
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-white border border-gray-200 rounded-full text-xs font-medium text-[var(--text-dark)]">
                              <FileText size={12} />
                              {temp.templateType}
                            </span>

                            {temp.subjectCategories?.length > 0 && (
                              <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 border border-blue-200 rounded-full text-xs font-medium text-blue-700">
                                <BookOpen size={12} />
                                {temp.subjectCategories.length} Subject{" "}
                                {temp.subjectCategories.length === 1
                                  ? "Category"
                                  : "Categories"}
                              </span>
                            )}

                            {temp.skillCategories?.length > 0 && (
                              <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-50 border border-green-200 rounded-full text-xs font-medium text-green-700">
                                <Target size={12} />
                                {temp.skillCategories.length} Skill{" "}
                                {temp.skillCategories.length === 1
                                  ? "Category"
                                  : "Categories"}
                              </span>
                            )}

                            {temp.termInfo && (
                              <span className="inline-flex items-center gap-1 px-3 py-1 bg-purple-50 border border-purple-200 rounded-full text-xs font-medium text-purple-700">
                                <Calendar size={12} />
                                {temp.termInfo.term} • {temp.termInfo.session}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Preview Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-6">
              <h2 className="text-xl font-bold text-[var(--text-dark)] mb-4">
                Selection Preview
              </h2>

              {selectedTemplateData ? (
                <div className="space-y-4">
                  {/* Selected Template Card */}
                  <div
                    className={`p-4 rounded-xl bg-gradient-to-br ${getTemplateColor(
                      selectedTemplateData.templateType
                    )}`}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
                        {getTemplateIcon(selectedTemplateData.templateType)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white/90 text-xs font-medium">
                          Selected Template
                        </p>
                        <p className="text-white font-bold truncate">
                          {selectedTemplateData.templateName}
                        </p>
                      </div>
                    </div>
                    <CheckCircle className="text-white" size={20} />
                  </div>

                  {/* Class Info */}
                  <div className="p-4 bg-[var(--bg-light)] rounded-xl">
                    <p className="text-xs font-semibold text-[var(--text-gray)] mb-2">
                      Assigning To:
                    </p>
                    <p className="font-bold text-[var(--text-dark)]">
                      {classData?.class.name}
                    </p>
                    {classData?.class.level && (
                      <p className="text-sm text-[var(--text-gray)] mt-1">
                        {classData.class.level} Level
                      </p>
                    )}
                  </div>

                  {/* Template Details */}
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                    <p className="text-xs font-semibold text-blue-800 mb-3">
                      Template Details:
                    </p>
                    <div className="space-y-2">
                      {selectedTemplateData.maxMarks && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-blue-700">Max Marks:</span>
                          <span className="font-semibold text-blue-900">
                            {selectedTemplateData.maxMarks}
                          </span>
                        </div>
                      )}
                      {selectedTemplateData.subjectCategories?.length > 0 && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-blue-700">Subjects:</span>
                          <span className="font-semibold text-blue-900">
                            {selectedTemplateData.subjectCategories.reduce(
                              (sum: number, cat) =>
                                sum + (cat.defaultSubjects?.length || 0),
                              0
                            )}{" "}
                            total
                          </span>
                        </div>
                      )}
                      {selectedTemplateData.skillCategories?.length > 0 && (
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-blue-700">Skills:</span>
                          <span className="font-semibold text-blue-900">
                            {selectedTemplateData.skillCategories.reduce(
                              (sum: number, cat) =>
                                sum + (cat.defaultSkills?.length || 0),
                              0
                            )}{" "}
                            total
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Info Box */}
                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                    <div className="flex items-start gap-2">
                      <Info
                        size={16}
                        className="text-yellow-600 flex-shrink-0 mt-0.5"
                      />
                      <p className="text-xs text-yellow-800">
                        This template will be used for all future result entries
                        for{" "}
                        <span className="font-semibold">{classData?.name}</span>
                        .
                      </p>
                    </div>
                  </div>

                  {/* Assign Button */}
                  <button
                    onClick={handleAssign}
                    disabled={isAssigning}
                    className="w-full py-3 rounded-xl text-white font-semibold bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isAssigning ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Assigning...
                      </>
                    ) : (
                      <>
                        <CheckCircle size={20} />
                        Assign Template
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="text-center py-12">
                  <FileText size={48} className="text-gray-300 mx-auto mb-3" />
                  <p className="text-sm text-[var(--text-gray)]">
                    Select a template to see preview
                  </p>
                </div>
              )}
            </div>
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

export default AssignTemplate;
