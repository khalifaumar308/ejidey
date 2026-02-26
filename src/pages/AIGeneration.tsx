import { useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  Sparkles,
  Clock,
  CheckCircle,
  AlertCircle,
  Copy,
  Download,
  Search,
  Filter,
} from "lucide-react";
import CreateAIGenerationModal from "../ui/createAIGenerationModal";
import type { AIGeneration } from "../types/TypeChecks";
import { useFetchAIGenerations } from "../services/queries";
import { useDeleteAIGenerationMutation } from "../services/mutation";
import { hasPermission } from "../lib/permissions";
import useSchoolAccent from "../lib/useSchoolAccent";
import applyAccent, { getAccentVariants } from "../lib/applyAccent";
import toast from "react-hot-toast";
import Markdown from "react-markdown";


const AIGenerationPage = () => {
  const Rawuser = localStorage.getItem("auth")
    ? JSON.parse(localStorage.getItem("auth") || "")
    : null;
  const user = Rawuser ? Rawuser.user : "";

  const { data: generationsData, isLoading, isError } = useFetchAIGenerations();
  const { mutate: deleteGeneration } = useDeleteAIGenerationMutation();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedGeneration, setSelectedGeneration] = useState<AIGeneration | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { accentColor } = useSchoolAccent();
  const { primary } = getAccentVariants(accentColor);

  useEffect(() => {
    applyAccent(accentColor);
  }, [accentColor]);

  if (isLoading) {
    return (
      <section className="w-full p-4 md:p-6 bg-[var(--bg-light)] h-[90vh] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--primary)] mx-auto mb-4"></div>
          <p className="text-[var(--text-gray)]">Loading AI generations...</p>
        </div>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="w-full p-4 md:p-6 bg-[var(--bg-light)] h-[90vh] flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600">Error loading AI generations.</p>
        </div>
      </section>
    );
  }

  const generations = generationsData || [];

  const filteredGenerations = generations.filter((gen) => {
    const matchesSearch =
      gen.subject.toLowerCase().includes(search.toLowerCase()) ||
      gen.topic.toLowerCase().includes(search.toLowerCase()) ||
      gen.className.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter ? gen.status === statusFilter : true;
    return matchesSearch && matchesStatus;
  });

  const handleDelete = (id: string) => {
    deleteGeneration(id, {
      onSuccess: () => {
        setShowDeleteModal(false);
        setSelectedGeneration(null);
      },
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  const downloadAsText = (text: string, filename: string) => {
    const element = document.createElement("a");
    element.setAttribute(
      "href",
      "data:text/plain;charset=utf-8," + encodeURIComponent(text)
    );
    element.setAttribute("download", filename);
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast.success("Downloaded successfully!");
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "pending":
        return <Clock className="w-5 h-5 text-yellow-500 animate-spin" />;
      case "failed":
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700 border-green-200";
      case "pending":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "failed":
        return "bg-red-100 text-red-700 border-red-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <section className="w-full p-4 md:p-6 bg-[var(--bg-light)] h-[90vh] overflow-y-auto">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-8 h-8" style={{ color: primary }} />
            <h1 className="text-2xl md:text-3xl font-bold text-[var(--text-dark)]">
              AI Generation
            </h1>
          </div>
          <p className="text-sm text-[var(--text-gray)] mt-1">
            Generate and manage lesson plans, notes, and educational content
          </p>
        </div>

        {hasPermission({ id: user.id, role: user.role }, "add:aigenerations") && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-xl font-medium hover:shadow-lg transition-all hover:scale-105 active:scale-95 whitespace-nowrap"
          >
            <Plus size={20} />
            Generate New
          </button>
        )}
      </div>

      {/* SEARCH AND FILTER */}
      <div className="mb-6 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 w-5 h-5 text-[var(--text-gray)]" />
          <input
            type="text"
            placeholder="Search by subject, topic, or class..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-[var(--border-light)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent bg-white"
          />
        </div>
        <div className="flex gap-2">
          <Filter className="w-5 h-5 text-[var(--text-gray)] my-auto" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 border border-[var(--border-light)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent bg-white"
          >
            <option value="">All Status</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-[var(--border-light)] rounded-xl p-4">
          <p className="text-[var(--text-gray)] text-sm">Total Generations</p>
          <p className="text-2xl font-bold text-[var(--text-dark)]">
            {generations.length}
          </p>
        </div>
        <div className="bg-white border border-[var(--border-light)] rounded-xl p-4">
          <p className="text-[var(--text-gray)] text-sm">Completed</p>
          <p className="text-2xl font-bold text-green-600">
            {generations.filter((g) => g.status === "completed").length}
          </p>
        </div>
        <div className="bg-white border border-[var(--border-light)] rounded-xl p-4">
          <p className="text-[var(--text-gray)] text-sm">Pending</p>
          <p className="text-2xl font-bold text-yellow-600">
            {generations.filter((g) => g.status === "pending").length}
          </p>
        </div>
      </div>

      {/* GENERATIONS LIST */}
      {filteredGenerations.length === 0 ? (
        <div className="bg-white border border-dashed border-[var(--border-light)] rounded-xl p-12 text-center">
          <Sparkles className="w-12 h-12 mx-auto text-[var(--text-gray)] opacity-50 mb-4" />
          <h3 className="text-lg font-semibold text-[var(--text-dark)] mb-2">
            No AI generations yet
          </h3>
          <p className="text-[var(--text-gray)] mb-4">
            Create your first AI-generated content by clicking the button above
          </p>
          {hasPermission({ id: user.id, role: user.role }, "add:aigenerations") && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 bg-[var(--primary)] text-white rounded-lg hover:shadow-lg transition-all hover:scale-105 active:scale-95"
            >
              Generate Now
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredGenerations.map((generation) => (
            <div
              key={generation._id}
              className="bg-white border border-[var(--border-light)] rounded-xl overflow-hidden hover:shadow-md transition-all duration-200 hover:border-[var(--primary)]"
            >
              {/* GENERATION HEADER */}
              <div className="p-4 md:p-6 cursor-pointer" onClick={() => setExpandedId(expandedId === generation._id ? null : generation._id)}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <Sparkles className="w-5 h-5 flex-shrink-0" style={{ color: primary }} />
                      <h3 className="text-lg font-semibold text-[var(--text-dark)] truncate">
                        {generation.topic}
                      </h3>
                      <span
                        className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                          generation.status
                        )}`}
                      >
                        {getStatusIcon(generation.status)}
                        {generation.status.charAt(0).toUpperCase() +
                          generation.status.slice(1)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm text-[var(--text-gray)]">
                      <div className="flex items-center">
                        <span className="font-medium mr-1">Subject:</span>
                        <span className="truncate">{generation.subject}</span>
                      </div>
                      <div className="flex items-center">
                        <span className="font-medium mr-1">Class:</span>
                        <span className="truncate">{generation.className}</span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        <span className="text-xs">
                          {formatDate(generation.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* ACTION BUTTONS */}
                  <div
                    className="flex items-center gap-2 flex-shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {generation.status === "completed" && (
                      <>
                        <button
                          onClick={() =>
                            copyToClipboard(generation.responce)
                          }
                          className="p-2 hover:bg-[var(--bg-light)] rounded-lg transition-all"
                          title="Copy response"
                        >
                          <Copy className="w-5 h-5 text-[var(--text-gray)] hover:text-[var(--primary)]" />
                        </button>
                        <button
                          onClick={() =>
                            downloadAsText(
                              generation.responce,
                              `${generation.topic}.txt`
                            )
                          }
                          className="p-2 hover:bg-[var(--bg-light)] rounded-lg transition-all"
                          title="Download response"
                        >
                          <Download className="w-5 h-5 text-[var(--text-gray)] hover:text-[var(--primary)]" />
                        </button>
                      </>
                    )}

                    {hasPermission(
                      { id: user._id, role: user.role },
                      "delete:aigenerations"
                    ) && (
                      <button
                        onClick={() => {
                          setSelectedGeneration(generation);
                          setShowDeleteModal(true);
                        }}
                        className="p-2 hover:bg-red-100 rounded-lg transition-all"
                        title="Delete generation"
                      >
                        <Trash2 className="w-5 h-5 text-red-500 hover:text-red-700" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* EXPANDABLE RESPONSE CONTENT */}
              {expandedId === generation._id && generation.status === "completed" && (
                <div className="border-t border-[var(--border-light)] p-4 md:p-6 bg-[var(--bg-light)]">
                  <h4 className="font-semibold text-[var(--text-dark)] mb-3">
                    Generated Content
                  </h4>
                  <div className="prose prose-sm max-w-none bg-white p-4 rounded-lg border border-[var(--border-light)] bg-coverage-white">
                    <p className="text-[var(--text-gray)] whitespace-pre-wrap break-words max-h-96 overflow-y-auto">
                      <Markdown>{generation.responce}</Markdown>
                    </p>
                  </div>
                </div>
              )}

              {expandedId === generation._id && generation.status === "failed" && (
                <div className="border-t border-[var(--border-light)] p-4 md:p-6 bg-red-50">
                  <h4 className="font-semibold text-red-700 mb-3">
                    Generation Failed
                  </h4>
                  <p className="text-red-600 text-sm">
                    {generation.responce ||
                      "An error occurred while generating the content. Please try again."}
                  </p>
                </div>
              )}

              {expandedId === generation._id && generation.status === "pending" && (
                <div className="border-t border-[var(--border-light)] p-4 md:p-6 bg-yellow-50">
                  <h4 className="font-semibold text-yellow-700 mb-3">
                    Generating...
                  </h4>
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-yellow-500"></div>
                    <p className="text-yellow-600 text-sm">
                      Your content is being generated. Please wait...
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* CREATE MODAL */}
      {showCreateModal && (
        <CreateAIGenerationModal onClose={() => setShowCreateModal(false)} />
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteModal && selectedGeneration && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm p-6 space-y-4 animate-scaleIn">
            <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full">
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>
            <div className="text-center">
              <h3 className="text-lg font-bold text-[var(--text-dark)] mb-2">
                Delete Generation?
              </h3>
              <p className="text-[var(--text-gray)] text-sm mb-4">
                Are you sure you want to delete this AI generation? This action
                cannot be undone.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedGeneration(null);
                }}
                className="flex-1 px-4 py-2 border border-[var(--border-light)] text-[var(--text-dark)] rounded-lg hover:bg-[var(--bg-light)] transition-all font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(selectedGeneration._id)}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default AIGenerationPage;
