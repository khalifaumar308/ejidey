export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: string;
  phone: string;
}
export interface LoginPayload {
  name?: string;
  email: string;
  password: string;
  role?: string;
  phone?: string;
}

// ====================== USER TYPES =======================
export interface IParentChild {
  _id: string;
  name: string;
  gender: "Male" | "Female" | "Other";
  dateOfBirth: string;
  active: boolean;
  classId: IChildClass;
  admissionYear: string;
  studentId: string;
  parentId: string;
  results: IChildResult[];
  createdAt: string;
  updatedAt: string;
  __v: number;
}
export interface User {
  _id?: string;
  name: string;
  id?: string;
  email: string;
  signature?: string;
  phone: string;
  active: boolean;
  profilePhoto?: string;
  role: string;
  assignedClasses: string[];
  subjects: string[];
  children: IParentChild[];
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface GetUsersResponse {
  success: boolean;
  message: string;
  data: User[];
}
export interface IUserAssignedClass {
  _id: string;
  name: string;
}
export interface IUserSubject {
  _id: string;
  name: string;
}
export interface IChildResult {
  resultId: string;
  template: string;
  term: string;
  session: string;
}
export interface IChildClass {
  _id: string;
  name: string;
  section: string;
}

export interface ISchool {
  name: string;
  logo?: string;
  logoUrl?: string;
  accentColor?: string;
  address?: string;
  phone?: string;
  email?: string;

  currentTerm: string;
  currentSession: string;

  sessions: string[]; // History of academic years
  terms: string[]; // ["1st Term", "2nd Term", "3rd Term"]

  gradingScale?: string;
  subscription?: "free" | "basic" | "premium"; // Subscription tier
  status?: "active" | "inactive" | "suspended"; // School status

}


export interface IUserById {
  _id: string;
  id?: string;
  name: string;
  email: string;
  phone: string;
  profilePhoto?: string;
  signature?: string;
  active: boolean;
  role: "Admin" | "Teacher" | "Parent";
  password: string;
  assignedClasses: IUserAssignedClass[];
  subjects: IUserSubject[];
  children: IParentChild[];
  schoolId?: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}
export interface GetUserByIdResponse {
  success: boolean;
  message: string;
  data: IUserById;
}

// ======================= SUBJECT TYPES =======================
export interface SubjectPayload {
  name: string;
  code: string;
  _id?: string;
  level: string;
  description?: string;
  active?: boolean;
  teachers?: string[];
}

export interface SubjectTeacher {
  _id: string;
  name: string;
  email: string;
}

export interface SubjectResponse {
  _id: string;
  name: string;
  code: string;
  level: string;
  active: boolean;
  teachers: SubjectTeacher[];
  description: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

// ======================= CLASS TYPES =======================
export interface IFormMaster {
  _id: string;
  name: string;
  email: string;
  role: string;
}

export interface IClassSubject {
  name: string;
  code: string;
  level: string;
}

export interface IActiveTemplate {
  templateType: string;
  _id?: string;
  templateName: string;
}

export interface IClassItem {
  _id: string;
  name: string;
  section: string;
  level: string;
  templates: string[];
  formMaster: IFormMaster | null;
  subjects: IClassSubject[];
  studentCount: number;
  description: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  activeTemplate: IActiveTemplate | null;
}

export interface IGetClassesResponse {
  success: boolean;
  message: string;
  data: IClassItem[];
}

export interface IClassPayload {
  name: string;
  section?: string;
  activeTemplate?: string;
  level: string;
  template?: string;
  formMaster?: string;
  description?: string;
}

// ======================= STUDENT TYPES =======================

export interface StudentPayload {
  name: string;
  gender: string;
  dateOfBirth: string;
  studentId: string;
  admissionYear: string;
  classId: string;
  parentId?: string;
}

export interface StudentClassRef {
  _id: string;
  name: string;
  section: string;
  level: string;
}
export interface studentResultTemplaeRef {
  templateType: string;
  templateName: string;
}
export interface StudentResultRef {
  resultId: {
    _id: string;
    teacherId: {
      _id: string;
      name: string;
      email: string;
    };
    createdAt: string;
  };
  template: studentResultTemplaeRef | null;
  term: string;
  session: string;
  status: 'draft' | 'published' | 'archived';
}

export interface StudentResponse {
  _id: string;
  name: string;
  gender: string;
  profilePhoto: string;
  dateOfBirth: string;
  active: boolean;
  classId: StudentClassRef;
  admissionYear: string;
  studentId: string;
  parentId?: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
  };
  results: StudentResultRef[];

  createdAt: string;
  updatedAt: string;
}

// ======================= TEMPLATE TYPES =======================

export interface ITermInfo {
  term: string;
  session: string;
}

export interface IMedia {
  schoolLogo: string;
  teacherSignature: string;
  headTeacherSignature?: string;
}

export type IComments = Record<string, string>;

export interface ISkillCategory {
  id: string;
  name: string;
  defaultSkills: string[];
  customSkills: string[];
  _id?: string;
}

export interface ISubjectCategory {
  id: string;
  name: string;
  defaultSubjects: string[];
  customSubjects: string[];
  _id?: string;
}

export type IGradingScale = Record<string, string>;

export interface TemplatePayload {
  templateType: string;
  templateName: string;
  _id?: string;
  termInfo: ITermInfo;

  maxMarks?: number;
  gradingScale?: IGradingScale;

  media: IMedia;

  comments?: IComments;

