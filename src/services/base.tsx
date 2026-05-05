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
  IClassSubject,
  GetStudentByIdApiResponse,
} from "../types/TypeChecks";
import type { ISecondaryStudentResultInput, ISecondaryStudentResult, ISecondaryStudentResultPopulated, ISecondaryTemplate, ISecondaryTemplateInput } from "../types/secondaryTemplateTypes";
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

export const getReportCardMedia = async (classId: string) => {
  const response = await api.get<{success: boolean, message: string, data?: {
    schoolSignature: string, teacherSignature: string
  }}>(`/users/report-card-media?classId=${classId}`);
  return response.data;
}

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

export const removeStudentFromParent = async (parentId: string, studentId: string) => {
  const response = await api.patch(`/students/${studentId}/remove-from-parent`, { parentId });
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

export const getClassSubjects = async (id: string) => {
  const response = await api.get<{data: IClassSubject[]}>(`/classes/${id}/subjects`);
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

export const updateStudentById = async (
  id: string,
  data: Partial<StudentPayload>
) => {
  const response = await api.patch(`/students/${id}`, data);
  return response.data;
}
export const fetchStudentsById = async (id: string) => {
  const response = await api.get<GetStudentByIdApiResponse>(`/students/${id}`);
  return response.data.data;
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

export const updateStudentResult = async (
  resultId: string,
  data: IResultPayload
) => {
  const response = await api.patch<AddResultResponse>(
    `/students/results/${resultId}`,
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

export const uploadStudentPic = async (id:string, data: FormData) => {
  const response = await api.post( `/students/upload-profile-photo/${id}`, data, {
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

export const releaseResult = async (id: string, isSecondary: boolean) => {
  const response = await api.patch(`/schools/release-result/${id}/${isSecondary ? 'secondary' : 'primary'}`);
  return response.data;
}

export const deleteResult = async (id: string, studentId:string, isSecondary: boolean) => {
  const response = await api.delete(`/schools/delete-result/${id}/${isSecondary ? 'secondary' : 'primary'}/${studentId}`);
  return response.data;
}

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
// Secondary Results

/**
 * Create a new secondary result
 * @param {Object} data - The result data
 * @param {string} data.studentId - Student ID
 * @param {string} data.template - Template ID
 * @param {string} data.classId - Class ID
 * @param {string} data.term - Academic term
 * @param {string} data.session - Academic session
 * @param {Object} data.scores - Score data
 * @param {Object} data.behaviouralSkills - Behavioural skills data
 * @param {Object} data.psychomotorSkills - Psychomotor skills data
 * @returns {Promise} API response
 */
export const createSecondaryResult = async (data: ISecondaryStudentResultInput) => {
  const response = await api.post<{
    success: boolean,
    message: string,
    data: ISecondaryStudentResult
  }>('/secondary-results', data);
  return response.data;
};

/**
 * Get all secondary results for the authenticated user's school
 * @param {Object} params - Query parameters
 * @param {string} params.status - Filter by status (draft, published, archived)
 * @param {string} params.classId - Filter by class ID
 * @param {string} params.session - Filter by session
 * @param {string} params.term - Filter by term
 * @returns {Promise} API response with results array
 */
export const getSecondaryResults = async (params: { status?: string; classId?: string; session?: string; term?: string }) => {
  const response = await api.get<{
    success: boolean;
    count: number;
    data: ISecondaryStudentResult[];
  }>('/secondary-results', { params });
  return response.data;
};

/**
 * Get secondary results for a specific class
 * @param {string} classId - Class ID
 * @param {Object} params - Query parameters
 * @param {string} params.status - Filter by status
 * @param {string} params.term - Filter by term
 * @param {string} params.session - Filter by session
 * @returns {Promise} API response with results array
 */
export const getSecondaryResultsByClass = async (classId:string, params: { status?: string; term?: string; session?: string }) => {
  const response = await api.get<{
    success: boolean;
    count: number;
    data: ISecondaryStudentResult[];
  }>(`/secondary-results/class/${classId}`, { params });
  return response.data;
};

/**
 * Get a specific secondary result by ID
 * @param {string} id - Result ID
 * @returns {Promise} API response with result data
 */
export const getSecondaryResultById = async (id:string) => {
  const response = await api.get<{
    success: boolean;
    message: string;
    data: ISecondaryStudentResultPopulated;
  }>(`/secondary-results/${id}`);
  return response.data;
};

/**
 * Get secondary results for the authenticated student
 * @param {Object} params - Query parameters
 * @param {string} params.term - Filter by term
 * @param {string} params.session - Filter by session
 * @returns {Promise} API response with results array
 */
export const getSecondaryResultsForStudent = async (params: { term?: string; session?: string, studentId: string }) => {
  const response = await api.get<{
    success: boolean;
    message: string;
    data: ISecondaryStudentResultPopulated[];
  }>('/secondary-results/student/results', { params });
  return response.data;
};

/**
 * Update a secondary result
 * @param {string} id - Result ID
 * @param {Object} data - Updated result data
 * @returns {Promise} API response with updated result
 */
export const updateSecondaryResult = async (id:string, data:Partial<ISecondaryStudentResult>) => {
  const response = await api.put(`/secondary-results/${id}`, data);
  return response.data;
};

/**
 * Delete a secondary result (soft delete)
 * @param {string} id - Result ID
 * @returns {Promise} API response
 */
export const deleteSecondaryResult = async (id:string) => {
  const response = await api.delete(`/secondary-results/${id}`);
  return response.data;
};

/**
 * Update the status of a secondary result
 * @param {string} id - Result ID
 * @param {string} status - New status (draft, published, archived)
 * @returns {Promise} API response with updated result
 */
export const updateSecondaryResultStatus = async (id:string, status: 'draft' | 'published' | 'archived') => {
  const response = await api.put(`/secondary-results/${id}/status`, { status });
  return response.data;
};

// Bulk operations (if needed in the future)

/**
 * Bulk create secondary results
 * @param {Array} results - Array of result objects
 * @returns {Promise} API response
 */
// export const bulkCreateSecondaryResults = async (results) => {
//   const response = await api.post('/secondary-results/bulk', { results });
//   return response.data;
// };

/**
 * Bulk update secondary results
 * @param {Array} updates - Array of update objects with id and data
 * @returns {Promise} API response
 */
// export const bulkUpdateSecondaryResults = async (updates) => {
//   const response = await api.put('/secondary-results/bulk', { updates });
//   return response.data;
// };

/**
 * Bulk delete secondary results
 * @param {Array} ids - Array of result IDs to delete
 * @returns {Promise} API response
 */
// export const bulkDeleteSecondaryResults = async (ids) => {
//   const response = await api.delete('/secondary-results/bulk', { data: { ids } });
//   return response.data;
// };

// Utility functions

/**
 * Get secondary results statistics
 * @param {Object} params - Query parameters for filtering
 * @returns {Promise} API response with statistics
 */
export const getSecondaryResultsStats = async (params = {}) => {
  const response = await api.get('/secondary-results/stats', { params });
  return response.data;
};

/**
 * Export secondary results to CSV/PDF
 * @param {Object} params - Export parameters
 * @param {string} params.format - Export format (csv, pdf)
 * @param {Array} params.resultIds - IDs of results to export
 * @returns {Promise} API response with file data
 */
// export const exportSecondaryResults = async (params) => {
//   const response = await api.post('/secondary-results/export', params, {
//     responseType: 'blob'
//   });
//   return response.data;
// };

/**
 * Import secondary results from CSV
 * @param {FormData} formData - Form data with CSV file
 * @returns {Promise} API response
 */
// export const importSecondaryResults = async (formData) => {
//   const response = await api.post('/secondary-results/import', formData, {
//     headers: {
//       'Content-Type': 'multipart/form-data'
//     }
//   });
//   return response.data;
// };
