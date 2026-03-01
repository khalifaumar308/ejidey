import { X, Search } from "lucide-react";
import { Formik, Form, Field } from "formik";
import { useAssignSubjectToClassMutation } from "../services/mutation";
interface AddSubjectToClassProps {
  id: string;
  subjects: { _id: string; name: string }[];
  onClose: () => void;
}

const AddSubjectToClass = ({
  id,
  subjects,
  onClose,
}: AddSubjectToClassProps) => {
  const { mutate: assignSubjects } = useAssignSubjectToClassMutation(id);
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white w-[50%] rounded-2xl shadow-2xl overflow-hidden animate-scaleIn">
        {/* Header */}
        <div className="bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] px-6 py-5 relative">
          <h2 className="text-xl font-bold text-white">Add Subjects</h2>

          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-white/80 hover:text-white p-2 rounded-lg hover:bg-white/20 transition-all"
          >
            <X size={20} />
          </button>
        </div>

        <Formik
          initialValues={{ selectedSubjects: [] as string[], search: "" }}
          onSubmit={(values) => {
            // console.log(values.selectedSubjects);
            assignSubjects(values.selectedSubjects);
            onClose();
          }}
        >
          {({ values, setFieldValue }) => {
            const filteredSubjects = subjects.filter((sub) =>
              sub.name.toLowerCase().includes(values.search.toLowerCase())
            );

            const toggleSubject = (id: string) => {
              const alreadySelected = values.selectedSubjects.includes(id);
              if (alreadySelected) {
                setFieldValue(
                  "selectedSubjects",
                  values.selectedSubjects.filter((x) => x !== id)
                );
              } else {
                setFieldValue("selectedSubjects", [
                  ...values.selectedSubjects,
                  id,
                ]);
              }
            };

            const selectedNames = values.selectedSubjects.map(
              (item) => subjects.find((sub) => sub._id === item)?.name
            );

            return (
              <Form className="p-5 space-y-5">
                {/* Search Bar */}
                <div className="flex items-center gap-2 border border-gray-200 px-3 py-2 rounded-xl bg-white">
                  <Search size={18} className="text-gray-500" />
                  <Field
                    name="search"
                    type="text"
                    placeholder="Search subjects..."
                    className="w-full outline-none text-sm"
                  />
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {selectedNames.map((name) => (
                    <span className="px-3 py-1 bg-[var(--primary)]/10 text-[var(--primary)] rounded-xl text-sm font-medium">
                      {name}
                    </span>
                  ))}
                </div>

                {/* Subject List */}
                <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                  {filteredSubjects.map((sub) => (
                    <div
                      key={sub._id}
                      onClick={() => toggleSubject(sub._id)}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl border cursor-pointer transition-all
                        ${
                          values.selectedSubjects.includes(sub._id)
                            ? "border-[var(--primary)] bg-[var(--primary-soft)]/20"
                            : "border-gray-200 hover:border-[var(--primary-soft)]"
                        }
                      `}
                    >
                      <span className="text-sm font-medium">{sub.name}</span>

                      <div
                        className={`w-5 h-5 rounded-md border flex items-center justify-center
                          ${
                            values.selectedSubjects.includes(sub._id)
                              ? "bg-[var(--primary)] border-[var(--primary)]"
                              : "border-gray-300"
                          }
                        `}
                      >
                        {values.selectedSubjects.includes(sub._id) && (
                          <span className="text-white text-xs">&#10003;</span>
                        )}
                      </div>
                    </div>
                  ))}

                  {filteredSubjects.length === 0 && (
                    <p className="text-center text-sm text-gray-500 py-4">
                      No subjects found
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full px-4 py-3 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                >
                  Add {values.selectedSubjects.length} Subjects
                </button>
              </Form>
            );
          }}
        </Formik>
      </div>
    </div>
  );
};

export default AddSubjectToClass;
