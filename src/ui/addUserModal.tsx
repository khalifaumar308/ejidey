import { Formik, Form, Field } from "formik";
import Inputfield from "../ui/inputfield";
import { useRegisterMutation } from "../services/mutation";
import { X, User, Mail, Phone, Lock, Shield } from "lucide-react";

interface AddUserModalProps {
  onClose: () => void;
}

const AddUserModal = ({ onClose }: AddUserModalProps) => {
  const { mutate: register } = useRegisterMutation();
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl relative animate-scaleIn overflow-hidden">
        {/* Header with Gradient */}
        <div className="bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] px-6 py-5 relative">
          <h2 className="text-2xl font-bold text-white">Add New User</h2>
          <p className="text-white/90 text-sm mt-1">
            Create a new account for your school system
          </p>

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
          <Formik
            initialValues={{
              name: "",
              email: "",
              password: "",
              role: "",
              phone: "",
            }}
            onSubmit={(values) => {
              register(values);
              onClose();
            }}
          >
            {({ handleSubmit }) => (
              <Form onSubmit={handleSubmit} className="space-y-5">
                {/* Full Name */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                    <User size={16} className="text-[var(--text-gray)]" />
                    Full Name
                  </label>
                  <Inputfield
                    name="name"
                    type="text"
                    placeholder="e.g., Sarah Johnson"
                  />
                </div>

                {/* Email and Phone in Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Email */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                      <Mail size={16} className="text-[var(--text-gray)]" />
                      Email Address
                    </label>
                    <Inputfield
                      name="email"
                      type="email"
                      placeholder="user@kayschool.com"
                    />
                  </div>

                  {/* Phone */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                      <Phone size={16} className="text-[var(--text-gray)]" />
                      Phone Number
                    </label>
                    <Inputfield
                      name="phone"
                      type="text"
                      placeholder="08012345678"
                    />
                  </div>
                </div>

                {/* Role Dropdown */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                    <Shield size={16} className="text-[var(--text-gray)]" />
                    Role
                  </label>
                  <Field
                    as="select"
                    name="role"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none transition-all text-[var(--text-dark)] cursor-pointer hover:border-[var(--primary-soft)]"
                  >
                    <option value="" className="text-[var(--text-gray)]">
                      Select a role
                    </option>
                    <option value="Admin">Admin </option>
                    <option value="Teacher">Teacher</option>
                    <option value="Parent">Parent</option>
                  </Field>
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                    <Lock size={16} className="text-[var(--text-gray)]" />
                    Password
                  </label>
                  <Inputfield
                    name="password"
                    type="password"
                    placeholder="Enter a secure password"
                  />
                  <p className="text-xs text-[var(--text-gray)] ml-1">
                    Must be at least 8 characters with letters and numbers
                  </p>
                </div>

                {/* Info Box */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <p className="text-sm text-blue-800">
                    <span className="font-semibold">Note:</span> The user will
                    receive a welcome email with login instructions to their
                    provided email address. Make sure the password is Saved.
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-col-reverse md:flex-row justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-3 rounded-xl border-2 border-gray-200 bg-white hover:bg-[var(--bg-light)] text-[var(--text-dark)] font-semibold transition-all text-sm"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] hover:shadow-lg text-white font-semibold transition-all text-sm hover:scale-105 active:scale-95"
                  >
                    Add User
                  </button>
                </div>
              </Form>
            )}
          </Formik>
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

export default AddUserModal;
