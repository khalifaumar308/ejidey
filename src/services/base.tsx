import axios from "axios";
import type {
  RegisterPayload,
  SubjectPayload,
  IClassPayload,
  StudentPayload,
  TemplatePayload,
  GetUsersResponse,
  IResultPayload,
  IGetClassesResponse,
  GetUserByIdResponse,
  TemplatesResponse,
  AddResultResponse,
  AIGenerationRequest,
  AIGeneration,
  ICurrentUser,
  ISchool,
} from "../types/TypeChecks";
import type { ISecondaryTemplate, ISecondaryTemplateInput } from "../types/secondaryTemplateTypes";
const api = axios.create({
  // baseURL: "http://localhost:5000/api/",
  baseURL: "https://skool-ms-server.onrender.com/api/",
  headers: {
    "Content-Type": "application/json",
  },
});

// Set up interceptors for request and response
api.interceptors.request.use(
  (config) => {
    const auth = localStorage.getItem("auth");
    if (auth && config.headers) {
      const parsedAuth = JSON.parse(auth);
      config.headers.Authorization = `Bearer ${parsedAuth.token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// api.interceptors.response.use(
//   (response) => response,
//   async (error) => {
//     const prevRequest = error.config;
//     // console.log(error?.response, "reps");
//     if (error?.response?.status === 401 && !prevRequest?.sent) {
//       localStorage.removeItem("auth");
//       window.location.href = "/login";
//     }
//     return Promise.reject(error);
//   }
// );

// Loging all requests and responses
export const login = async (email: string, password: string) => {
  const response = await api.post("/users/login", {
    email,
    password,
  });
  return response.data;
};

export const register = async (data: RegisterPayload) => {
  const response = await api.post("/users/", data);
  return response.data;
};

// ===================== User Endpoints ======================
export const fetchUsers = async (role?: string) => {
  const response = await api.get<GetUsersResponse>("/users/", {
    params: { role },
  });
  return response.data;
};

export const fetchUserById = async (id: string) => {
  const response = await api.get<GetUserByIdResponse>(`/users/${id}`);
  return response.data;
};

export const updateUserById = async (
  id: string,
  data: Partial<RegisterPayload>
) => {
  const response = await api.patch(`/users/${id}`, data);
  return response.data;
};

export const deleteUserById = async (id: string) => {
  const response = await api.delete(`/users/${id}`);
  return response.data;
};

export const assignClassToteacher = async (id: string, classIds: string[]) => {
  const response = await api.patch(`/users/${id}/assign-classes`, classIds);
  return response.data;
};

export const assignSubjectToteacher = async (
  id: string,
  subjectIds: string[]
) => {
  const response = await api.patch(`/users/${id}/assign-subjects`, subjectIds);
  return response.data;
};

export const changePassword = async (
  id: string,
  oldPassword: string,
  newPassword: string
) => {
  const response = await api.patch(`/users/${id}/change-password`, {
    oldPassword,
    newPassword,
  });
  return response.data;
};

//parent endpoints

export const assignStudentToParent = async (parentId: string, studentId: string) => {
  const response = await api.patch(`/users/${parentId}/add-child`, { childId: studentId });
  return response.data;
}

// ====================== Subject Endpoints ======================
export const fetchSubjects = async (teacherId?: string) => {
  const response = await api.get("/subjects/", { params: { teacherId } });
  return response.data;
};
export const createSubject = async (data: SubjectPayload) => {
  const response = await api.post("/subjects/", data);
  return response.data;
};

export const updateSubjectById = async (
  id: string,
  data: Partial<SubjectPayload>
) => {
  const response = await api.patch(`/subjects/${id}`, data);
  return response.data;
};

export const deleteSubjectById = async (id: string) => {
  const response = await api.delete(`/subjects/${id}`);
  return response.data;
};

// ====================== Class Endpoints ======================
export const fetchClasses = async (teacherId?: string) => {
  const response = await api.get<IGetClassesResponse>("/classes/", {
    params: { teacherId },
  });
  return response.data;
};
export const createClass = async (data: IClassPayload) => {
  const response = await api.post("/classes/", data);
  return response.data;
};

export async function getCurrentUser(): Promise<ICurrentUser | null> {
  try {
    const response = await api.get('/auth/me');
    return response.data.data;
  } catch (error) {
    console.warn('User is not authenticated:', error);
    return null;
  }
}

export const getClssById = async (id: string) => {
  const response = await api.get(`/classes/${id}`);
  return response.data;
};
export const updateClassById = async (
  id: string,
  data: Partial<IClassPayload>
) => {
  // console.log("Updating class with ID:", id, "Data:", data);
  const response = await api.patch(`/classes/${id}`, data);
  return response.data;
};

export const assignSubject = async (id: string, subjectIds: string[]) => {
  const response = await api.patch(
    `/classes/${id}/assign-subjects`,
    subjectIds
  );
  return response.data;
};

export const deleteClassById = async (id: string) => {
  const response = await api.delete(`/classes/${id}`);
  return response.data;
};
export const removeSubjectFromClass = async (
  classId: string,
  subjectId: string
) => {
  const response = await api.patch(`/classes/${classId}/remove-subject`, {
    subjectId,
  });
  return response.data;
};

// ====================== Student Endpoints ======================
export const fetchStudents = async (classId?: string, teacherId?: string) => {
  const response = await api.get("/students/", {
    params: { classId, teacherId },
  });
  return response.data;
};
export const createStudent = async (data: StudentPayload) => {
  const response = await api.post("/students/", data);
  return response.data;
};
export const fetchStudentsById = async (id: string) => {
  const response = await api.get(`/students/${id}`);
  return response.data;
};
export const assignClassToStudent = async (id: string, classId: string) => {
  const response = await api.patch(`/students/${id}/assign-class`, { classId });
  return response.data;
};
export const deleteUser = async (id: string) => {
  const response = await api.delete(`/students/${id}`);
  return response.data;
};
export const activateUser = async (id: string) => {
  const response = await api.patch(`/students/${id}/activate`);
  return response.data;
};

// ====================== Template Endpoints ======================
export const createTemplate = async (data: TemplatePayload) => {
  const response = await api.post("/templates", data);
  return response.data;
};

export const fetchTemplates = async () => {
  const response = await api.get<TemplatesResponse>("/templates");
  return response.data;
};

export const fetchTemplatesForClass = async (classId: string) => {
  const response = await api.get("/templates/class", {
    params: { classId },
  });
  return response.data;
};

export const assignTemplateToClass = async ({
  classId,
  templateId,
}: {
  classId: string;
  templateId: string;
}) => {
  const response = await api.post("/templates/assign", {
    classId,
    templateId,
  });
  return response.data;
};

export const setActiveTemplate = async ({
  classId,
  templateId,
}: {
  classId: string;
  templateId: string;
}) => {
  const response = await api.patch("/templates/active", {
    classId,
    templateId,
  });
  return response.data;
};

export const fetchTemplateById = async (id: string) => {
  const response = await api.get(`/templates/${id}`);
  return response.data;
};

export const updateTemplateById = async (
  id: string,
  data: Partial<TemplatePayload>
) => {
  const response = await api.patch(`/templates/${id}`, data);
  return response.data;
};
export const deleteTemplateById = async (id: string) => {
  const response = await api.delete(`/templates/${id}`);
  return response.data;
};

// ====================== Session Management Endpoints ======================
export const fetchSessions = async () => {
  const response = await api.get("/sessions");
  return response.data;
};

export const createSession = async (data: {
  name: string;
  startYear: number;
  endYear: number;
}) => {
  const response = await api.post("/sessions", data);
  return response.data;
};

export const updateSessionById = async (
  id: string,
  data: Partial<{
    name: string;
    startYear: number;
    endYear: number;
    isActive: boolean;
  }>
) => {
  const response = await api.patch(`/sessions/${id}`, data);
  return response.data;
};

export const deleteSessionById = async (id: string) => {
  const response = await api.delete(`/sessions/${id}`);
  return response.data;
};

export const setActiveSession = async (sessionId: string) => {
  const response = await api.patch("/sessions/set-active", { sessionId });
  return response.data;
};

export const setCurrentTerm = async (data: { term: string; session: string }) => {
  const response = await api.patch("/school/current-term", data);
  return response.data;
};

export const getCurrentTerm = async () => {
  const response = await api.get("/school/current-term");
  return response.data;
};

// ====================== Student Results Endpoints ======================
export const addStudentResult = async (
  studentId: string,
  data: IResultPayload
) => {
  const response = await api.patch<AddResultResponse>(
    `/students/${studentId}/add-result`,
    data
  );
  return response.data;
};

export const fetchStudentResult = async (
  studentId: string,
  resultsId: string
) => {
  const response = await api.get<AddResultResponse>(
    `/students/${studentId}/results/${resultsId}`
  );
  return response.data;
};

// bulk add
export const bulkAddStudents = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post("/students/bulk-upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

export const uploadImage = async (file: File, userId: string, type: string) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("type", type);
  formData.append("userId", userId);

  const response = await api.post("/users/upload-image", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

// ===================Notifications=======================

// ==================== CREATE NOTIFICATION (Admin/System) ====================
export const createNotification = async (data: {
  recipient: string;
  sender?: string;
  title: string;
  message: string;
  type: string;
  entityId?: string;
  entityModel?: string;
}) => {
  const response = await api.post("/notifications/", data);
  return response.data;
};

// ==================== GET ALL NOTIFICATIONS FOR LOGGED-IN USER ====================
export const fetchMyNotifications = async () => {
  const response = await api.get("/notifications/");
  return response.data;
};

// ==================== GET UNREAD NOTIFICATIONS ONLY ====================
export const fetchUnreadNotifications = async () => {
  const response = await api.get("/notifications/unread");
  return response.data;
};

// ==================== MARK ONE NOTIFICATION AS READ ====================
export const markNotificationAsRead = async (id: string) => {
  const response = await api.patch(`/notifications/${id}/read`);
  return response.data;
};

// ==================== MARK ALL NOTIFICATIONS AS READ ====================
export const markAllNotificationsAsRead = async () => {
  const response = await api.patch("/notifications/mark-all/read");
  return response.data;
};

// ==================== DELETE ONE NOTIFICATION ====================
export const deleteNotification = async (id: string) => {
  const response = await api.delete(`/notifications/${id}`);
  return response.data;
};

// ==================== DELETE ALL NOTIFICATIONS ====================
export const deleteAllNotifications = async () => {
  const response = await api.delete("/notifications/all");
  return response.data;
};

// ====================== SUPER ADMIN ROUTES ===================
//fetch all schools
export const fetchSuperAdminSchools = async () => {
  const response = await api.get("/admin/schools");
  return response.data;
}

export const createSchool = async (data: FormData) => {
  const response = await api.post("/admin/schools", data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

//get school by id
export const fetchSchoolById = async (id: string) => {
  const response = await api.get<{
      success: boolean,
      message: string,
      data: { school:ISchool }}>(`/admin/schools/${id}`);
  return response.data;
};

export const updateSchoolById = async (id: string, data: Partial<ISchool>) => {
  console.log("Updating school with ID:", id, "Data:", data);
  const response = await api.put(`/admin/schools/${id}`, data);
  return response.data;
};


// aigeneration routes
export const generateLessonPlanNote = async (data: AIGenerationRequest) => {
  const response = await api.post<AIGeneration>("/aigenerations/", data);
  return response.data;
}

export const fetchAIGenerations = async () => {
  const response = await api.get<AIGeneration[]>("/aigenerations/");
  return response.data;
}

export const fetchAIGenerationById = async (id: string) => {
  const response = await api.get<AIGeneration>(`/aigenerations/${id}`);
  return response.data;
}

export const deleteAIGeneration = async (id: string) => {
  const response = await api.delete(`/aigenerations/${id}`);
  return response.data;
}

//secondary template
export const createSecondaryTemplate = async (data: ISecondaryTemplateInput) => {
  const response = await api.post("/secondary-templates", data);
  return response.data;
};

export const fetchSecondaryTemplates = async () => {
  const response = await api.get<ISecondaryTemplate[]>("/secondary-templates");
  return response.data;
};

//fetch by id
export const fetchSecondaryTemplateById = async (id: string) => {
  const response = await api.get<ISecondaryTemplate>(`/secondary-templates/${id}`);
  return response.data;
}

//delete
export const deleteSecondaryTemplateById = async (id: string) => {
  const response = await api.delete(`/secondary-templates/${id}`);
  return response.data;
}

//update
export const updateSecondaryTemplateById = async (id: string, data: Partial<ISecondaryTemplate>) => {
  const response = await api.put(`/secondary-templates/${id}`, data);
  return response.data;
};