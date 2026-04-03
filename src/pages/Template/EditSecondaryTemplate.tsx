import { useState } from "react";
import { ArrowLeft, Plus, Trash2, Edit2, X, ChevronUp, ChevronDown } from "lucide-react";
import type { IColumnConfig } from "../../types/secondaryTemplateTypes";

function EditSecondaryTemplate() {
  const [templateName, setTemplateName] = useState("");
  const [term, setTerm] = useState("");
  const [session, setSession] = useState("");
  const [isAddColumnModalOpen, setIsAddColumnModalOpen] = useState(false);
  const [newColumnName, setNewColumnName] = useState("");
  const [columns, setColumns] = useState<IColumnConfig[]>(() => [
    {
      id: "subject",
      name: "Subject",
      type: "subject",
      displayName: "Subject",
      description: "Subject name getting from clas subjects (Fixed)",
      width: 200,
      order: 0,
      isEditable: false,
      isCalculated: false,
      showInPrint: true,
      sortable: true,
      metadata: { fixed: true },
    },
    {
      id: "assignment",
      name: "Assignment",
      type: "custom",
      displayName: "Assignment",
      description: "Student assignment  score",
      width: 120,
      order: 1,
      isEditable: true,
      isCalculated: false,
      inputType: "number",
      min: 0,
      max: 20,
      decimalPlaces: 2,
      showInPrint: true,
      sortable: true,
    },
    {
      id: "test",
      name: "Test",
      type: "custom",
      displayName: "Test",
      description: "Student test score",
      width: 120,
      order: 2,
      isEditable: true,
      isCalculated: false,
      inputType: "number",
      min: 0,
      max: 20,
      decimalPlaces: 2,
      showInPrint: true,
      sortable: true,
    },
    {
      id: "exam",
      name: "Exam",
      type: "custom",
      displayName: "Exam",
      description: "Student exam score",
      width: 120,
      order: 3,
      isEditable: true,
      isCalculated: false,
      inputType: "number",
      min: 0,
      max: 60,
      decimalPlaces: 2,
      showInPrint: true,
      sortable: true,
    },
    {
      id: "total",
      name: "Total",
      type: "aggregate",
      displayName: "Total",
      description: "Total score",
      width: 120,
      order: 4,
      isEditable: false,
      isCalculated: true,
      formula: "assignment + test + exam",
      showInPrint: true,
      sortable: true,
    },
    {
      id: "percentage",
      name: "Percentage",
      type: "percentage",
      displayName: "Percentage",
      description: "Percentage score",
      width: 120,
      order: 5,
      isEditable: false,
      isCalculated: true,
      formula: "(total / 100) * 100",
      decimalPlaces: 2,
      showInPrint: true,
      sortable: true,
    },
    {
      id: "grade",
      name: "Grade",
      type: "grade",
      displayName: "Grade",
      description: "Letter grade",
      width: 100,
      order: 6,
      isEditable: false,
      isCalculated: true,
      showInPrint: true,
      sortable: true,
    },
  ]);

  const [editingColumn, setEditingColumn] = useState<IColumnConfig | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Get fixed column IDs
  const fixedColumnIds = new Set(
    columns
      .filter((col) => col.metadata?.fixed)
      .map((col) => col.id)
  );

  const normalizeColumnId = (name: string) => {
    const baseId = name
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_]/g, "");

    let id = baseId || `col_${Date.now()}`;
    let counter = 1;
    while (columns.some((col) => col.id === id)) {
      id = `${baseId}_${counter}`;
      counter += 1;
    }

    return id;
  };

  const handleAddColumn = () => {
    setNewColumnName("");
    setIsAddColumnModalOpen(true);
  };

  const handleConfirmAddColumn = () => {
    const inputName = newColumnName?.trim();
    if (!inputName) {
      return;
    }

    const normalizedId = normalizeColumnId(inputName);
    const newColumn: IColumnConfig = {
      id: normalizedId,
      name: inputName,
      type: "custom",
      displayName: inputName,
      description: "",
      width: 120,
      order: columns.length,
      isEditable: true,
      isCalculated: false,
      inputType: "number",
      min: 0,
      max: 100,
      decimalPlaces: 2,
      showInPrint: true,
      sortable: true,
    };
    setColumns([...columns, newColumn]);
    setIsAddColumnModalOpen(false);
    setNewColumnName("");
  };

  const handleCancelAddColumn = () => {
    setIsAddColumnModalOpen(false);
    setNewColumnName("");
  };

  const handleDeleteColumn = (columnId: string) => {
    if (fixedColumnIds.has(columnId)) {
      alert("Cannot delete fixed column");
      return;
    }
    setColumns(columns.filter((col) => col.id !== columnId));
  };

  const handleEditColumn = (column: IColumnConfig) => {
    setEditingColumn({ ...column });
    setIsModalOpen(true);
  };

  const handleSaveEditedColumn = () => {
    if (editingColumn) {
      setColumns(
        columns.map((col) =>
          col.id === editingColumn.id ? editingColumn : col
        )
      );
      console.log("Saved column configuration:", editingColumn);
      setIsModalOpen(false);
      setEditingColumn(null);
    }
  };

  const availableTermKeys = [
    "first_term",
    "second_term",
    "third_term"
  ];

  const termColumnAliases = columns
    .filter((col) => col.id !== "subject")
    .map((col) => col.id);

  const getTermReferenceTokens = () =>
    availableTermKeys.flatMap((termKey) =>
      termColumnAliases.map((colId) => `${termKey}_${colId}`)
    );

  const evaluationHelp = {
    description: [
      "- Use column references as: columnId (e.g., classwork, exam)",
      "- Use term-based references as: first_term_total, second_term_total",
      "- Use class-wide functions: Rank(classscores.total), Average(classscores.total)",
      "- Combine: (first_term_total + second_term_total) / 2",
      "- For position ranking: Rank(classscores.total, 'desc')",
    ],
    functions: ["Rank", "Average", "Max", "Min"],
  };

  const handleMoveColumn = (columnId: string, direction: "up" | "down") => {
    const sortedColumns = [...columns].sort((a, b) => a.order - b.order);
    const currentIndex = sortedColumns.findIndex((col) => col.id === columnId);

    if (
      (direction === "up" && currentIndex === 0) ||
      (direction === "down" && currentIndex === sortedColumns.length - 1)
    ) {
      return;
    }

    const newIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    [sortedColumns[currentIndex].order, sortedColumns[newIndex].order] = [
      sortedColumns[newIndex].order,
      sortedColumns[currentIndex].order,
    ];

    setColumns(sortedColumns);
  };

  const handleSaveTemplate = () => {
    const payload = {
      templateName,
      term,
      session,
      columns: columns.sort((a, b) => a.order - b.order),
    };
    console.log("Saving template:", payload);
    // Add your API call here
  };

  return (
    <section className="p-4 md:p-6 h-[90vh] overflow-y-auto bg-(--bg-light)">
      {/* Back Button */}
      <button
        onClick={() => window.history.back()}
        className="flex cursor-pointer items-center gap-2 text-(--text-gray) hover:text-(--text-dark) mb-4 transition-colors"
      >
        <ArrowLeft size={18} />
        Back to Templates
      </button>

      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold text-(--text-dark) mb-4">
          Edit Secondary Template
        </h1>
        <p className="text-(--text-gray) mb-6">
          Customize the secondary template to fit your specific requirements.
          Adjust the layout, add or remove sections, and tailor the design to
          best suit your needs.
        </p>

        {/* Template Details Section */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold text-(--text-dark) mb-4">
            Template Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-(--text-gray) mb-1">
                Template Name
              </label>
              <input
                type="text"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-(--primary) focus:border-(--primary)"
                placeholder="Enter template name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-(--text-gray) mb-1">
                Term
              </label>
              <select
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-(--primary) focus:border-(--primary)"
              >
                <option value="">Select term</option>
                <option value="first">First Term</option>
                <option value="second">Second Term</option>
                <option value="third">Third Term</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-(--text-gray) mb-1">
                Session
              </label>
              <select
                value={session}
                onChange={(e) => setSession(e.target.value)}
                className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-(--primary) focus:border-(--primary)"
              >
                <option value="">Select session</option>
                <option value="2023/2024">2023/2024</option>
                <option value="2024/2025">2024/2025</option>
                <option value="2025/2026">2025/2026</option>
              </select>
            </div>
          </div>
        </div>

        {/* Score Entry Columns Management Section */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-(--text-dark)">
              Score Entry Columns
            </h2>
            <button
              onClick={handleAddColumn}
              className="flex items-center gap-2 bg-(--primary) text-white px-4 py-2 rounded-md hover:bg-(--primary-warm) transition-colors"
            >
              <Plus size={18} />
              Add Column
            </button>
          </div>

          {/* Columns Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-(--text-dark)">
                    #
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-(--text-dark)">
                    Name
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-(--text-dark)">
                    Type
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-(--text-dark)">
                    Display Name
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-(--text-dark)">
                    Input Type
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-(--text-dark)">
                    Width
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-(--text-dark)">
                    Calculated
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-(--text-dark)">
                    Order
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-(--text-dark)">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {columns
                  .sort((a, b) => a.order - b.order)
                  .map((column, index) => (
                    <tr key={column.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-(--text-gray)">
                        {index + 1}
                      </td>
                      <td className="px-4 py-3 text-sm text-(--text-dark) font-medium">
                        <div className="relative inline-block group">
                          <span className="cursor-help border-b border-dotted border-(--text-dark)">
                            {column.name}
                          </span>
                          {column.description && (
                            <div className="invisible group-hover:visible absolute bottom-full left-0 mb-2 bg-gray-800 text-white text-xs rounded py-2 px-3 whitespace-nowrap z-10 shadow-lg">
                              {column.description}
                              <div className="absolute top-full left-2 -mt-1 border-4 border-gray-800 border-t-gray-800 border-b-transparent border-x-transparent"></div>
                            </div>
                          )}
                        </div>
                        {fixedColumnIds.has(column.id) && (
                          <span className="ml-2 inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                            Fixed
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-(--text-gray)">
                        {column.type}
                      </td>
                      <td className="px-4 py-3 text-sm text-(--text-gray)">
                        {column.displayName}
                      </td>
                      <td className="px-4 py-3 text-sm text-center text-(--text-gray)">
                        {column.inputType || "-"}
                      </td>
                      <td className="px-4 py-3 text-sm text-center text-(--text-gray)">
                        {column.width}px
                      </td>
                      <td className="px-4 py-3 text-sm text-center text-(--text-gray)">
                        {column.isCalculated ? (
                          <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                            Yes
                          </span>
                        ) : (
                          <span className="text-(--text-gray)">No</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center space-x-1 flex justify-center items-center">
                        <button
                          onClick={() => handleMoveColumn(column.id, "up")}
                          disabled={index === 0}
                          className="text-(--primary) hover:text-(--primary-warm) disabled:text-gray-300 disabled:cursor-not-allowed transition-colors p-1"
                          title="Move up"
                        >
                          <ChevronUp size={16} />
                        </button>
                        <button
                          onClick={() => handleMoveColumn(column.id, "down")}
                          disabled={index === columns.length - 1}
                          className="text-(--primary) hover:text-(--primary-warm) disabled:text-gray-300 disabled:cursor-not-allowed transition-colors p-1"
                          title="Move down"
                        >
                          <ChevronDown size={16} />
                        </button>
                      </td>
                      <td className="px-4 py-3 text-center space-x-2 flex justify-center items-center">
                        <button
                          onClick={() => handleEditColumn(column)}
                          className="text-(--primary) hover:text-(--primary-warm) transition-colors p-1"
                          title="Edit column"
                        >
                          <Edit2 size={16} />
                        </button>
                        {!fixedColumnIds.has(column.id) && (
                          <button
                            onClick={() => handleDeleteColumn(column.id)}
                            className="text-red-500 hover:text-red-700 transition-colors p-1"
                            title="Delete column"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {columns.length === 0 && (
            <div className="text-center py-8 text-(--text-gray)">
              No columns configured. Add a column to get started.
            </div>
          )}
        </div>

        {/* Add Column Modal */}
        {isAddColumnModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <h3 className="text-lg font-semibold text-(--text-dark) mb-3">
                Add New Column
              </h3>
              <p className="text-sm text-(--text-gray) mb-4">
                Enter the column name to generate the column id automatically.
              </p>
              <input
                type="text"
                value={newColumnName}
                onChange={(e) => setNewColumnName(e.target.value)}
                className="w-full border border-gray-300 rounded-md p-2 mb-3 focus:ring-2 focus:ring-(--primary) focus:border-(--primary)"
                placeholder="e.g., Term Total"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={handleCancelAddColumn}
                  className="px-4 py-2 rounded-md border border-gray-300 text-(--text-gray) hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmAddColumn}
                  className="px-4 py-2 rounded-md bg-(--primary) text-white hover:bg-(--primary-warm)"
                >
                  Add Column
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Save Button */}
        <div className="mt-6 flex justify-end">
          <button
            onClick={handleSaveTemplate}
            className="bg-(--primary) text-white px-6 py-2 rounded-md hover:bg-(--primary-warm) transition-colors font-medium"
          >
            Save Changes
          </button>
        </div>
      </div>

      {/* Edit Column Modal */}
      {isModalOpen && editingColumn && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-(--text-dark)">
                Edit Column: {editingColumn.name}
              </h3>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingColumn(null);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-(--text-gray) mb-1">
                  Column Name
                </label>
                <input
                  type="text"
                  value={editingColumn.name}
                  onChange={(e) =>
                    setEditingColumn({ ...editingColumn, name: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-(--primary) focus:border-(--primary)"
                  disabled={fixedColumnIds.has(editingColumn.id)}
                />
              </div>

              {/* Display Name */}
              <div>
                <label className="block text-sm font-medium text-(--text-gray) mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={editingColumn.displayName}
                  onChange={(e) =>
                    setEditingColumn({
                      ...editingColumn,
                      displayName: e.target.value,
                    })
                  }
                  className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-(--primary) focus:border-(--primary)"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-(--text-gray) mb-1">
                  Description
                </label>
                <textarea
                  value={editingColumn.description || ""}
                  onChange={(e) =>
                    setEditingColumn({
                      ...editingColumn,
                      description: e.target.value,
                    })
                  }
                  className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-(--primary) focus:border-(--primary) resize-none"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Column Type */}
                <div>
                  <label className="block text-sm font-medium text-(--text-gray) mb-1">
                    Column Type
                  </label>
                  <select
                    value={editingColumn.type}
                    onChange={(e) =>
                      setEditingColumn({
                        ...editingColumn,
                        type: e.target.value as any,
                        isCalculated: e.target.value === "formula" || editingColumn.isCalculated,
                      })
                    }
                    className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-(--primary) focus:border-(--primary)"
                    disabled={fixedColumnIds.has(editingColumn.id)}
                  >
                    <option value="subject">Subject</option>
                    <option value="position">Position</option>
                    <option value="classAverage">Class Average</option>
                    <option value="aggregate">Aggregate</option>
                    <option value="percentage">Percentage</option>
                    <option value="grade">Grade</option>
                    <option value="ranking">Ranking</option>
                    <option value="subjectRanking">Subject Ranking</option>
                    <option value="term">Term</option>
                    <option value="custom">Custom</option>
                    <option value="formula">Formula</option>
                  </select>
                </div>

                {/* Input Type */}
                <div>
                  <label className="block text-sm font-medium text-(--text-gray) mb-1">
                    Input Type
                  </label>
                  <select
                    value={editingColumn.inputType || ""}
                    onChange={(e) =>
                      setEditingColumn({
                        ...editingColumn,
                        inputType: (e.target.value as any) || undefined,
                      })
                    }
                    className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-(--primary) focus:border-(--primary)"
                  >
                    <option value="">None</option>
                    <option value="number">Number</option>
                    <option value="text">Text</option>
                    <option value="select">Select</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Width */}
                <div>
                  <label className="block text-sm font-medium text-(--text-gray) mb-1">
                    Width (px)
                  </label>
                  <input
                    type="number"
                    value={editingColumn.width || 120}
                    onChange={(e) =>
                      setEditingColumn({
                        ...editingColumn,
                        width: parseInt(e.target.value),
                      })
                    }
                    className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-(--primary) focus:border-(--primary)"
                    min="50"
                    max="500"
                  />
                </div>

                {/* Decimal Places */}
                <div>
                  <label className="block text-sm font-medium text-(--text-gray) mb-1">
                    Decimal Places
                  </label>
                  <input
                    type="number"
                    value={editingColumn.decimalPlaces || 0}
                    onChange={(e) =>
                      setEditingColumn({
                        ...editingColumn,
                        decimalPlaces: parseInt(e.target.value),
                      })
                    }
                    className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-(--primary) focus:border-(--primary)"
                    min="0"
                    max="5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Min Value */}
                <div>
                  <label className="block text-sm font-medium text-(--text-gray) mb-1">
                    Min Value
                  </label>
                  <input
                    type="number"
                    value={editingColumn.min ?? ""}
                    onChange={(e) =>
                      setEditingColumn({
                        ...editingColumn,
                        min: e.target.value ? parseInt(e.target.value) : undefined,
                      })
                    }
                    className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-(--primary) focus:border-(--primary)"
                  />
                </div>

                {/* Max Value */}
                <div>
                  <label className="block text-sm font-medium text-(--text-gray) mb-1">
                    Max Value
                  </label>
                  <input
                    type="number"
                    value={editingColumn.max ?? ""}
                    onChange={(e) =>
                      setEditingColumn({
                        ...editingColumn,
                        max: e.target.value ? parseInt(e.target.value) : undefined,
                      })
                    }
                    className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-(--primary) focus:border-(--primary)"
                  />
                </div>
              </div>

              {/* Formula */}
              {(editingColumn.isCalculated || editingColumn.type === "formula") && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-(--text-gray) mb-1">
                      Formula
                    </label>
                    <input
                      type="text"
                      value={editingColumn.formula || ""}
                      onChange={(e) =>
                        setEditingColumn({
                          ...editingColumn,
                          formula: e.target.value,
                        })
                      }
                      className="w-full border border-gray-300 rounded-md p-2 focus:ring-2 focus:ring-(--primary) focus:border-(--primary) text-sm"
                      placeholder="e.g., classwork + test + exam"
                    />
                    <p className="text-xs text-(--text-gray) mt-1">
                      Use column IDs to reference other columns. Examples: <code>classwork + test</code>, <code>(first_term_total + second_term_total)/2</code>
                    </p>
                  </div>

                  {/* Available Columns Reference */}
                  <div className="bg-gray-50 p-3 rounded-md">
                    <label className="block text-sm font-medium text-(--text-gray) mb-2">
                      Available Columns for Reference:
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {columns
                        .filter((col) => col.id !== editingColumn.id)
                        .map((col) => (
                          <button
                            key={col.id}
                            type="button"
                            onClick={() => {
                              const currentFormula = editingColumn.formula || "";
                              const newFormula = currentFormula
                                ? `${currentFormula} ${col.id}`
                                : col.id;
                              setEditingColumn({
                                ...editingColumn,
                                formula: newFormula,
                              });
                            }}
                            className="inline-flex items-center px-2 py-1 bg-white border border-gray-300 rounded text-xs text-(--text-dark) hover:bg-(--primary) hover:text-white hover:border-(--primary) transition-colors"
                            title={`Click to add "${col.id}" to formula`}
                          >
                            {col.id}
                          </button>
                        ))}
                    </div>
                    <p className="text-xs text-(--text-gray) mt-2">
                      Click on column IDs above to add them to your formula, or type manually.
                    </p>

                    <div className="mt-3 border-t border-gray-200 pt-3">
                      <label className="block text-sm font-medium text-(--text-gray) mb-2">
                        Term Aggregation Tokens
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-(--text-gray)">
                        {getTermReferenceTokens().map((token) => (
                          <button
                            key={token}
                            type="button"
                            onClick={() => {
                              const currentFormula = editingColumn.formula || "";
                              const newFormula = currentFormula ? `${currentFormula} ${token}` : token;
                              setEditingColumn({
                                ...editingColumn,
                                formula: newFormula,
                              });
                            }}
                            className="text-left px-2 py-1 bg-white border border-gray-300 rounded hover:bg-(--primary) hover:text-white transition-colors"
                          >
                            {token}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-3 border-t border-gray-200 pt-3">
                      <label className="block text-sm font-medium text-(--text-gray) mb-2">
                        Class-level functions
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {evaluationHelp.functions.map((fn) => (
                          <button
                            key={fn}
                            type="button"
                            onClick={() => {
                              const currentFormula = editingColumn.formula || "";
                              const snippet = `${fn}(classscores.total)`;
                              const newFormula = currentFormula ? `${currentFormula} ${snippet}` : snippet;
                              setEditingColumn({
                                ...editingColumn,
                                formula: newFormula,
                              });
                            }}
                            className="text-xs px-2 py-1 bg-white border border-gray-300 rounded hover:bg-(--primary) hover:text-white transition-colors"
                          >
                            {fn}(classscores.total)
                          </button>
                        ))}
                      </div>
                    </div>

                    <p className="text-xs text-(--text-gray) mt-2">
                      Example formula combinations:
                    </p>
                    <ul className="text-xs text-(--text-gray) list-disc list-inside">
                      <li>(first_term_total + second_term_total) / 2</li>
                      <li>Rank(classscores.total)</li>
                      <li>Average(classscores.total) + 5</li>
                      <li>classwork * 0.4 + exam * 0.6</li>
                    </ul>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-4">
                {/* Show in Print */}
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="showInPrint"
                    checked={editingColumn.showInPrint}
                    onChange={(e) =>
                      setEditingColumn({
                        ...editingColumn,
                        showInPrint: e.target.checked,
                      })
                    }
                    className="w-4 h-4 rounded border-gray-300"
                  />
                  <label
                    htmlFor="showInPrint"
                    className="ml-2 text-sm text-(--text-gray)"
                  >
                    Show in Print
                  </label>
                </div>

                {/* Sortable */}
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="sortable"
                    checked={editingColumn.sortable}
                    onChange={(e) =>
                      setEditingColumn({
                        ...editingColumn,
                        sortable: e.target.checked,
                      })
                    }
                    className="w-4 h-4 rounded border-gray-300"
                  />
                  <label
                    htmlFor="sortable"
                    className="ml-2 text-sm text-(--text-gray)"
                  >
                    Sortable
                  </label>
                </div>

                {/* Editable */}
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isEditable"
                    checked={editingColumn.isEditable}
                    onChange={(e) =>
                      setEditingColumn({
                        ...editingColumn,
                        isEditable: e.target.checked,
                      })
                    }
                    className="w-4 h-4 rounded border-gray-300"
                    disabled={fixedColumnIds.has(editingColumn.id)}
                  />
                  <label
                    htmlFor="isEditable"
                    className="ml-2 text-sm text-(--text-gray)"
                  >
                    Editable
                  </label>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end gap-2 p-6 border-t border-gray-200 bg-gray-50">
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingColumn(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-md text-(--text-gray) hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEditedColumn}
                className="px-4 py-2 bg-(--primary) text-white rounded-md hover:bg-(--primary-warm) transition-colors"
              >
                Save Column
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default EditSecondaryTemplate;