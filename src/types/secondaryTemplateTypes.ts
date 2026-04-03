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