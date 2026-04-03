import { X, School, Tag, Layers, FileCode, FileText } from "lucide-react";
import { Formik, Form, Field } from "formik";
import type { IClassItem, TemplatePayload } from "../types/TypeChecks";
import { useFetchUsers, useFetchTemplates, useFetchSecondaryTemplates } from "../services/queries";
import type { User } from "../types/TypeChecks";
import { useUpdateClassMutation } from "../services/mutation";
import SearchableSelect from "./searchableSelect";

interface EditClassModalProps {
  onClose: () => void;
  classData: IClassItem;
}

const EditClassModal = ({ onClose, classData }: EditClassModalProps) => {
  const { data: usersDataQuery } = useFetchUsers("Teacher");
  const { data: templateQuery } = useFetchTemplates();
  const { data: secondaryTemplates } = useFetchSecondaryTemplates();
  const { mutate: updateClass } = useUpdateClassMutation(classData?._id);
  const usersData = usersDataQuery?.data || [];
  const templateData = templateQuery?.data || [];
  const initialValues = {
    name: classData.name,
    section: classData.section || "",
    level: classData.level,
    activeTemplate: classData.activeTemplate || "",
    formMaster: classData.formMaster?._id || "",
    description: classData.description || "",
  };
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl relative animate-scaleIn overflow-hidden">
        {/* Header with Gradient */}
        <div className="bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] px-6 py-5 relative">
          <h2 className="text-2xl font-bold text-white">Edit Class</h2>
          <p className="text-white/90 text-sm mt-1">
            Update the details of your class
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
        <Formik
          initialValues={initialValues}
          onSubmit={(values) => {
            const payload = {
              ...values,
              activeTemplate:
                typeof values.activeTemplate === "object"
                  ? values.activeTemplate._id
                  : values.activeTemplate,
            };

            updateClass(payload);
            onClose();
          }}
        >
          {({ values, setFieldValue }) => (
            <Form className="p-6 max-h-[calc(100vh-200px)] overflow-y-auto">
              <div className="space-y-5">
                {/* Class Name and Section in Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Class Name */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                      <School size={16} className="text-[var(--text-gray)]" />
                      Class Name
                    </label>
                    <Field
                      name="name"
                      type="text"
                      placeholder="e.g., Primary 4"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none transition-all text-[var(--text-dark)] hover:border-[var(--primary-soft)]"
                    />
                  </div>

                  {/* Section */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                      <Tag size={16} className="text-[var(--text-gray)]" />
                      Section
                    </label>
                    <Field
                      name="section"
                      type="text"
                      placeholder="e.g., Blue, Red, A"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none transition-all text-[var(--text-dark)] hover:border-[var(--primary-soft)]"
                    />
                  </div>
                </div>

                {/* Level and Template in Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Level */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                      <Layers size={16} className="text-[var(--text-gray)]" />
                      Level
                    </label>
                    <Field
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none transition-all text-[var(--text-dark)] cursor-pointer hover:border-[var(--primary-soft)]"
                      as="select"
                      name="level"
                    >
                      <option value="" className="text-[var(--text-gray)]">
                        Select Level
                      </option>
                      <option value="Nursery">Nursery</option>
                      <option value="Primary">Primary</option>
                      <option value="Secondary">Secondary</option>
                    </Field>
                  </div>

                  {/* Template */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                      <FileCode size={16} className="text-[var(--text-gray)]" />
                      Template
                    </label>
                    <Field
                      as="select"
                      name="activeTemplate"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none transition-all text-[var(--text-dark)] cursor-pointer hover:border-[var(--primary-soft)]"
                    >
                      <option
                        value=""
                        className=" text-xs text-[var(--text-gray)]"
                      >
                        Select Template
                      </option>
                      {
                        classData.level === "Secondary"
                          ? secondaryTemplates?.map((temp) => (
                              <option className="text-xs" value={`${temp._id}`}>
                                Secondary - {temp.name}
                              </option>
                          )):(
                              templateData.map((temp: TemplatePayload) => (
                                <option className="text-xs" value={`${temp._id}`}>
                                  {temp.templateType} - {temp.templateName}
                                </option>
                              ))
                          )
                                
                      }
                      {/* {templateData.map((temp: TemplatePayload) => {
                        return (
                          <option className="text-xs" value={`${temp._id}`}>
                            {temp.templateType} - {temp.templateName}
                          </option>
                        );
                      })} */}
                    </Field>
                  </div>
                </div>

                {/* Form Master */}
                <div className="space-y-2">
                  <SearchableSelect
                    label="Form Master"
                    name="formMaster"
                    value={values.formMaster}
                    onChange={(val) => setFieldValue("formMaster", val)}
                    options={
                      usersData?.map((user: User) => ({
                        label: user.name,
                        value: user._id!,
                      })) || []
                    }
                  />
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[var(--text-dark)] flex items-center gap-2">
                    <FileText size={16} className="text-[var(--text-gray)]" />
                    Description
                  </label>
                  <Field
                    as="textarea"
                    name="description"
                    placeholder="Brief description of the class..."
                    rows={3}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none transition-all text-[var(--text-dark)] resize-none hover:border-[var(--primary-soft)]"
                  />
                  <p className="text-xs text-[var(--text-gray)] ml-1">
                    Optional: Add class goals or special notes
                  </p>
                </div>

                {/* Info Box */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <p className="text-sm text-blue-800">
                    <span className="font-semibold">Note:</span> The class will
                    be created with the selected template structure. Students
                    and subjects can be assigned after creation.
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
                    Edit Class
                  </button>
                </div>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default EditClassModal;
