import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import applyAccent from "../lib/applyAccent";
import type { AxiosError } from "axios";
import type {
  RegisterPayload,
  SubjectPayload,
  StudentResponse,
  IClassPayload,
  StudentPayload,
  TemplatePayload,
  IResultPayload,
  TemplatesResponse,
  AIGenerationRequest,
  Session,
  ISchool,
} from "../types/TypeChecks";
import * as api from "../services/base";
import { useNavigate } from "react-router-dom";
import type { ISecondaryStudentResultInput, ISecondaryTemplateInput } from "../types/secondaryTemplateTypes";

export const useLoginMutation = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate()
  return useMutation({
    mutationFn: (data: { email: string; password: string }) =>
      api.login(data.email, data.password),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      localStorage.setItem("auth", JSON.stringify(data));
      // Apply accent immediately after login if provided
      const accent = data?.user?.accentColor || data?.school?.accentColor;
      if (accent) applyAccent(accent);
      const role = data?.user?.role || ""
      console.log(role, "roleeee")
      if (role === "SuperAdmin") {
        // console.log("innnnnnnnnnnnn")
        return navigate('/super-admin/dashboard')
      }
      if (role === "Parent") {
        return navigate('/parent-dashboard')
      }
      if(role === "Teacher"){
        return navigate('/teacher-dashboard')
      }
      return navigate('/dashboard')
    },
  });
};

export const useRegisterMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<RegisterPayload, Error, RegisterPayload>({
    mutationFn: (data) => api.register(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success("User registered successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;

      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";

      toast.error(` failed: ${message}`);
    },
  });
};
// =========================UPLOAD MUTATION=========================
export const useUploadImageMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { file: File; userId: string; type: string }) =>
      api.uploadImage(data.file, data.userId, data.type),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["students"] });

      toast.success("Image uploaded successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Upload failed: ${message}`);
    },
  });
};

// Users Mutations
export const useUpdateUserMutation = (id: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<RegisterPayload>) =>
      api.updateUserById(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success("User updated successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;

      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";

      toast.error(` failed: ${message}`);
    },
  });
};

export const useChangePasswordMutation = (id: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { oldPassword: string; newPassword: string }) =>
      api.changePassword(id, data.oldPassword, data.newPassword),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      localStorage.removeItem("auth");
      window.location.href = "/login";
      toast.success("Password changed successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(` failed: ${message}`);
    },
  });
};

export const useDeleteUserMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteUserById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      queryClient.invalidateQueries({ queryKey: ["classes"] });
      queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success("User deleted successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;

      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";

      toast.error(` failed: ${message}`);
    },
  });
};

export const useAssignClassMutation = (id: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (classIds: string[]) => api.assignClassToteacher(id, classIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;

      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";

      toast.error(`assignmnet failed: ${message}`);
    },
  });
};

export const useAssignSubjectMutation = (id: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (subjectIds: string[]) =>
      api.assignSubjectToteacher(id, subjectIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;

      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";

      toast.error(`assignmnet  failed: ${message}`);
    },
  });
};

// ================SUBJECTS MUTATIONS =================
export const useCreateSubjectMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<SubjectPayload, AxiosError, SubjectPayload>({
    mutationFn: (data) => api.createSubject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success("Subject created successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;

      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";

      toast.error(`Creation failed: ${message}`);
    },
  });
};

export const useUpdateSubjectMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { id: string; data: Partial<SubjectPayload> }) =>
      api.updateSubjectById(data.id, data.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });

      toast.success("Subject updated successfully!");
    },
  });
};

export const useDeleteSubjectMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteSubjectById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      toast.success("subjects deleted successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;

      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";

      toast.error(`Creation failed: ${message}`);
    },
  });
};

// ================CLASSES MUTATIONS =================
export const useCreateClassMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: IClassPayload) => api.createClass(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["classes"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success("Class created successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;

      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";

      toast.error(`Creation failed: ${message}`);
    },
  });
};

export const useUpdateClassMutation = (id: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<IClassPayload>) => api.updateClassById(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["classes"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success("Class updated successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Update failed: ${message}`);
    },
  });
};

export const useRemoveSubjectFromClassMutation = (classId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (subjectId: string) =>
      api.removeSubjectFromClass(classId, subjectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["classes", classId] });
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      toast.success("Subject removed from class successfully!");
    },
  });
};

export const useDeleteClassMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteClassById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["classes"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success("Class deleted successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";

      toast.error(`Deletion failed: ${message}`);
    },
  });
};

