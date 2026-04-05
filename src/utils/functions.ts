import type { ISecondaryResultScoreRow, ISecondaryStudentResult, ISecondaryTemplate, ISecondaryResultColumnValue } from "../types/secondaryTemplateTypes";

// Safe evaluation of formulas with context variables
// function evaluateFormula(formula: string, context: Record<string, number | null>): number | null {
//   try {
//     // Create a safe evaluation function that only has access to Math functions and context variables
//     const contextStr = Object.entries(context)
//       .map(([key, value]) => `const ${key} = ${value !== null ? value : 0};`)
//       .join('\n');

//     const safeCode = `
//       ${contextStr}
//       const result = (${formula});
//       result;
//     `;

//     const result = Function('"use strict"; return (' + formula + ')')();
//     return typeof result === 'number' ? result : null;
//   } catch (error) {
//     console.error('Formula evaluation error:', error);
//     return null;
//   }
// }

function getFormulaVariables(formula: string): string[] {
  const variableRegex = /\b[a-zA-Z_][a-zA-Z0-9_]*\b/g;
  const reservedWords = new Set(['Math', 'if', 'else', 'return', 'const', 'let', 'var']);
  const variables = new Set<string>();

  let match;
  while ((match = variableRegex.exec(formula)) !== null) {
    const variableName = match[0];
    if (!reservedWords.has(variableName)) {
      variables.add(variableName);
    }
  }

  return Array.from(variables);
}

// Calculate average for a specific subject across all students
function calculateClassAverage(classScores: ISecondaryStudentResult[], subjectName: string, columnId: string): number {
  const values = classScores
    .flatMap(result => result.scores)
    .filter(row => row.subject === subjectName)
    .flatMap(row => row.values)
    .filter(v => v.columnId === columnId)
    .map(v => typeof v.value === 'number' ? v.value : parseFloat(v.value as string))
    .filter(v => !isNaN(v));

  return values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0;
}

// Get ranking for a student
function calculateRanking(classScores: ISecondaryStudentResult[], studentId: string, columnId: string, strategy: string = 'descending', sourceValue: number | null = null): number {
  const studentScores = classScores.map(result => ({
    studentId: result.studentId,
    value: result.scores
      .flatMap(row => row.values)
      .find(v => v.columnId === columnId)?.value
  }))
    .filter(s => typeof s.value === 'number' || (typeof s.value === 'string' && !isNaN(parseFloat(s.value))))
    .map(s => ({ studentId: s.studentId, value: typeof s.value === 'number' ? s.value : parseFloat(s.value as string) }));
    console.log("Calculating ranking for column:", columnId, "with strategy:", strategy, "and sourceValue:", sourceValue, studentScores);
  const finalScores = [...studentScores.filter(s => s.studentId !== studentId ), { studentId: studentId, value: sourceValue !== null ? sourceValue : 0 }];

  if (strategy === 'descending') {
    finalScores.sort((a, b) => b.value - a.value);
  } else {
    finalScores.sort((a, b) => a.value - b.value);
  }
  console.log("Student Scores for ranking:", finalScores, "Ranking strategy:", strategy);
  const rank = finalScores.findIndex(s => s.studentId === studentId) + 1;
  return rank > 0 ? rank : 0;
}

// Get grade based on score and grading system
function getGradeFromScore(score: number, gradingSystem: ISecondaryTemplate['gradingSystem']): string {
  if (!gradingSystem || gradingSystem.length === 0) return '';

  for (const grade of gradingSystem) {
    const range = grade.range.split('-').map(r => parseInt(r.trim()));
    if (range.length === 2 && score >= range[0] && score <= range[1]) {
      return grade.score;
    }
  }
  return '';
}

// Build dependency graph for columns
function buildColumnDependencies(columns: ISecondaryTemplate['columns']): Map<string, Set<string>> {
  const dependencies = new Map<string, Set<string>>();

  columns.forEach(column => {
    const deps = new Set<string>();

    if (column.formula) {
      const variables = getFormulaVariables(column.formula);
      variables.forEach(v => {
        const sourceCol = columns.find(c => c.name === v || c.id === v);
        if (sourceCol) deps.add(sourceCol.id);
      });
    }

    if (column.metadata?.sourceColumn && typeof column.metadata.sourceColumn === 'string') {
      deps.add(column.metadata.sourceColumn);
    }

    if (column.metadata?.sourceColumns && Array.isArray(column.metadata.sourceColumns)) {
      (column.metadata.sourceColumns as string[]).forEach(colId => deps.add(colId));
    }

    dependencies.set(column.id, deps);
  });

  return dependencies;
}

