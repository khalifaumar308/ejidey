import { useState } from "react";
import {
  ChevronRight,
  FileText,
  BookOpen,
  GraduationCap,
  CheckCircle,
  BellElectric,
  School2Icon,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const CreateTemplate = () => {
  const [templateType, setTemplateType] = useState("");
  const navigate = useNavigate();

  const handleContinue = () => {
    if (!templateType) return;
    navigate(`/templates/create/${templateType.toLowerCase()}`);
  };

  const templates = [
    {
      id: "nursery",
      name: "Nursery Template",
      description: "For early years education with simple assessments",
      icon: BookOpen,
      color: "from-pink-500 to-pink-600",
      bgColor: "bg-pink-50",
      features: [
        "Simple grading",
        "Play-based assessment",
        "Basic skills tracking",
      ],
    },
    {
      id: "midterm",
      name: "Midterm Template",
      description: "Mid-semester progress reports and assessments",
      icon: FileText,
      color: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50",
      features: ["Progress tracking", "Subject grades", "Teacher comments"],
    },
    {
      id: "primary",
      name: "Primary Template",
      description: "Comprehensive report cards for any Class Primary Level",
      icon: BellElectric,
      color: "from-emerald-500 to-emerald-600",
      bgColor: "bg-emerald-50",
      features: [
        "Subject-based grading",
        "Behaviour & psychomotor ratings",
        "Attendance summary",
      ],
    },
{
      id: "secondary",
      name: "Secondary Template",
      description: "Comprehensive report cards for any Class Secondary Level",
      icon: School2Icon,
      color: "from-emerald-500 to-emerald-600",
      bgColor: "bg-emerald-50",
      features: [
        "Subject-based grading",
        "Behaviour & psychomotor ratings",
        "Attendance summary",
      ],
    },
    {
      id: "custom",
      name: "Custom Template",
      description: "Comprehensive report cards for any Class",
      icon: GraduationCap,
      color: "from-[var(--primary)] to-[var(--primary-warm)]",
      bgColor: "bg-orange-50",
      features: ["Detailed grades", "Skills assessment", "Attendance tracking"],
    },
  ];

  return (
    <section className="p-4 md:p-6 bg-[var(--bg-light)]  h-[90vh] overflow-y-auto">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center mx-auto mb-4 shadow-lg">
            <FileText size={32} className="text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-[var(--text-dark)] mb-3">
            Create Result Template
          </h1>
          <p className="text-[var(--text-gray)] text-base max-w-2xl mx-auto">
            Choose the template type that best fits your needs. Each template is
            designed for different educational levels and assessment styles.
          </p>
        </div>

        {/* Template Cards */}
        <div className={`grid grid-cols-1 md:grid-cols-3 gap-6 mb-8`}>
          {templates.map((template, index) => {
            const Icon = template.icon;
            const isSelected = templateType === template.id;

            return (
              <button
                key={template.id}
                onClick={() => setTemplateType(template.id)}
                className={`text-left p-6 rounded-2xl border-2 ${
                  index === 3 ? "col-span-3" : ""
                } transition-all hover:shadow-lg ${
                  isSelected
                    ? "border-[var(--primary)] shadow-md bg-white"
                    : "border-gray-200 bg-white hover:border-[var(--primary)]/50"
                }`}
              >
                {/* Icon and Selection Badge */}
                <div className="flex items-start justify-between mb-4">
                  <div
                    className={`w-14 h-14 rounded-xl bg-gradient-to-br ${template.color} flex items-center justify-center shadow-md`}
                  >
                    <Icon size={28} className="text-white" />
                  </div>
                  {isSelected && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center">
                      <CheckCircle size={20} className="text-white" />
                    </div>
                  )}
                </div>

                {/* Title and Description */}
                <h3 className="text-xl font-bold text-[var(--text-dark)] mb-2">
                  {template.name}
                </h3>
                <p className="text-sm text-[var(--text-gray)] mb-4">
                  {template.description}
                </p>

                {/* Features */}
                <div className="space-y-2">
                  {template.features.map((feature, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 text-sm"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]"></div>
                      <span className="text-[var(--text-gray)]">{feature}</span>
                    </div>
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Template Info */}
        {templateType && (
          <div className="bg-gradient-to-r from-[var(--primary)]/10 to-[var(--primary-warm)]/10 border border-[var(--primary)]/20 rounded-xl p-5 mb-6 animate-fadeIn">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center flex-shrink-0">
                <CheckCircle size={20} className="text-white" />
              </div>
              <div>
                <h4 className="font-bold text-[var(--text-dark)] mb-1">
                  Template Selected
                </h4>
                <p className="text-sm text-[var(--text-gray)]">
                  You've selected the{" "}
                  <span className="font-semibold text-[var(--text-dark)]">
                    {templates.find((t) => t.id === templateType)?.name}
                  </span>
                  . Click continue to proceed with the template creation.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col-reverse md:flex-row gap-4 justify-center">
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-3 border-2 border-gray-200 rounded-xl text-[var(--text-dark)] font-semibold hover:bg-[var(--bg-light)] transition-all"
          >
            Cancel
          </button>
          <button
            disabled={!templateType}
            onClick={handleContinue}
            className={`px-8 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${
              templateType
                ? "bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white hover:shadow-lg hover:scale-105 active:scale-95"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            Continue to Template Builder
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Help Text */}
        <div className="mt-8 text-center">
          <p className="text-sm text-[var(--text-gray)]">
            Need help choosing? Contact your administrator or view our{" "}
            <a
              href="#"
              className="text-[var(--primary)] font-medium hover:underline"
            >
              template guide
            </a>
          </p>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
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

export default CreateTemplate;