// ================ASSIGN SUBJECT TO CLASS MUTATIONS =================
export const useAssignSubjectToClassMutation = (id: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (subjectIds: string[]) => api.assignSubject(id, subjectIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["classes", id] });
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      toast.success("Subjects assigned to class successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Assignment failed: ${message}`);
    },
  });
};

// ================STUDENTS MUTATIONS =================
export const useCreateStudentMutation = () => {
  const queryClient = useQueryClient();
  return useMutation<StudentResponse, AxiosError, StudentPayload>({
    mutationFn: (data) => api.createStudent(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success("Student created successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Creation failed: ${message}`);
    },
  });
};
export const useAssignClassToStudentMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { studentId: string; classId: string }) =>
      api.assignClassToStudent(data.studentId, data.classId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["classes"] });
      toast.success("Class assigned to student successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Assignment failed: ${message}`);
    },
  });
};
export const useDeleteStudentMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["classes"] });

      toast.success("Student deleted successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`student Deletion failed: ${message}`);
    },
  });
};

export const useActivateStudentMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.activateUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({ queryKey: ["classes"] });
      toast.success("Student activated successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Student activation failed: ${message}`);
    },
  });
};
// ================TEMPLATES MUTATIONS =================
// ----------------- Create Template Mutation -----------------
export const useCreateTemplateMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    TemplatesResponse,
    AxiosError<{ message?: string }>,
    TemplatePayload
  >({
    mutationFn: (data) => api.createTemplate(data),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["templates"] });
      toast.success("Template created successfully!");
    },

    onError: (error) => {
      const message =
        error?.response?.data?.message ||
        error.message ||
        "Template creation failed";
      toast.error(message);
    },
  });
};

// ----------------- Update Template Mutation -----------------
export const useUpdateTemplateMutation = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation<
    TemplatesResponse,
    AxiosError<{ message?: string }>,
    Partial<TemplatePayload>
  >({
    mutationFn: (data) => api.updateTemplateById(id, data),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["templates"] });
      toast.success("Template updated successfully!");
    },

    onError: (error) => {
      const message =
        error?.response?.data?.message ||
        error.message ||
        "Template update failed";
      toast.error(message);
    },
  });
};

// ----------------- Assign Template to Class -----------------
export const useAssignTemplateToClassMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    { classId: string; templateId: string },
    AxiosError<{ message?: string }>,
    { classId: string; templateId: string }
  >({
    mutationFn: ({ classId, templateId }) =>
      api.assignTemplateToClass({ classId, templateId }),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["templates"] });
      toast.success("Template assigned to class!");
    },

    onError: (error) => {
      const message =
        error?.response?.data?.message ||
        error.message ||
        "Failed to assign template";
      toast.error(message);
    },
  });
};

// ----------------- Set Active Class Template -----------------
export const useSetActiveTemplateMutation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    { classId: string; templateId: string },
    AxiosError<{ message?: string }>,
    { classId: string; templateId: string }
  >({
    mutationFn: ({ classId, templateId }) =>
      api.setActiveTemplate({ classId, templateId }),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["templates"] });

      queryClient.invalidateQueries({ queryKey: ["classes"] });
      toast.success("Active template updated!");
    },

    onError: (error) => {
      const message =
        error?.response?.data?.message ||
        error.message ||
        "Failed to set active template";
      toast.error(message);
    },
  });
};
export const useDeleteTemplateMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteTemplateById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["templates"] });
      toast.success("Template deleted successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Update failed: ${message}`);
    },
  });
};

// ==============STUDENT RESULTS MUTATIONS =================
export const useAddStudentResultMutation = (studentId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: IResultPayload) => api.addStudentResult(studentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students", studentId] });
      toast.success("Result added successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Adding result failed: ${message}`);
    },
  });
};

export const useUpdateStudentResultMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { id: string; data: IResultPayload }) =>
      api.updateStudentResult(data.id, data.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success("Result updated successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Update failed: ${message}`);
    },
  });
};

export const useBulkAddStudentMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => api.bulkAddStudents(file),

    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["students"] });

      toast.success(
        `Upload Completed: ${data.successCount} succeeded, ${data.failedCount} failed`
      );
    },

    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";

      toast.error(`Bulk upload failed: ${message}`);
    },
  });
};

// ======================= MARK ONE AS READ =======================
export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => api.markNotificationAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications", "unread"] });
    },
  });
};

// ======================= MARK ALL AS READ =======================
export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.markAllNotificationsAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications", "unread"] });
    },
  });
};

// ======================= DELETE ONE NOTIFICATION =======================
export const useDeleteNotification = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => api.deleteNotification(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications", "unread"] });
    },
  });
};

