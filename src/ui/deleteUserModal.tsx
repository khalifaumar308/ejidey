import { Trash2 } from "lucide-react";
import { useDeleteUserMutation } from "../services/mutation";
import { useNavigate } from "react-router-dom";
import type { User, IUserById } from "../types/TypeChecks";

interface DeleteUserModalProps {
  selectedUser: User | IUserById;
  onClose: () => void;
}

const DeleteUserModal = ({ selectedUser, onClose }: DeleteUserModalProps) => {
  const { mutate: deleteUser } = useDeleteUserMutation();
  const navigate = useNavigate();
  const handleDelete = () => {
    if (!selectedUser) return;
    deleteUser(selectedUser._id!);
    onClose();
    navigate(`/Users`);
  };
  if (!selectedUser)
    return (
      <>
        <h1>No User Selected</h1>
      </>
    );
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 animate-scaleIn">
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
          <Trash2 size={32} className="text-red-600" />
        </div>

        <h2 className="text-lg font-bold text-center mb-2 text-[var(--text-dark)]">
          Delete User
        </h2>

        <p className="text-[var(--text-gray)] text-center mb-6">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-[var(--text-dark)]">
            {selectedUser.name}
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
            onClick={handleDelete}
            className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-all"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteUserModal;