// Topological sort to get calculation order
function getCalculationOrder(columns: ISecondaryTemplate['columns']): string[] {
  const dependencies = buildColumnDependencies(columns);
  const visited = new Set<string>();
  const sorted: string[] = [];

  function visit(columnId: string, path: Set<string> = new Set()) {
    if (visited.has(columnId)) return;
    if (path.has(columnId)) {
      console.warn(`Circular dependency detected for column: ${columnId}`);
      return;
    }

    path.add(columnId);
    const deps = dependencies.get(columnId) || new Set();

    deps.forEach(depId => {
      if (!visited.has(depId)) {
        visit(depId, new Set(path));
      }
    });

    visited.add(columnId);
    sorted.push(columnId);
  }

  columns.forEach(col => visit(col.id));
  return sorted;
}

// Calculate a single cell value with cached context
function calculateCellValue(
  column: ISecondaryTemplate['columns'][0],
  cellValue: ISecondaryResultColumnValue,
  scoreRow: ISecondaryResultScoreRow,
  valueCache: Map<string, number | null>,
  template: ISecondaryTemplate,
  classScores: ISecondaryStudentResult[],
  studentId: string
): number | string | null {
  let calculatedValue: string | number | null = null;

  // Handle different column types
  switch (column.type) {
    case 'classAverage': {
      const average = calculateClassAverage(classScores, scoreRow.subject, column.id);
      calculatedValue = column.decimalPlaces ? parseFloat(average.toFixed(column.decimalPlaces)) : average;
      break;
    }

    case 'position': {
      // const rank = calculateRanking(classScores, '', column.id);
      let sourceColumnId = '';
      if(column.metadata?.sourceColumn && typeof column.metadata.sourceColumn === 'string') {
        sourceColumnId = column.metadata.sourceColumn;
      } else {
        const formulaVars = getFormulaVariables(column.formula || '');
        if(formulaVars.length > 0) {
          const sourceCol = template.columns.find(c => c.name === formulaVars[0] || c.id === formulaVars[0]);
          if(sourceCol) {
            sourceColumnId = sourceCol.id;
          }
        }
      }
      //get source columnvLalue from cache or current row
      const sourceValue = valueCache.get(sourceColumnId) ?? cellValue.value;
      const rank = calculateRanking(classScores, studentId, sourceColumnId, 'descending', Number(sourceValue));
      calculatedValue = rank;
      break;
    }

    case 'ranking': {
      const rank = calculateRanking(classScores, studentId, column.id);
      calculatedValue = rank;
      break;
    }

    case 'subjectRanking': {
      const subjectScores = classScores
        .map(result => ({
          studentId: result.studentId,
          value: result.scores
            .filter(row => row.subject === scoreRow.subject)
            .flatMap(row => row.values)
            .find(v => v.columnId.includes('score') || v.columnId.includes('total'))?.value
        }))
        .filter(s => typeof s.value === 'number' || (typeof s.value === 'string' && !isNaN(parseFloat(s.value))))
        .map(s => ({ studentId: s.studentId, value: typeof s.value === 'number' ? s.value : parseFloat(s.value as string) }));

      subjectScores.sort((a, b) => b.value - a.value);
      calculatedValue = subjectScores.findIndex(s => s.studentId === '') + 1;
      break;
    }

    case 'percentage': {
      // Check if this percentage depends on a specific source column
      let sourceValue = cellValue.value;
      if (column.metadata?.sourceColumn && typeof column.metadata.sourceColumn === 'string') {
        sourceValue = valueCache.get(column.metadata.sourceColumn) ?? cellValue.value;
      }

      if (typeof sourceValue === 'number' || (typeof sourceValue === 'string' && !isNaN(parseFloat(sourceValue)))) {
        const numValue = typeof sourceValue === 'number' ? sourceValue : parseFloat(sourceValue);
        calculatedValue = column.decimalPlaces ? parseFloat((numValue * 100).toFixed(column.decimalPlaces)) : numValue * 100;
      }
      break;
    }

    case 'grade': {
      // Check if this grade depends on a specific source column
      let scoreToGrade = cellValue.value;
      if(column.formula && typeof column.formula === 'string' && column.formula !==""){
        const variables = getFormulaVariables(column.formula);
        scoreToGrade = valueCache.get(variables[0]) ?? cellValue.value;
      }
      if (column.metadata?.sourceColumn && typeof column.metadata.sourceColumn === 'string') {
        scoreToGrade = valueCache.get(column.metadata.sourceColumn) ?? cellValue.value;
      }
      console.log(scoreToGrade, "scoreToGrade for column:", column.name);
      if (typeof scoreToGrade === 'number' || (typeof scoreToGrade === 'string' && !isNaN(parseFloat(scoreToGrade)))) {
        const numScore = typeof scoreToGrade === 'number' ? scoreToGrade : parseFloat(scoreToGrade);
        calculatedValue = getGradeFromScore(numScore, template.gradingSystem);
      }
      break;
    }

    case 'aggregate': {
      // Sum values from specified columns (use cached values)
      if (column.metadata?.sourceColumns && Array.isArray(column.metadata.sourceColumns)) {
        const sum = (column.metadata.sourceColumns as string[]).reduce((acc, colId) => {
          const val = valueCache.get(colId) ?? null;
          return acc + (val !== null ? val : 0);
        }, 0);
        calculatedValue = column.decimalPlaces ? parseFloat(sum.toFixed(column.decimalPlaces)) : sum;
      }
      break;
    }

    case 'formula': {
      if (column.formula) {
        const variables = getFormulaVariables(column.formula);
        const context: Record<string, number | null> = {};

        variables.forEach(variable => {
          // First check cache, then check current row values
          let val = valueCache.get(variable);
          if (val === undefined) {
            const rowVal = scoreRow.values.find(v => v.columnId === variable)?.value;
            val = typeof rowVal === 'number' ? rowVal : (typeof rowVal === 'string' && !isNaN(parseFloat(rowVal)) ? parseFloat(rowVal) : null);
          }
          context[variable] = typeof val === 'number' ? val : (typeof val === 'string' && !isNaN(parseFloat(val)) ? parseFloat(val) : null);
        });

        const formulaWithValues = variables.reduce((f, variable) => {
              const value = context[variable] !== null ? context[variable] : 0;
              return f.replace(new RegExp(`\\b${variable}\\b`, 'g'), value.toString());
            }, column.formula);
            calculatedValue = formulaWithValues
              .replace(/\u00a0/g, ' ') // Replace non-breaking space with normal space
              .split('+')
              .reduce((acc, curr) => acc + parseFloat(curr), 0);
        if (calculatedValue !== null && column.decimalPlaces) {
          calculatedValue = parseFloat(calculatedValue.toFixed(column.decimalPlaces));
        }
      }
      break;
    }

    default:
      calculatedValue = cellValue.value;
  }

  return calculatedValue;
}