// ======================= DELETE ALL NOTIFICATIONS =======================
export const useDeleteAllNotifications = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.deleteAllNotifications,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications", "unread"] });
    },
  });
};

export const useCreateSchoolMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: FormData) => api.createSchool(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-schools"] });
      toast.success("School created successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Creation failed: ${message}`);
    },
  });
}

//AIGENERATION MUTATIONS
export const useCreateAIGenerationMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: AIGenerationRequest) => api.generateLessonPlanNote(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["aigenerations"] });
      toast.success("AI Generation created successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`AI Generation creation failed: ${message}`);
    },
  });
};

export const useDeleteAIGenerationMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteAIGeneration(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["aigenerations"] });
      toast.success("AI Generation deleted successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`AI Generation deletion failed: ${message}`);
    },
  });
}

// parent mutations
export const useAssignStudentToParentMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { parentId: string; studentId: string }) =>
      api.assignStudentToParent(data.parentId, data.studentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success("Student assigned to parent successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Assignment failed: ${message}`);
    },
  });
}

// update school mutation
export const useUpdateSchoolMutation = (id: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<ISchool>) => api.updateSchoolById(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-schools", id] });
      toast.success("School updated successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Failed to update school: ${message}`);
    },
  });
}

// Session Management Mutations
export const useCreateSessionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      toast.success("Session created successfully");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Failed to create session: ${message}`);
    },
  });
};

export const useUpdateSessionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Session> }) =>
      api.updateSessionById(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      toast.success("Session updated successfully");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Failed to update session: ${message}`);
    },
  });
};

export const useDeleteSessionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.deleteSessionById,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      toast.success("Session deleted successfully");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Failed to delete session: ${message}`);
    },
  });
};

export const useSetActiveSessionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.setActiveSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      queryClient.invalidateQueries({ queryKey: ["currentTerm"] });
      toast.success("Active session set successfully");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Failed to set active session: ${message}`);
    },
  });
};

export const useSetCurrentTermMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.setCurrentTerm,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentTerm"] });
      toast.success("Current term set successfully");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Failed to set current term: ${message}`);
    },
  });
};

//secondary template
export const useCreateSecondaryTemplateMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ISecondaryTemplateInput) => api.createSecondaryTemplate(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["secondary-templates"] });
      toast.success("Template created successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Creation failed: ${message}`);
    },
  });
};

//update student
export const useUpdateStudentMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { id: string; data: Partial<StudentPayload> }) => api.updateStudentById(data.id, data.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success("Student updated successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Update failed: ${message}`);
    },
  });
};

export const useUpdateSecondaryTemplateMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { data: ISecondaryTemplateInput, id: string }) => api.updateSecondaryTemplateById(data.id, data.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["secondary-templates"] });
      toast.success("Template updated successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Update failed: ${message}`);
    },
  });
};

export const useDeleteSecondaryTemplateMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteSecondaryTemplateById(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["secondary-templates"] });
      toast.success("Template deleted successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Deletion failed: ${message}`);
    },
  });
}

//secondary results

export const useAddSecondaryResultMutation = (studentId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ISecondaryStudentResultInput) => api.createSecondaryResult(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students", studentId] });
      toast.success("Result added successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Adding result failed: ${message}`);
    }
  });
}

export const useUpdateSecondaryResultMutation = () => {
  // const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { id: string; data: ISecondaryStudentResultInput }) => api.updateSecondaryResult(data.id, data.data),
    onSuccess: () => {
      // queryClient.invalidateQueries({ queryKey: ["students", studentId] });
      toast.success("Result updated successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Update failed: ${message}`);
    }
  });
};


export const useUploadStudentPictureMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { file: FormData; studentId: string }) => api.uploadStudentPic(data.studentId, data.file,),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success("Picture uploaded successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Upload failed: ${message}`);
    }
  });
}

export const useRemoveStudentFromParentMutation = (parentId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { parentId: string; studentId: string }) => api.removeStudentFromParent(data.parentId, data.studentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users", parentId] });
      toast.success("Student removed from parent successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Removal failed: ${message}`);
    }
  })
};

export const useReleaseResultMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { id: string; isSecondary: boolean }) => api.releaseResult(data.id, data.isSecondary),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success("Result released successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Release failed: ${message}`);
    }
  });
};

export const useDeleteResultMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { id: string, isSecondary: boolean, studentId:string }) => api.deleteResult(data.id, data.studentId, data.isSecondary),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success("Result deleted successfully!");
    },
    onError: (error) => {
      const err = error as AxiosError<{ message?: string }>;
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Unknown error";
      toast.error(`Deletion failed: ${message}`);
    }
  });
}
