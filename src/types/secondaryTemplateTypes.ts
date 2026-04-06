export type ColumnType =
  | "subject"
  | "position"
  | "classAverage"
  | "aggregate"
  | "percentage"
  | "grade"
  | "ranking"
  | "subjectRanking"
  | "term"
  | "custom"
  | "formula";

export type GradingScale = "percentage" | "ninePoint" | "weighted";

export const RankingStrategy = {
  ASCENDING: "ascending", // Lower values rank higher (0: best)
  DESCENDING: "descending", // Higher values rank higher (100: best)
  CUSTOM: "custom", // Custom ranking logic
} as const;

export type RankingStrategyType = typeof RankingStrategy[keyof typeof RankingStrategy];


export interface IColumnConfig {
  id: string;
  name: string;
  type: ColumnType;
  displayName: string;
  description?: string;
  width?: number;
  order: number;
  isEditable: boolean;
  isCalculated: boolean;
  formula?: string;
  inputType?: "number" | "text" | "select";
  min?: number;
  max?: number;
  scale?: GradingScale;
  decimalPlaces?: number;
  showInPrint: boolean;
  sortable: boolean;
  metadata?: Record<string, unknown>;
}

export interface IPresetColumn extends IColumnConfig {
  defaultFor?: ColumnType;
}

export interface ISecondaryTemplate {
  _id: string;
  name: string;
  description?: string;
  columns: IColumnConfig[];
  term: string;
  session: string;
  schoolId: string;
  behaviouralSkills: { id: string; name: string; grade: string }[];
  psychomotorSkills: { id: string; name: string; grade: string }[];
  gradingSystem: { id: string; score: string; range: string; GPA: number }[];
}

export type ISecondaryTemplateInput = Omit<ISecondaryTemplate, "_id" | "schoolId" >

export interface ISecondaryResultColumnValue {
  columnId: string;
  value: string | number | null;
}

export interface ISecondaryResultScoreRow {
  subject: string;
  values: ISecondaryResultColumnValue[];
}

export interface ISecondaryStudentResult {
  _id: string;
  schoolId: string; // Reference to School
  studentId: string;
  classId: string;
  teacherId: string;
  template: string;
  scores: ISecondaryResultScoreRow[];
  behaviouralSkills: {
    skillId: string;
    grade: string;
  }[];
  psychomotorSkills: {
    skillId: string;
    grade: string;
  }[];

  attendance: { schoolOpen: string; present: string; absent: string };
  comments: {
    teacher: string;
    headTeacher: string;
  };

  term: string;
  session: string;

  status: 'draft' | 'published' | 'archived';
  publishedAt?: Date;
  publishedBy?: string;
};

//create a type excludeing _id, schoolId, teacherId, status, publishedAt, publishedBy from ISecondaryStudentResult
export type ISecondaryStudentResultInput = Omit<ISecondaryStudentResult, "_id" | "schoolId" | "teacherId" | "status" | "publishedAt" | "publishedBy">;

// result with populated templateId
export interface ISecondaryStudentResultPopulated extends Omit<ISecondaryStudentResult, "template"> {
  template: ISecondaryTemplate;
  createdAt: string;
}