// Main calculation engine with dependency resolution
export function calculateSecondaryResult(
  template: ISecondaryTemplate,
  scores: ISecondaryResultScoreRow[],
  classScores: ISecondaryStudentResult[] = [],
  studentId: string
): ISecondaryResultScoreRow[] {
  const calculationOrder = getCalculationOrder(template.columns);

  const calculatedScores = scores.map(scoreRow => {
    // Value cache for dependent columns
    const valueCache = new Map<string, number | null>();

    // Pre-populate cache with input values
    scoreRow.values.forEach(val => {
      const col = template.columns.find(c => c.id === val.columnId);
      if (col && !col.isCalculated) {
        const numVal = typeof val.value === 'number' ? val.value : parseFloat(val.value as string);
        valueCache.set(val.columnId, isNaN(numVal) ? null : numVal);
      }
    });

    // Calculate columns in dependency order
    const calculatedValues = calculationOrder.map(columnId => {
      const cellValue = scoreRow.values.find(v => v.columnId === columnId);
      const column = template.columns.find(col => col.id === columnId);

      if (!cellValue || !column) return null;

      // If not a calculated column, use cached value
      if (!column.isCalculated) {
        const val = cellValue.value;
        const numVal = typeof val === 'number' ? val : parseFloat(val as string);
        valueCache.set(columnId, isNaN(numVal) ? null : numVal);
        return { columnId, value: val };
      }

      // Calculate the cell and cache the result
      const calculatedValue = calculateCellValue(
        column,
        cellValue,
        scoreRow,
        valueCache,
        template,
        classScores,
        studentId
      );

      const numVal = typeof calculatedValue === 'number' ? calculatedValue : parseFloat(calculatedValue as string);
      valueCache.set(columnId, isNaN(numVal) ? null : numVal);

      return { columnId, value: calculatedValue };
    }).filter((v): v is ISecondaryResultColumnValue => v !== null);

    // Maintain original order in the result
    const orderedValues = scoreRow.values.map(originalVal => {
      const calculated = calculatedValues.find(v => v.columnId === originalVal.columnId);
      return calculated || originalVal;
    });

    return { subject: scoreRow.subject, values: orderedValues };
  });

  return calculatedScores;
}