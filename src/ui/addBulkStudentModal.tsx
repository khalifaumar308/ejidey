import {
  X,
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  Download,
} from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { useBulkAddStudentMutation } from "../services/mutation";

interface Props {
  onClose: () => void;
}

const BulkUploadStudentsModal = ({ onClose }: Props) => {
  const { mutate: uploadCSV, isPending } = useBulkAddStudentMutation();

  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDownloadTemplate = () => {
    const csvContent =
      "name,gender,dateOfBirth,className,admissionYear,studentId,parentName,parentEmail,parentPhone\nJohn Doe,Male,2010-05-15,Primary 4 - Blue,2024,STU2024001,Jane Doe,jane@example.com,08012345678";

    const blob = new Blob([csvContent], { type: "text/xlsx" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "student_upload_template.xlsx";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleUpload = () => {
    if (!file) return alert("Please select a CSV file");
    uploadCSV(file, {
      onSuccess: () => onClose(),
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile && droppedFile.name.endsWith(".csv")) {
      setFile(droppedFile);
    } else {
      toast.error("Please upload a valid CSV file");
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / 1048576).toFixed(1) + " MB";
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl relative animate-scaleIn overflow-hidden">
        {/* Header with Gradient */}
        <div className="bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] px-6 py-5 relative">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
              <FileSpreadsheet className="text-white" size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">
                Bulk Upload Students
              </h2>
              <p className="text-white/90 text-sm mt-1">
                Import multiple students via CSV file
              </p>
            </div>
          </div>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-lg transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Content */}
        <div className="p-6 max-h-[calc(100vh-200px)] overflow-y-auto">
          <div className="space-y-5">
            {/* Upload Area */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`
                border-2 border-dashed rounded-xl p-8 text-center cursor-pointer 
                transition-all duration-200 relative overflow-hidden
                ${
                  isDragging
                    ? "border-[var(--primary)] bg-[var(--primary)]/5"
                    : file
                    ? "border-green-400 bg-green-50"
                    : "border-gray-300 hover:border-[var(--primary)] hover:bg-[var(--primary)]/5"
                }
              `}
            >
              <input
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="hidden"
                id="csv"
              />
              <label
                htmlFor="csv"
                className="cursor-pointer flex flex-col items-center"
              >
                {file ? (
                  <>
                    <div className="bg-green-100 p-4 rounded-full mb-4">
                      <CheckCircle2 size={48} className="text-green-600" />
                    </div>
                    <p className="text-lg font-semibold text-[var(--text-dark)] mb-2">
                      {file.name}
                    </p>
                    <p className="text-sm text-[var(--text-gray)] mb-4">
                      {formatFileSize(file.size)}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setFile(null);
                      }}
                      className="text-sm text-[var(--primary)] hover:text-[var(--primary-warm)] font-medium underline"
                    >
                      Choose different file
                    </button>
                  </>
                ) : (
                  <>
                    <div className="bg-[var(--primary)]/10 p-4 rounded-full mb-4">
                      <UploadCloud
                        size={48}
                        className="text-[var(--primary)]"
                      />
                    </div>
                    <p className="text-lg font-semibold text-[var(--text-dark)] mb-2">
                      {isDragging
                        ? "Drop your CSV file here"
                        : "Upload CSV File"}
                    </p>
                    <p className="text-sm text-[var(--text-gray)] mb-4">
                      Drag and drop or click to browse
                    </p>
                    <span className="inline-block px-4 py-2 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-lg text-sm font-medium hover:shadow-md transition-all">
                      Select File
                    </span>
                  </>
                )}
              </label>
            </div>

            {/* Instructions */}
            <div className="bg-[var(--primary)]/10 border border-[var(--primary)]/30 rounded-xl p-5">
              <div className="flex items-start gap-3">
                <div className="bg-[var(--primary)] p-1.5 rounded-lg mt-0.5 flex-shrink-0">
                  <AlertCircle size={18} className="text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-[var(--text-dark)] mb-2">
                    CSV Format Requirements
                  </h3>
                  <p className="text-sm text-[var(--text-gray)] mb-3">
                    Your CSV file must include the following columns in this
                    exact order:
                  </p>
                  <div className="bg-white rounded-lg p-3 border border-[var(--primary)]/30 mb-3">
                    <code className="text-xs text-[var(--text-dark)] break-all block">
                      <span className="font-semibold">name</span>,{" "}
                      <span className="font-semibold">gender</span>,{" "}
                      <span className="font-semibold">dateOfBirth</span>,{" "}
                      <span className="font-semibold">className</span>,{" "}
                      <span className="font-semibold">admissionYear</span>,{" "}
                      <span className="font-semibold">studentId</span>,{" "}
                      <span className="font-semibold">parentName</span>,{" "}
                      <span className="font-semibold">parentEmail</span>,{" "}
                      <span className="font-semibold">parentPhone</span>
                    </code>
                  </div>
                  <button
                    onClick={handleDownloadTemplate}
                    className="flex items-center gap-2 text-sm text-[var(--primary)] hover:text-[var(--primary-dark)] font-medium hover:underline"
                  >
                    <Download size={16} />
                    Download sample CSV template
                  </button>
                </div>
              </div>
            </div>

            {/* Important Notes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="font-semibold text-yellow-800 mb-1 text-sm">
                  ⚠️ Parent defualt Password
                </p>
                <p className="text-xs text-yellow-700">
                  All parents will have "password123" as their initial login
                  password
                </p>
              </div>

              <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                <p className="font-semibold text-purple-800 mb-1 text-sm">
                  📋 Class Name
                </p>
                <p className="text-xs text-purple-700">
                  Must match existing class names in your system
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse md:flex-row justify-end gap-3 pt-2 border-t border-gray-200">
              <button
                onClick={onClose}
                className="px-5 py-3 rounded-xl border-2 border-gray-200 bg-white hover:bg-[var(--bg-light)] text-[var(--text-dark)] font-semibold transition-all text-sm"
              >
                Cancel
              </button>

              <button
                disabled={isPending || !file}
                onClick={handleUpload}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] hover:shadow-lg text-white font-semibold transition-all text-sm hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
              >
                {isPending ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <UploadCloud size={18} />
                    Upload CSV
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }

        .animate-scaleIn {
          animation: scaleIn 0.3s ease-out;
        }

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
    </div>
  );
};

export default BulkUploadStudentsModal;