  skillCategories?: ISkillCategory[];
  subjectCategories?: ISubjectCategory[];
}

export interface TemplatesResponse {
  success: boolean;
  data: ITemplateItem[];
}
export interface Subject {
  id: string;
  name: string;
  midterm: string;
  classwork: string;
  homework: string;
  exam: string;
  total: number;
  gpa: string;
}

export interface BehaviouralSkill {
  id: string;
  name: string;
  grade: string;
}
export interface PsychomotorSkills {
  id: string;
  name: string;
  grade: string;
}

export interface GradingItem {
  id: string;
  score: string;
  range: string;
  GPA: number;
}

export interface Attendance {
  schoolOpen: string;
  present: string;
  absent: string;
}

export interface Comments {
  teacher: string;
  headTeacher: string;
}

export interface ITemplateItem {
  _id: string;

  templateType: string;
  templateName: string;

  termInfo: ITermInfo;

  media: IMedia;
  structure: {
    subjects: Subject[];
    behaviouralSkills: BehaviouralSkill[];
    psychomotorSkills: PsychomotorSkills[];
    gradingSystem: GradingItem[];
    attendance: Attendance;
    comments: Comments;
  };

  appliesToClasses: string[];

  skillCategories: ISkillCategory[];
  subjectCategories: ISubjectCategory[];

  maxMarks?: number;
  gradingScale?: IGradingScale;

  comments: IComments;

  createdAt: string;
  updatedAt: string;
  __v: number;
}

// =======================RESULT TYPES =======================
export interface IResultItem {
  label: string;
  value: string; // stored as string in your payload
}

export interface IResultCategory {
  id: string;
  name: string;
  items: IResultItem[];
}

export interface IResultComments {
  [key: string]: string | number;
}

export interface IResultDataParsed {
  categories: IResultCategory[];
  comments: IResultComments;
}

export type IResultDataString = string;

export interface IResultPayload {
  template: string;
  data: string; // JSON.stringify result object
  term: string;
  session: string;
  classId: string;
  teacherId: string;
}

export interface IResultResponseData {
  _id: string;
  studentId: string;
  classId: string;
  teacherId: string;
  template: string;
  data: IResultDataString;
  term: string;
  session: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface AddResultResponse {
  success: boolean;
  message: string;
  data: ResultData;
}
export interface ResultData {
  _id: string;
  studentId: StudentResponse;
  classId: { name: string; section: string; _id: string; level: string };
  teacherId: { name: string; email: string; _id: string };
  template: ITemplateItem;
  data: string; // JSON string
  term: string;
  session: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface NotificationResponse {
  _id: string;
  recipient: string;
  title: string;
  message: string;
  type: string; // Or union if you have more types later
  entityId: string;
  entityModel: string; // Same here — union-safe
  read: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

// =======================NEW TYPES =======================

export interface AIGeneration {
  _id: string;
  className: string; 
  user: string; // Reference to User who initiated the generation
  subject: string; // Reference to Subject
  topic: string; // Reference to Template
  responce: string; // The generated content
  status: "pending" | "completed" | "failed"; // Status of the generation process
  createdAt: string;
  updatedAt: string;
}

export interface AIGenerationRequest {
    subject: string;
    topic: string;
    classLevel?: string;
    ageRange?: string;
    periods?: string;
    learningObjectives?: string;
    previousKnowledge?: string;
    content?: string;
    teachingMethods?: string;
    instructionalMaterials?: string;
    evaluation?: string;
    assignment?: string;
    model?: string;
    outputType?: string;
}

export interface ISchool {
  _id: string;
  name: string;
  logo?: string;
  logoUrl?: string;
  accentColor?: string;
  address?: string;
  phone?: string;
  email?: string;
  adminId?: string; // School Admin user reference
}

export interface ICurrentUser extends Omit<IUserById, "schoolId"> {
  schoolId: ISchool;
}

// ======================= SESSION TYPES =======================
export interface Session {
  _id: string;
  name: string;
  startYear: number;
  endYear: number;
  isActive: boolean;
  createdAt: string;
}

export interface CurrentTerm {
  term: "first" | "second" | "third";
  session: string;
}


interface FormMaster {
  _id: string;
  name: string;
  email: string;
}

// Interface for the populated class
interface StudentClass {
  _id: string;
  name: string;
  section?: string;
  level: string;
  activeTemplate?: string;
  formMaster?: FormMaster;
}

// Interface for teacher in result
interface TeacherInfo {
  _id: string;
  name: string;
  email: string;
}

// Interface for template in result
interface TemplateInfo {
  _id: string;
  templateName: string;
  templateType: string;
}

// Interface for individual result reference
export interface StudentResultItem {
  resultId: {
    _id: string;
    teacherId: TeacherInfo;
    createdAt: string;
  };
  template: TemplateInfo;
  term: string;
  session: string;
  status: 'draft' | 'published' | 'archived';
}

// Interface for parent information
interface ParentInfo {
  _id: string;
  name: string;
  email: string;
  phone?: string;
}

// Main Student interface returned by getStudentById
export interface GetStudentByIdResponse {
  _id: string;
  name: string;
  gender: "Male" | "Female" | "Other";
  dateOfBirth: string;
  active?: boolean;
  profilePhoto?: string;
  schoolId: string;
  studentId: string;
  admissionYear: string;
  classId: StudentClass;
  parentId?: ParentInfo;
  results: StudentResultItem[];
  createdAt: string;
  updatedAt: string;
}

// Full API Response interface
export interface GetStudentByIdApiResponse {
  success: boolean;
  message: string;
  data: GetStudentByIdResponse;
}