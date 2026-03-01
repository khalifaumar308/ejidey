import {
  X,
  User as UserIcon,
  Calendar,
  Hash,
  //   Image,
  UserCircle,
} from "lucide-react";
import { useCreateStudentMutation } from "../services/mutation";
import type { IClassItem, User } from "../types/TypeChecks";
import { Formik, Form, Field } from "formik";
import SearchableSelect from "./searchableSelect";
import { useFetchClasses, useFetchUsers } from "../services/queries";

interface AddStudentModalProps {
  onClose: () => void;
}

const AddStudentModal = ({ onClose }: AddStudentModalProps) => {
  const { data: classesDataquery, isLoading: classesLoading } =
    useFetchClasses();
  const { data: usersDataquery, isLoading: usersLoading } =
    useFetchUsers("Parent");
  const { mutate: createStudent } = useCreateStudentMutation();

  if (usersLoading || classesLoading) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl relative animate-scaleIn overflow-hidden p-6 flex items-center justify-center">
          <p className="text-lg font-semibold text-[var(--text-dark)]">
            Loading...
          </p>
        </div>
      </div>
    );
  }
  const classesData = classesDataquery?.data || [];
  const usersData = usersDataquery?.data || [];

  // console.log("Classes Data:", classesData);
  // console.log("Users Data:", usersData);

  const initialValues = {
    name: "",
    gender: "",
    dateOfBirth: "",
    studentId: "",
    admissionYear: "",
    classId: "",
    parentId: "",
    // profilePhoto: null,
  };
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl relative animate-scaleIn overflow-hidden">
        {/* Header with Gradient */}
        <div className="bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] px-6 py-5 relative">
          <h2 className="text-2xl font-bold text-white">Add New Student</h2>
          <p className="text-white/90 text-sm mt-1">
            Register a new student to your school
          </p>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-lg transition-all"
          >
            <X size={20} />
          </button>
        </div>

        <Formik
          initialValues={initialValues}
          onSubmit={(values) => {
            // console.log(values);
            createStudent(values);
            onClose();
          }}
        >
          {({ values, setFieldValue }) => (
            <Form className="p-6 max-h-[calc(100vh-200px)] overflow-y-auto">
              <div className="space-y-5">
                {/* Student Name */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                    <UserIcon size={16} className="text-[var(--text-gray)]" />
                    Full Name
                  </label>
                  <Field
                    type="text"
                    name="name"
                    placeholder="e.g., John Doe"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none transition-all text-[var(--text-dark)] hover:border-[var(--primary-soft)]"
                  />
                </div>

                {/* Gender and Date of Birth in Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Gender */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                      <UserCircle
                        size={16}
                        className="text-[var(--text-gray)]"
                      />
                      Gender
                    </label>
                    <Field
                      as="select"
                      name="gender"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none transition-all text-[var(--text-dark)] cursor-pointer hover:border-[var(--primary-soft)]"
                    >
                      <option value="" className="text-[var(--text-gray)]">
                        Select Gender
                      </option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </Field>
                  </div>

                  {/* Date of Birth */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                      <Calendar size={16} className="text-[var(--text-gray)]" />
                      Date of Birth
                    </label>
                    <Field
                      type="date"
                      name="dateOfBirth"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none transition-all text-[var(--text-dark)] hover:border-[var(--primary-soft)]"
                    />
                  </div>
                </div>

                {/* Student ID and Admission Year in Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Student ID */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                      <Hash size={16} className="text-[var(--text-gray)]" />
                      Student ID
                    </label>
                    <Field
                      type="text"
                      name="studentId"
                      placeholder="e.g., STU2024001"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none transition-all text-[var(--text-dark)] hover:border-[var(--primary-soft)]"
                    />
                  </div>

                  {/* Admission Year */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                      <Calendar size={16} className="text-[var(--text-gray)]" />
                      Admission Year
                    </label>
                    <Field
                      type="text"
                      name="admissionYear"
                      placeholder="e.g., 2024"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none transition-all text-[var(--text-dark)] hover:border-[var(--primary-soft)]"
                    />
                  </div>
                </div>

                {/* Class and Parent in Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Class */}
                  <div className="space-y-2">
                    <SearchableSelect
                      label="Class"
                      placeText="Class"
                      name="classId"
                      value={values.classId}
                      onChange={(val) => setFieldValue("classId", val)}
                      options={
                        classesData?.map((classItem: IClassItem) => ({
                          label: classItem.name,
                          value: classItem._id,
                        })) || []
                      }
                    />
                  </div>

                  {/* Parent (Optional) */}
                  <div className="space-y-2">
                    <SearchableSelect
                      label="Parent (Optional)"
                      placeText="Parent"
                      name="parentId"
                      value={values.parentId}
                      onChange={(val) => setFieldValue("parentId", val)}
                      options={
                        usersData?.map((classItem: User) => ({
                          label: classItem.name,
                          value: classItem._id!,
                        })) || []
                      }
                    />
                  </div>
                </div>

                {/* Profile Photo
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                    <Image size={16} className="text-[var(--text-gray)]" />
                    Profile Photo{" "}
                    <span className="text-[var(--text-gray)] font-normal">
                      (Optional)
                    </span>
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      type="file"
                      onChange={(e) =>
                        setFieldValue("profilePhoto", e.target.files?.[0])
                      }
                      name="profilePhoto"
                      accept="image/*"
                      className="flex-1 border border-gray-200 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none transition-all text-[var(--text-dark)] hover:border-[var(--primary-soft)] file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[var(--primary)]/10 file:text-[var(--primary)] hover:file:bg-[var(--primary)]/20"
                    />
                  </div>
                  <p className="text-xs text-[var(--text-gray)] ml-1">
                    Upload a clear photo (JPG, PNG - Max 2MB)
                  </p>
                </div> */}

                {/* Info Box */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <p className="text-sm text-blue-800">
                    <span className="font-semibold">Note:</span> The student
                    will be assigned to the selected class and parent. Student
                    ID must be unique across the system. Results can be added
                    after registration.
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

                  <button className="px-6 py-3 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] hover:shadow-lg text-white font-semibold transition-all text-sm hover:scale-105 active:scale-95">
                    Add Student
                  </button>
                </div>
              </div>
            </Form>
          )}
        </Formik>
        {/* Form Content */}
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

export default AddStudentModal;
