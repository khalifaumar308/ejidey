import { Trash2 } from "lucide-react";
import { useDeleteSubjectMutation } from "../services/mutation";
import type { SubjectResponse } from "../types/TypeChecks";

interface DeleteSubjectModalProps {
  selectedSubject: SubjectResponse;
  onClose: () => void;
}

const DeleteSubjectModal = ({
  selectedSubject,
  onClose,
}: DeleteSubjectModalProps) => {
  const { mutate: deleteSubject } = useDeleteSubjectMutation();
  // console.log(selectedSubject);
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 animate-scaleIn">
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
          <Trash2 size={32} className="text-red-600" />
        </div>

        <h2 className="text-xl font-bold text-center mb-2 text-[var(--text-dark)]">
          Delete Subject
        </h2>

        <p className="text-[var(--text-gray)] text-center mb-6">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-[var(--text-dark)]">
            {selectedSubject.name}
          </span>
          ? This action cannot be undone.
        </p>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-gray-100 rounded-xl font-semibold hover:bg-gray-200 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              deleteSubject(selectedSubject._id!);
              onClose();
            }}
            className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-all"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteSubjectModal;
