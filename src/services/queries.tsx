import { useQuery } from "@tanstack/react-query";
import * as api from "../services/base";

export const useFetchUsers = (role?: string) => {
  return useQuery({
    queryKey: ["users", role],
    queryFn: () => api.fetchUsers(role),
  });
};

export const useFetchUserById = (id: string) => {
  return useQuery({
    queryKey: ["users", id],
    queryFn: () => api.fetchUserById(id),
  });
};

// Subjects Queries
export const useFetchSubjects = (params?: { teacherId?: string }) => {
  return useQuery({
    queryKey: ["subjects", params?.teacherId],
    queryFn: () => api.fetchSubjects(params?.teacherId),
  });
};

// Classes Queries
export const useFetchClasses = (params?: { teacherId?: string }) => {
  return useQuery({
    queryKey: ["classes", params?.teacherId],
    queryFn: () => api.fetchClasses(params?.teacherId),
  });
};

export const useFetchClassById = (id: string) => {
  return useQuery({
    queryKey: ["classes", id],
    queryFn: () => api.getClssById(id),
  });
};

// students Queries
export const useFetchStudents = (params?: {
  classId?: string;
  teacherId?: string;
}) => {
  return useQuery({
    queryKey: ["students", params?.classId, params?.teacherId],
    queryFn: () => api.fetchStudents(params?.classId, params?.teacherId),
  });
};

export const useFetchStudentById = (id: string) => {
  return useQuery({
    queryKey: ["students", id],
    queryFn: () => api.fetchStudentsById(id),
  });
};

// ================TEMPLATES QUERIES =================
export const useFetchTemplates = () => {
  return useQuery({
    queryKey: ["templates"],
    queryFn: api.fetchTemplates,
  });
};

export const useFetchTemplateById = (id: string) => {
  return useQuery({
    queryKey: ["templates", id],
    queryFn: () => api.fetchTemplateById(id),
    enabled: !!id,
  });
};

export const useFetchTemplatesForClass = (classId: string) => {
  return useQuery({
    queryKey: ["templates-for-class", classId],
    queryFn: () => api.fetchTemplatesForClass(classId),
    enabled: !!classId,
  });
};
// ================STUDENT RESULTS QUERIES =================
export const useFetchStudentResult = (studentId: string, resultsId: string) => {
  return useQuery({
    queryKey: ["students", studentId, "results", resultsId],
    queryFn: () => api.fetchStudentResult(studentId, resultsId),
    enabled: !!studentId && !!resultsId,
  });
};

// ==============NOTIFICATIONS QUERIES ==============

// ======================= FETCH ALL NOTIFICATIONS =======================
export const useFetchMyNotifications = () => {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: api.fetchMyNotifications,
  });
};

// ======================= FETCH UNREAD NOTIFICATIONS =======================
export const useFetchUnreadNotifications = () => {
  return useQuery({
    queryKey: ["notifications", "unread"],
    queryFn: api.fetchUnreadNotifications,
  });
};

// ======================= SUPER ADMIN QUERIES =======================



export const useFetchSuperAdminSchools = () => {
  return useQuery({
    queryKey: ["admin-schools"],
    queryFn: api.fetchSuperAdminSchools,
    refetchOnWindowFocus: false,
  });
};

// fetch school by id
export const useFetchSchoolById = (id: string) => {
  return useQuery({
    queryKey: ["admin-schools", id],
    queryFn: () => api.fetchSchoolById(id),
    enabled: !!id,
  });
};


// Session Management Queries
export const useFetchSessions = () => {
  return useQuery({
    queryKey: ["sessions"],
    queryFn: api.fetchSessions,
  });
};

export const useGetCurrentTerm = () => {
  return useQuery({
    queryKey: ["currentTerm"],
    queryFn: api.getCurrentTerm,
  });
};

// ======================= AI GENERATION QUERIES =======================

export const useFetchAIGenerations = () => {
  return useQuery({
    queryKey: ["aigenerations"],
    queryFn: api.fetchAIGenerations,
  });
};

export const useFetchAIGenerationById = (id: string) => {
  return useQuery({
    queryKey: ["aigeneration", id],
    queryFn: () => api.fetchAIGenerationById(id),
    enabled: !!id,
  });
};

export const useGetCurrentUser = () => {
  return useQuery({
    queryKey: ["user"],
    queryFn: () => api.getCurrentUser(),
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 300, // 30 minutes,
  });
}

// ======================= SECONDARY TEMPLATES QUERIES =======================

export const useFetchSecondaryTemplates = () => {
  return useQuery({
    queryKey: ["secondary-templates"],
    queryFn: api.fetchSecondaryTemplates,
  });
};

export const useFetchSecondaryTemplateById = (id: string) => {
  return useQuery({
    queryKey: ["secondary-templates", id],
    queryFn: () => api.fetchSecondaryTemplateById(id),
    enabled: !!id,
  });
};
