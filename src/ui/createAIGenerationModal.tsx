/* eslint-disable @typescript-eslint/no-explicit-any */
import { X, Sparkles, AlertCircle } from "lucide-react";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import { useCreateAIGenerationMutation } from "../services/mutation";
// import { useFetchSubjects, useFetchClasses } from "../services/queries";
import type { AIGenerationRequest } from "../types/TypeChecks";
import { useState } from "react";
import toast from "react-hot-toast";

interface CreateAIGenerationModalProps {
  onClose: () => void;
}

const validationSchema = Yup.object().shape({
  subject: Yup.string().required("Subject is required"),
  topic: Yup.string().required("Topic is required"),
  className: Yup.string().required("Class is required"),
  classLevel: Yup.string(),
  ageRange: Yup.string(),
  periods: Yup.string(),
  learningObjectives: Yup.string(),
  previousKnowledge: Yup.string(),
  content: Yup.string(),
  teachingMethods: Yup.string(),
  instructionalMaterials: Yup.string(),
  evaluation: Yup.string(),
  assignment: Yup.string(),
  model: Yup.string(),
  outputType: Yup.string(),
});

const CreateAIGenerationModal = ({ onClose }: CreateAIGenerationModalProps) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const { mutate: createGeneration, isPending } = useCreateAIGenerationMutation();
//   const { data: subjectsData } = useFetchSubjects();
//   const { data: classesData } = useFetchClasses();

//   const Rawuser = localStorage.getItem("auth")
//     ? JSON.parse(localStorage.getItem("auth") || "")
//     : null;
//   const user = Rawuser ? Rawuser.user : "";

