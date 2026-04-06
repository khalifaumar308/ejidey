/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { useFetchSecondaryTemplates, useFetchTemplates } from "../../services/queries";
import {
  Plus,
  FileText,
  Edit,
  Trash2,
  BookOpen,
  Calendar,
  Filter,
  Search,
  Loader2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDeleteSecondaryTemplateMutation, useDeleteTemplateMutation } from "../../services/mutation";
import type { ITemplateItem } from "../../types/TypeChecks";

const TemplatePage = () => {
  const { data: templateQuery, isLoading } = useFetchTemplates();
  const { mutate: deleteTemplate } = useDeleteTemplateMutation();
  const { data:secondaryTemplates, isLoading:secondaryTemplatesLaoding } = useFetchSecondaryTemplates()
  const { mutate: deleteSecondaryTemplate, isPending: isDeletingSecondaryTemplate } = useDeleteSecondaryTemplateMutation();
  const templateData = templateQuery?.data || [];
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  const filteredTemplates = templateData.filter((template) => {
    const matchesSearch = template.templateName
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesType = typeFilter
      ? template.templateType === typeFilter
      : true;
    return matchesSearch && matchesType;
  });
  // console.log("template", templateData);
  const getTemplateIcon = (type: string) => {
    switch (type) {
      case "Nursery":
        return {
          icon: BookOpen,
          color: "from-pink-500 to-pink-600",
          bg: "bg-pink-50",
        };
      case "Midterm":
        return {
          icon: FileText,
          color: "from-blue-500 to-blue-600",
          bg: "bg-blue-50",
        };
      case "Primary":
        return {
          icon: FileText,
          color: "from-orange-500 to-orange-600",
          bg: "bg-orange-50",
        };
      default:
        return {
          icon: FileText,
          color: "from-gray-500 to-gray-600",
          bg: "bg-gray-50",
        };
    }
  };

  const getTemplateBadgeColor = (type: string) => {
    switch (type) {
      case "Nursery":
        return "bg-pink-100 text-pink-700 border-pink-200";
      case "Midterm":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "Primary":
        return "bg-orange-100 text-orange-700 border-orange-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const countTotalItems = (template: ITemplateItem) => {
    if (template.templateType === "Nursery") {
      return (
        template.skillCategories?.reduce(
          (sum: number, cat) =>
            sum + cat.defaultSkills.length + cat.customSkills.length,
          0
        ) || 0
      );
    }
    if (template.templateType === "Primary") {
      return template.structure.subjects.length;
    } else {
      return (
        template.subjectCategories?.reduce(
          (sum: number, cat) =>
            sum + cat.defaultSubjects.length + cat.customSubjects.length,
          0
        ) || 0
      );
    }
  };

  if (isLoading) {
    return (
      <section className="w-full p-4 md:p-6 bg-[var(--bg-light)] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2
            size={48}
            className="text-[var(--primary)] animate-spin mx-auto mb-4"
          />
          <p className="text-[var(--text-gray)]">Loading templates...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full p-4 md:p-6 bg-[var(--bg-light)] h-[90vh] overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-dark)]">
            Report Templates
          </h1>
          <p className="text-sm text-[var(--text-gray)] mt-1">
            Create and manage result report card templates
          </p>
        </div>

        <button
          onClick={() => navigate("/CreateTemplate")}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-xl font-medium hover:shadow-lg transition-all hover:scale-105 active:scale-95"
        >
          <Plus size={18} />
          Create Template
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--text-gray)]">Total Templates</p>
              <p className="text-2xl font-bold text-[var(--text-dark)] mt-1">
                {templateData.length}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center">
              <FileText size={24} className="text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--text-gray)]">Nursery</p>
              <p className="text-2xl font-bold text-[var(--text-dark)] mt-1">
                {
                  templateData.filter((t) => t.templateType === "Nursery")
                    .length
                }
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-pink-100 flex items-center justify-center">
              <BookOpen size={24} className="text-pink-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--text-gray)]">Midterm</p>
              <p className="text-2xl font-bold text-[var(--text-dark)] mt-1">
                {
                  templateData.filter((t) => t.templateType === "Midterm")
                    .length
                }
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
              <FileText size={24} className="text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[var(--text-gray)]">Primary</p>
              <p className="text-2xl font-bold text-[var(--text-dark)] mt-1">
                {
                  templateData.filter((t) => t.templateType === "Primary")
                    .length
                }
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
              <FileText size={24} className="text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="flex items-center gap-2 border border-gray-200 px-4 py-2.5 rounded-xl bg-white flex-1 transition-all hover:border-[var(--primary-soft)] focus-within:border-[var(--primary)] focus-within:shadow-sm">
          <Search size={18} className="text-[var(--text-gray)]" />
          <input
            type="text"
            placeholder="Search templates by name..."
            className="w-full outline-none text-sm text-[var(--text-dark)] placeholder:text-[var(--text-gray)]"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 border border-gray-200 px-4 py-2.5 rounded-xl bg-white transition-all hover:border-[var(--primary-soft)] focus-within:border-[var(--primary)]">
          <Filter size={18} className="text-[var(--text-gray)]" />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="outline-none text-sm text-[var(--text-dark)] bg-transparent cursor-pointer"
          >
            <option value="">All Types</option>
            <option value="Nursery">Nursery</option>
            <option value="Midterm">Midterm</option>
            <option value="Primary">Primary</option>
          </select>
        </div>
      </div>

      {/* Templates Grid */}
      {filteredTemplates && filteredTemplates.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 ">
          {filteredTemplates.map((template) => {
            const { icon: Icon, color } = getTemplateIcon(
              template.templateType
            );
            const totalItems = countTotalItems(template);

            return (
              <div
                key={template._id}
                className="bg-white border   border-gray-100 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all group"
              >
                {/* Gradient Header */}
                <div className={`h-2 bg-gradient-to-r ${color}`}></div>

                <div className="p-5  h-full flex flex-col">
                  {/* Template Info */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center flex-shrink-0 shadow-md`}
                      >
                        <Icon size={24} className="text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-[var(--text-dark)] mb-1">
                          {template.templateName}
                        </h3>
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-medium border ${getTemplateBadgeColor(
                            template.templateType
                          )}`}
                        >
                          {template.templateType}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Term & Session */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 p-2 bg-[var(--bg-light)] rounded-lg">
                      <Calendar size={14} className="text-[var(--text-gray)]" />
                      <div>
                        <p className="text-xs text-[var(--text-gray)]">Term</p>
                        <p className="text-sm font-semibold text-[var(--text-dark)]">
                          {template.termInfo.term}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 p-2 bg-[var(--bg-light)] rounded-lg">
                      <Calendar size={14} className="text-[var(--text-gray)]" />
                      <div>
                        <p className="text-xs text-[var(--text-gray)]">
                          Session
                        </p>
                        <p className="text-sm font-semibold text-[var(--text-dark)]">
                          {template.termInfo.session}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="p-3 bg-gradient-to-r from-[var(--primary)]/10 to-[var(--primary-warm)]/10 rounded-lg mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[var(--text-gray)]">
                        {template.templateType === "Nursery"
                          ? "Total Skills"
                          : "Total Subjects"}
                      </span>
                      <span className="text-lg font-bold text-[var(--primary)]">
                        {totalItems}
                      </span>
                    </div>
                    {template.templateType === "Midterm" && (
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-sm text-[var(--text-gray)]">
                          Max Marks
                        </span>
                        <span className="text-lg font-bold text-[var(--primary)]">
                          {template.maxMarks}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Categories Preview */}
                  <div className="mb-4">
                    <p className="text-xs font-semibold text-[var(--text-gray)] mb-2">
                      Categories:
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {(template.templateType === "Nursery"
                        ? template.skillCategories
                        : template.subjectCategories
                      )
                        .slice(0, 3)
                        .map((cat) => (
                          <span
                            key={cat._id}
                            className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded-md"
                          >
                            {cat.name.split(" ")[0]}
                          </span>
                        ))}
                      {(template.templateType === "Nursery"
                        ? template.skillCategories
                        : template.subjectCategories
                      ).length > 3 && (
                        <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded-md">
                          +
                          {(template.templateType === "Nursery"
                            ? template.skillCategories
                            : template.subjectCategories
                          ).length - 3}{" "}
                          more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Created Date */}
                  <p className="text-xs text-[var(--text-gray)] mb-4">
                    Created: {new Date(template.createdAt).toLocaleDateString()}
                  </p>

                  {/* Action Buttons */}
                  <div className="flex gap-2 pt-3 border-t border-gray-100 mt-auto  ">
                    <button
                      onClick={() =>
                        navigate(
                          template.templateType === "Nursery"
                            ? `edit/${template._id}`
                            : template.templateType === "Midterm"
                            ? `Midedit/${template._id}`
                            : template.templateType === "Primary"
                            ? `primaryEdit/${template._id}`
                            : `customEdit/${template._id}`
                        )
                      }
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors font-medium text-sm"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        deleteTemplate(template._id);
                      }}
                      className="flex items-center justify-center gap-2 px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium text-sm"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
          <FileText size={48} className="text-gray-300 mx-auto mb-4" />
          <p className="font-medium text-[var(--text-gray)] mb-2">
            {search || typeFilter ? "No templates found" : "No templates yet"}
          </p>
          <p className="text-sm text-[var(--text-gray)] mb-4">
            {search || typeFilter
              ? "Try adjusting your search or filters"
              : "Create your first template to get started"}
          </p>
          {!search && !typeFilter && (
            <button
              onClick={() => navigate("/CreateTemplate")}
              className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-lg font-medium hover:shadow-md transition-all"
            >
              <Plus size={18} />
              Create First Template
            </button>
          )}
        </div>
      )}
      {/* secondary templates */}
      <div className="mt-10">
        <h2 className="text-xl font-bold text-[var(--text-dark)] mb-4">
          Secondary Templates
        </h2> 
        {secondaryTemplatesLaoding ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
            <Loader2 size={48} className="text-[var(--primary)] animate-spin mx-auto mb-4" />
            <p className="text-[var(--text-gray)]">Loading secondary templates...</p>
          </div>
        ) : secondaryTemplates && secondaryTemplates.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 ">
            {secondaryTemplates.map((template) => (
              <div  key={template._id} className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all group">
                <div className={`h-2 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)]`}></div>
                <div className="p-5 h-full flex flex-col">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--primary-warm)] flex items-center justify-center flex-shrink-0 shadow-md`}>
                        <BookOpen size={24} className="text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-[var(--text-dark)] mb-1">
                          {template.name}
                        </h3>
                        <span className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-medium border bg-blue-100 text-blue-700 border-blue-200`}>
                          Secondary
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 p-2 bg-[var(--bg-light)] rounded-lg">
                      <Calendar size={14} className="text-[var(--text-gray)]" />
                      <div>
                        <p className="text-xs text-[var(--text-gray)]">Term</p>
                        <p className="text-sm font-semibold text-[var(--text-dark)]">
                          {template.term}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 p-2 bg-[var(--bg-light)] rounded-lg">
                      <Calendar size={14} className="text-[var(--text-gray)]" />
                      <div>
                        <p className="text-xs text-[var(--text-gray)]">
                          Session
                        </p>
                        <p className="text-sm font-semibold text-[var(--text-dark)]">
                          {template.session}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="p-3 bg-gradient-to-r from-[var(--primary)]/10 to-[var(--primary-warm)]/10 rounded-lg mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[var(--text-gray)]">
                        Total Columns
                      </span>
                      <span className="text-lg font-bold text-[var(--primary)]">
                        {template.columns.length}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      {/* <span className="text-sm text-[var(--text-gray)]">
                        Max Marks
                      </span>
                      <span className="text-lg font-bold text-[var(--primary)]">
                        {template.maxMarks}
                      </span> */}
                    </div>
                  </div>
                  <p className="text-xs text-[var(--text-gray)] mb-4">
                    Created: {new Date((template as any).createdAt).toLocaleDateString()}
                  </p>
                  <div className="flex gap-2 pt-3 border-t border-gray-100 mt-auto  ">
                    <button
                      onClick={() =>
                        navigate(`secondary-template-edit/${template._id}`)
                      }
                      className="cursor-pointer flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors font-medium text-sm"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      disabled={isDeletingSecondaryTemplate}
                      onClick={() => {
                        deleteSecondaryTemplate(template._id);
                      }}
                      className="cursor-pointer flex items-center justify-center gap-2 px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium text-sm"
                    >
                      {isDeletingSecondaryTemplate ? (
                        <div className="animate-spin">
                          <Loader2 className="w-4 h-4" />
                        </div>
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                </div>
                </div>
                
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
            <FileText size={48} className="text-gray-300 mx-auto mb-4" />
            <p className="font-medium text-[var(--text-gray)] mb-2"> No secondary templates yet</p>
            <p className="text-sm text-[var(--text-gray)] mb-4">Create secondary templates to manage your secondary school report cards</p>
            <button onClick={() => navigate("/CreateSecondaryTemplate")} className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-lg font-medium hover:shadow-md transition-all">
              <Plus size={18} />
              Create Secondary Template
            </button>
          </div>
        )
        }
      </div>
                    
      <style>{`
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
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

export default TemplatePage;
