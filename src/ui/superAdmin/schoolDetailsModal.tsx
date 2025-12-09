import { useQuery } from "@tanstack/react-query";
import { X, Users, UserCheck, BookOpen } from "lucide-react";
import axios from "axios";

interface SchoolDetailsModalProps {
  schoolId: string;
  onClose: () => void;
}

interface SchoolDetails {
  school: {
    _id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    status: string;
    subscription: string;
    adminId: {
      _id: string;
      name: string;
      email: string;
    };
    currentTerm: string;
    currentSession: string;
    createdAt: string;
  };
  stats: {
    totalUsers: number;
    totalAdmins: number;
    totalTeachers: number;
    totalParents: number;
  };
}

export default function SchoolDetailsModal({
  schoolId,
  onClose,
}: SchoolDetailsModalProps) {
  const { data, isLoading } = useQuery({
    queryKey: ["schoolDetails", schoolId],
    queryFn: async () => {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/admin/schools/${schoolId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      return response.data.data as SchoolDetails;
    },
  });

  const school = data?.school;
  const stats = data?.stats;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-96 overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">School Details</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={24} />
          </button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : school ? (
          <div className="p-6">
            {/* School Info */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                School Information
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">School Name</p>
                  <p className="font-medium text-gray-900">{school.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-medium text-gray-900">{school.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Phone</p>
                  <p className="font-medium text-gray-900">
                    {school.phone || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Address</p>
                  <p className="font-medium text-gray-900">
                    {school.address || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-medium capitalize ${
                      school.status === "active"
                        ? "bg-green-100 text-green-800"
                        : school.status === "inactive"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                    }`}
                  >
                    {school.status}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Subscription</p>
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-medium capitalize ${
                      school.subscription === "premium"
                        ? "bg-purple-100 text-purple-800"
                        : school.subscription === "basic"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {school.subscription}
                  </span>
                </div>
              </div>
            </div>

            {/* Admin Info */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Admin Information
              </h3>
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <p className="text-sm text-gray-600">Admin Name</p>
                <p className="font-medium text-gray-900 mb-2">
                  {school.adminId?.name || "N/A"}
                </p>
                <p className="text-sm text-gray-600">Admin Email</p>
                <p className="font-medium text-gray-900">
                  {school.adminId?.email || "N/A"}
                </p>
              </div>
            </div>

            {/* Academic Info */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Academic Information
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Current Term</p>
                  <p className="font-medium text-gray-900">
                    {school.currentTerm}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Current Session</p>
                  <p className="font-medium text-gray-900">
                    {school.currentSession}
                  </p>
                </div>
              </div>
            </div>

            {/* Statistics */}
            {stats && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  School Statistics
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4 flex items-center gap-3 border border-blue-200">
                    <Users className="text-blue-600" size={24} />
                    <div>
                      <p className="text-sm text-gray-600">Total Users</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {stats.totalUsers}
                      </p>
                    </div>
                  </div>

                  <div className="bg-green-50 rounded-lg p-4 flex items-center gap-3 border border-green-200">
                    <UserCheck className="text-green-600" size={24} />
                    <div>
                      <p className="text-sm text-gray-600">Total Admins</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {stats.totalAdmins}
                      </p>
                    </div>
                  </div>

                  <div className="bg-purple-50 rounded-lg p-4 flex items-center gap-3 border border-purple-200">
                    <BookOpen className="text-purple-600" size={24} />
                    <div>
                      <p className="text-sm text-gray-600">Total Teachers</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {stats.totalTeachers}
                      </p>
                    </div>
                  </div>

                  <div className="bg-orange-50 rounded-lg p-4 flex items-center gap-3 border border-orange-200">
                    <Users className="text-orange-600" size={24} />
                    <div>
                      <p className="text-sm text-gray-600">Total Parents</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {stats.totalParents}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-4 pt-6 border-t border-gray-200">
              <button
                onClick={onClose}
                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition font-medium"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-64">
            <p className="text-gray-500">No details available</p>
          </div>
        )}
      </div>
    </div>
  );
}