//   const subjects = subjectsData?.data || [];
//   const classes = classesData?.data || [];

  const initialValues: AIGenerationRequest & { className: string } = {
    subject: "",
    topic: "",
    className: "",
    classLevel: "",
    ageRange: "",
    periods: "",
    learningObjectives: "",
    previousKnowledge: "",
    content: "",
    teachingMethods: "",
    instructionalMaterials: "",
    evaluation: "",
    assignment: "",
    model: "gemini-pro",
    outputType: "lesson-plan",
  };

  const handleSubmit = (values: any) => {
    const payload: AIGenerationRequest = {
      subject: values.subject,
      topic: values.topic,
      classLevel: values.classLevel,
      ageRange: values.ageRange,
      periods: values.periods,
      learningObjectives: values.learningObjectives,
      previousKnowledge: values.previousKnowledge,
      content: values.content,
      teachingMethods: values.teachingMethods,
      instructionalMaterials: values.instructionalMaterials,
      evaluation: values.evaluation,
      assignment: values.assignment,
      model: values.model,
      outputType: values.outputType,
    };

    createGeneration(payload, {
      onSuccess: () => {
        onClose();
      },
      onError: (error:any) => {
        toast.error("Error generating content: " + error.message);
      },
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn overflow-y-auto">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl relative animate-scaleIn my-8">
        {/* Header with Gradient */}
        <div className="bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] px-6 py-5 relative sticky top-0 z-10">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-6 h-6 text-white" />
            <h2 className="text-2xl font-bold text-white">
              Generate Content with AI
            </h2>
          </div>
          <p className="text-white/90 text-sm">
            Create lesson plans, notes, and educational materials instantly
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
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ values, setFieldValue, errors, touched }) => (
            <Form className="p-6 max-h-[calc(100vh-250px)] overflow-y-auto">
              <div className="space-y-5">
                {/* Basic Information Section */}
                <div className="border-b border-[var(--border-light)] pb-5">
                  <h3 className="font-semibold text-[var(--text-dark)] mb-4 flex items-center gap-2">
                    <div className="w-1 h-5 bg-[var(--primary)] rounded-full"></div>
                    Basic Information
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Subject */}
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-[var(--text-dark)]">
                        Subject *
                      </label>
                      {/* <select
                        name="subject"
                        value={values.subject}
                        onChange={(e) => setFieldValue("subject", e.target.value)}
                        className="w-full px-4 py-2.5 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent bg-white"
                      >
                        <option value="">Select a subject</option>
                        {subjects.map((subject) => (
                          <option key={subject._id} value={subject.name}>
                            {subject.name}
                          </option>
                        ))}
                      </select> */}
                      <input
                        type="text"
                        name="subject"
                        placeholder="e.g Mathematics"
                        value={values.subject}
                        onChange={(e) => setFieldValue("subject", e.target.value)}
                        className="w-full px-4 py-2.5 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent bg-white"
                      />
                      {errors.subject && touched.subject && (
                        <p className="text-red-500 text-xs flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.subject}
                        </p>
                      )}
                    </div>

                    {/* Class */}
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-[var(--text-dark)]">
                        Class *
                      </label>
                      {/* <select
                        name="className"
                        value={values.className}
                        onChange={(e) => setFieldValue("className", e.target.value)}
                        className="w-full px-4 py-2.5 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent bg-white"
                      >
                        <option value="">Select a class</option>
                        {classes.map((cls) => (
                          <option key={cls._id} value={cls.name}>
                            {cls.name} ({cls.section})
                          </option>
                        ))}
                      </select> */}
                        <input 
                        type="text"
                        name="className"
                        value={values.className}
                        placeholder="e.g SSS 2"
                        onChange={(e) => setFieldValue("className", e.target.value)}
                        className="w-full px-4 py-2.5 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent bg-white"
                       />
                      {errors.className && touched.className && (
                        <p className="text-red-500 text-xs flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.className}
                        </p>
                      )}
                    </div>

                    {/* Topic */}
                    <div className="md:col-span-2 space-y-2">
                      <label className="block text-sm font-medium text-[var(--text-dark)]">
                        Topic/Title *
                      </label>
                      <Field
                        type="text"
                        name="topic"
                        placeholder="e.g., Photosynthesis in Plants, Quadratic Equations"
                        className="w-full px-4 py-2.5 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
                      />
                      {errors.topic && touched.topic && (
                        <p className="text-red-500 text-xs flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.topic}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Learning Parameters Section */}
                <div className="border-b border-[var(--border-light)] pb-5">
                  <h3 className="font-semibold text-[var(--text-dark)] mb-4 flex items-center gap-2">
                    <div className="w-1 h-5 bg-[var(--primary)] rounded-full"></div>
                    Learning Parameters
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Class Level */}
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-[var(--text-dark)]">
                        Class Level
                      </label>
                      <Field
                        type="text"
                        name="classLevel"
                        placeholder="e.g., Grade 10, A-Level"
                        className="w-full px-4 py-2.5 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
                      />
                    </div>

                    {/* Age Range */}
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-[var(--text-dark)]">
                        Age Range
                      </label>
                      <Field
                        type="text"
                        name="ageRange"
                        placeholder="e.g., 14-16 years"
                        className="w-full px-4 py-2.5 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
                      />
                    </div>

                    {/* Periods */}
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-[var(--text-dark)]">
                        Number of Periods
                      </label>
                      <Field
                        type="number"
                        name="periods"
                        placeholder="e.g., 3"
                        className="w-full px-4 py-2.5 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
                      />
                    </div>

                    {/* Learning Objectives */}
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-[var(--text-dark)]">
                        Learning Objectives
                      </label>
                      <Field
                        as="textarea"
                        name="learningObjectives"
                        placeholder="What should students be able to do after this lesson?"
                        rows="2"
                        className="w-full px-4 py-2.5 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent resize-none"
                      />
                    </div>

                    {/* Previous Knowledge */}
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-[var(--text-dark)]">
                        Previous Knowledge
                      </label>
                      <Field
                        as="textarea"
                        name="previousKnowledge"
                        placeholder="What should students already know?"
                        rows="2"
                        className="w-full px-4 py-2.5 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Advanced Options Toggle */}
                <div>
                  <button
                    type="button"
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="text-[var(--primary)] font-medium text-sm hover:underline flex items-center gap-1"
                  >
                    {showAdvanced ? "▼" : "▶"} Advanced Options
                  </button>
                </div>

                {/* Advanced Section */}
                {showAdvanced && (
                  <div className="border-b border-[var(--border-light)] pb-5 space-y-4">
                    <h3 className="font-semibold text-[var(--text-dark)] flex items-center gap-2">
                      <div className="w-1 h-5 bg-[var(--primary)] rounded-full"></div>
                      Additional Details
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Content */}
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-[var(--text-dark)]">
                          Content/Curriculum Areas
                        </label>
                        <Field
                          as="textarea"
                          name="content"
                          placeholder="Specific topics to cover"
                          rows="2"
                          className="w-full px-4 py-2.5 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent resize-none"
                        />
                      </div>

                      {/* Teaching Methods */}
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-[var(--text-dark)]">
                          Teaching Methods
                        </label>
                        <Field
                          as="textarea"
                          name="teachingMethods"
                          placeholder="Preferred teaching approaches"
                          rows="2"
                          className="w-full px-4 py-2.5 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent resize-none"
                        />
                      </div>

                      {/* Instructional Materials */}
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-[var(--text-dark)]">
                          Instructional Materials
                        </label>
                        <Field
                          as="textarea"
                          name="instructionalMaterials"
                          placeholder="Resources available (slides, videos, etc.)"
                          rows="2"
                          className="w-full px-4 py-2.5 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent resize-none"
                        />
                      </div>

                      {/* Evaluation */}
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-[var(--text-dark)]">
                          Evaluation Methods
                        </label>
                        <Field
                          as="textarea"
                          name="evaluation"
                          placeholder="How will understanding be assessed?"
                          rows="2"
                          className="w-full px-4 py-2.5 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent resize-none"
                        />
                      </div>

                      {/* Assignment */}
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-[var(--text-dark)]">
                          Assignment Details
                        </label>
                        <Field
                          as="textarea"
                          name="assignment"
                          placeholder="Homework or supplementary work"
                          rows="2"
                          className="w-full px-4 py-2.5 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent resize-none"
                        />
                      </div>
                    </div>

                    {/* Output Type */}
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-[var(--text-dark)]">
                        Output Type
                      </label>
                      <select
                        name="outputType"
                        value={values.outputType}
                        onChange={(e) => setFieldValue("outputType", e.target.value)}
                        className="w-full px-4 py-2.5 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent bg-white"
                      >
                        <option value="lesson-plan">Lesson Plan</option>
                        <option value="lesson-notes">Lesson Notes</option>
                        {/* <option value="worksheet">Worksheet</option>
                        <option value="quiz">Quiz</option>
                        <option value="assignment">Assignment</option> */}
                      </select>
                    </div>
                  </div>
                )}

                {/* Info Message */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-xs text-blue-700">
                    <strong>Tip:</strong> Provide as much detail as possible for
                    better, more tailored content. The AI will generate content
                    based on all the information you provide.
                  </p>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex gap-3 mt-6 pt-6 border-t border-[var(--border-light)]">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-4 py-2.5 border border-[var(--border-light)] text-[var(--text-dark)] rounded-lg hover:bg-[var(--bg-light)] transition-all font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-[var(--primary)] to-[var(--primary-warm)] text-white rounded-lg hover:shadow-lg transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-5 h-5" />
                  {isPending ? "Generating..." : "Generate Content"}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default CreateAIGenerationModal;
