import { useState } from "react";
import { X } from "lucide-react";
import { useCreateSchoolMutation } from "../../services/mutation";

// interface ErrorResponse {
//   message?: string;
//   errors?: Record<string, string>;
// }

interface CreateSchoolModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateSchoolModal({
  onClose,
  onSuccess,
}: CreateSchoolModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    adminName: "",
    adminEmail: "",
    adminPassword: "",
    currentTerm: "1st Term",
    currentSession: new Date().getFullYear().toString(),
  });

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [accentColor, setAccentColor] = useState<string>("#3B82F6");
  const createSchoolMutation = useCreateSchoolMutation();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e:React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
        const data = formData;
        const form = new FormData();
        form.append("name", data.name);
        form.append("email", data.email);
        form.append("phone", data.phone || "");
        form.append("address", data.address || "");
        form.append("adminName", data.adminName);
        form.append("adminEmail", data.adminEmail);
        form.append("adminPassword", data.adminPassword);
        form.append("currentTerm", data.currentTerm);
        form.append("currentSession", data.currentSession);
        form.append("accentColor", accentColor);
        if (logoFile) form.append("file", logoFile);
        createSchoolMutation.mutate(form, {
            onSuccess: () => {
                onSuccess();
                onClose();
            },
            // onError: (error: any) => {
            //     const errResponse: ErrorResponse = error.response?.data || {};
            //     if (errResponse.errors) {
            //         setErrors(errResponse.errors);
            //     } else if (errResponse.message) {
            //         alert(errResponse.message);
            //     } else {
            //         alert("An unexpected error occurred.");
            //     }
            // }
        })
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) newErrors.name = "School name is required";
    if (!formData.email.trim()) newErrors.email = "School email is required";
    if (!formData.adminName.trim())
      newErrors.adminName = "Admin name is required";
    if (!formData.adminEmail.trim())
      newErrors.adminEmail = "Admin email is required";
    if (!formData.adminPassword.trim())
      newErrors.adminPassword = "Admin password is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (validateForm()) {
//       mutation.mutate(formData);
//     }
//   };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-96 overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Create New School</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {/* School Section */}
            <div className="col-span-2">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                School Information
              </h3>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                School Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.name ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">{errors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                School Email *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.email ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.email && (
                <p className="text-red-500 text-sm mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Accent Color
              </label>
              <input
                type="color"
                name="accentColor"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="w-16 h-10 p-0 border border-gray-300 rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                School Logo (required)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setLogoFile(e.target.files ? e.target.files[0] : null)}
                className="w-full"
              />
            </div>

            {/* Admin Section */}
            <div className="col-span-2 pt-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                School Admin Information
              </h3>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Admin Name *
              </label>
              <input
                type="text"
                name="adminName"
                value={formData.adminName}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.adminName ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.adminName && (
                <p className="text-red-500 text-sm mt-1">{errors.adminName}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Admin Email *
              </label>
              <input
                type="email"
                name="adminEmail"
                value={formData.adminEmail}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.adminEmail ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.adminEmail && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.adminEmail}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Admin Password *
              </label>
              <input
                type="password"
                name="adminPassword"
                value={formData.adminPassword}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.adminPassword ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.adminPassword && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.adminPassword}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Current Term
              </label>
              <select
                name="currentTerm"
                value={formData.currentTerm}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="1st Term">1st Term</option>
                <option value="2nd Term">2nd Term</option>
                <option value="3rd Term">3rd Term</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Current Session
              </label>
              <input
                type="text"
                name="currentSession"
                value={formData.currentSession}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createSchoolMutation.isPending}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg transition"
            >
              {createSchoolMutation.isPending ? "Creating..." : "Create School"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
