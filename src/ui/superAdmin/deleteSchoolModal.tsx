import { AlertTriangle } from "lucide-react";
import toast from "react-hot-toast";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";

interface School {
  _id: string;
  name: string;
  email: string;
}

interface DeleteSchoolModalProps {
  school: School;
  onClose: () => void;
  onSuccess: () => void;
}

export default function DeleteSchoolModal({
  school,
  onClose,
  onSuccess,
}: DeleteSchoolModalProps) {
  const mutation = useMutation({
    mutationFn: async () => {
      const response = await axios.delete(
        `${import.meta.env.VITE_API_URL}/api/admin/schools/${school._id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("School deleted successfully");
      onSuccess();
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(
        err.response?.data?.message || "Failed to delete school"
      );
    },
  });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg max-w-md w-full">
        <div className="p-6">
          <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full mb-4">
            <AlertTriangle className="text-red-600" size={24} />
          </div>

          <h2 className="text-2xl font-bold text-center text-gray-900 mb-2">
            Delete School
          </h2>

          <p className="text-gray-600 text-center mb-4">
            Are you sure you want to delete <strong>{school.name}</strong>? This
            action cannot be undone. All associated data will be permanently
            removed.
          </p>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-6">
            <p className="text-sm text-yellow-800">
              <strong>Warning:</strong> This will delete the school and its admin
              account. Consider deactivating instead if you want to preserve
              data.
            </p>
          </div>

          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition font-medium"
            >
              Cancel
            </button>
            <button
              onClick={() => mutation.mutate()}
              disabled={mutation.isPending}
              className="px-6 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-lg transition font-medium"
            >
              {mutation.isPending ? "Deleting..." : "Delete School"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
