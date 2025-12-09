import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import {
  Search,
  Plus,
  Users,
  Building2,
  TrendingUp,
} from "lucide-react";
import CreateSchoolModal from "../ui/superAdmin/createSchoolModal";
import EditSchoolModal from "../ui/superAdmin/editSchoolModal";
import DeleteSchoolModal from "../ui/superAdmin/deleteSchoolModal";
import SchoolDetailsModal from "../ui/superAdmin/schoolDetailsModal";
import { useFetchSuperAdminSchools } from "../services/queries";


interface School {
  _id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  status: "active" | "inactive" | "suspended";
  subscription: "free" | "basic" | "premium";
  adminId: {
    _id: string;
    name: string;
    email: string;
  };
  logoUrl?: string;
  accentColor?: string;
  totalStudents?: number;
  createdAt: string;
  updatedAt?: string;
}

interface Analytics {
  totalSchools: number;
  activeSchools: number;
  totalUsers: number;
}

export default function SuperAdminDashboard() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  // Fetch schools
  const {
    data: schoolsData,
    isLoading,
    isError,
    refetch,
  } = useFetchSuperAdminSchools();

  // Filter schools by search term
  const filteredSchools = schoolsData?.data?.filter((school: School) =>
    school.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    school.email.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  // Calculate analytics
  const analytics: Analytics = {
    totalSchools: schoolsData?.data?.length || 0,
    activeSchools:
      schoolsData?.data?.filter((s: School) => s.status === "active").length ||
      0,
    totalUsers: schoolsData?.count || 0,
  };

  const handleEdit = (school: School) => {
    setSelectedSchool(school);
    setShowEditModal(true);
  };

  const handleDelete = (school: School) => {
    setSelectedSchool(school);
    setShowDeleteModal(true);
  };

  const handleViewDetails = (school: School) => {
    setSelectedSchool(school);
    setShowDetailsModal(true);
  };

  useEffect(() => {
    if (isError) {
      toast.error("Failed to load schools");
    }
  }, [isError]);

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Super Admin Portal
          </h1>
          <p className="text-gray-600">
            Manage all schools, users, and system settings
          </p>
        </div>

        {/* Analytics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">
                  Total Schools
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {analytics.totalSchools}
                </p>
              </div>
              <Building2 className="text-blue-500" size={40} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">
                  Active Schools
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {analytics.activeSchools}
                </p>
              </div>
              <TrendingUp className="text-green-500" size={40} />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Total Users</p>
                <p className="text-3xl font-bold text-gray-900">
                  {analytics.totalUsers}
                </p>
              </div>
              <Users className="text-purple-500" size={40} />
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search schools by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition duration-200"
            >
              <Plus size={20} />
              Add School
            </button>
          </div>
        </div>

        {/* Schools Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            <div className="col-span-full flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : filteredSchools.length > 0 ? (
            filteredSchools.map((school: School) => (
              <div
                key={school._id}
                className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col"
              >
                <div
                  className="h-32 w-full flex items-center justify-center"
                  style={{ background: school.accentColor || "#F3F4F6" }}
                >
                  {school.logoUrl ? (
                    <img
                      src={school.logoUrl}
                      alt={`${school.name} logo`}
                      className="h-20 object-contain"
                    />
                  ) : (
                    <Building2 size={36} className="text-white opacity-80" />
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {school.name}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">{school.email}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-xs px-2 py-1 rounded-full text-white" style={{ backgroundColor: school.status === 'active' ? '#10B981' : school.status === 'inactive' ? '#9CA3AF' : '#F59E0B' }}>
                        {school.status}
                      </div>
                      <div className="text-sm text-gray-600">{school.subscription} plan</div>
                    </div>

                    <div className="text-right">
                      <div className="text-sm text-gray-500">Students</div>
                      <div className="text-xl font-bold text-gray-900">{school.totalStudents ?? 0}</div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleViewDetails(school)}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      View
                    </button>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(school)}
                        className="text-sm bg-yellow-100 px-3 py-1 rounded text-yellow-800"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(school)}
                        className="text-sm bg-red-100 px-3 py-1 rounded text-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center h-64">
              <Building2 size={48} className="text-gray-300 mb-4" />
              <p className="text-gray-500 text-lg">No schools found</p>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showCreateModal && (
        <CreateSchoolModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            refetch();
          }}
        />
      )}

      {showEditModal && selectedSchool && (
        <EditSchoolModal
          school={selectedSchool}
          onClose={() => setShowEditModal(false)}
          onSuccess={() => {
            setShowEditModal(false);
            refetch();
          }}
        />
      )}

      {showDeleteModal && selectedSchool && (
        <DeleteSchoolModal
          school={selectedSchool}
          onClose={() => setShowDeleteModal(false)}
          onSuccess={() => {
            setShowDeleteModal(false);
            refetch();
          }}
        />
      )}

      {showDetailsModal && selectedSchool && (
        <SchoolDetailsModal
          schoolId={selectedSchool._id}
          onClose={() => setShowDetailsModal(false)}
        />
      )}
    </div>
  );
}
