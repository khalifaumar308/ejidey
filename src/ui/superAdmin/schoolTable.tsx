import { Edit2, Trash2, Eye } from "lucide-react";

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
  createdAt: string;
  updatedAt?: string;
}

interface SchoolTableProps {
  schools: School[];
  onEdit: (school: School) => void;
  onDelete: (school: School) => void;
  onViewDetails: (school: School) => void;
}

const statusColors = {
  active: "bg-green-100 text-green-800",
  inactive: "bg-yellow-100 text-yellow-800",
  suspended: "bg-red-100 text-red-800",
};

const subscriptionColors = {
  free: "bg-gray-100 text-gray-800",
  basic: "bg-blue-100 text-blue-800",
  premium: "bg-purple-100 text-purple-800",
};

export default function SchoolTable({
  schools,
  onEdit,
  onDelete,
  onViewDetails,
}: SchoolTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-100 border-b border-gray-200">
          <tr>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
              School Name
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
              Email
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
              Admin
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
              Status
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
              Subscription
            </th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {schools.map((school) => (
            <tr key={school._id} className="hover:bg-gray-50 transition">
              <td className="px-6 py-4">
                <p className="font-medium text-gray-900">{school.name}</p>
              </td>
              <td className="px-6 py-4 text-gray-600">{school.email}</td>
              <td className="px-6 py-4">
                <div className="text-sm">
                  <p className="font-medium text-gray-900">
                    {school.adminId?.name || "N/A"}
                  </p>
                  <p className="text-gray-500">{school.adminId?.email}</p>
                </div>
              </td>
              <td className="px-6 py-4">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-medium capitalize ${
                    statusColors[school.status]
                  }`}
                >
                  {school.status}
                </span>
              </td>
              <td className="px-6 py-4">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-medium capitalize ${
                    subscriptionColors[school.subscription]
                  }`}
                >
                  {school.subscription}
                </span>
              </td>
              <td className="px-6 py-4">
                <div className="flex gap-2">
                  <button
                    onClick={() => onViewDetails(school)}
                    className="p-2 hover:bg-blue-100 rounded-lg transition text-blue-600"
                    title="View Details"
                  >
                    <Eye size={18} />
                  </button>
                  <button
                    onClick={() => onEdit(school)}
                    className="p-2 hover:bg-yellow-100 rounded-lg transition text-yellow-600"
                    title="Edit"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button
                    onClick={() => onDelete(school)}
                    className="p-2 hover:bg-red-100 rounded-lg transition text-red-600"
                    title="Delete"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
