import {
  Document,
  Page,
  View,
  Text,
  StyleSheet,
  Image,
} from "@react-pdf/renderer";
import type { ISchool, StudentClassRef, StudentResponse } from "../../types/TypeChecks";
import type { ISecondaryStudentResultPopulated, ISecondaryTemplate } from "../../types/secondaryTemplateTypes";



interface ISecondaryPDFTemplateProps {
  student: StudentResponse;
  result: ISecondaryStudentResultPopulated;
  studentClass: StudentClassRef;
  schoolInfo: ISchool;
  template: ISecondaryTemplate;
  media?: {
    teacherSignature?: string;
    schoolSignature?: string;
  };
}

const calculateAge = (dob: string) => {
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }
  return age;
};

const formatLabel = (key: string) => {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
};

const SecondaryPDFTemplate = ({ student, studentClass, result, schoolInfo, template, media }: ISecondaryPDFTemplateProps) => {
  // PDF Styles
  const styles = StyleSheet.create({
    page: {
      padding: 30,
      backgroundColor: "#FFFFFF",
      fontSize: 10,
      fontFamily: "Helvetica",
    },

    // School Header
    schoolHeader: {
      marginBottom: 15,
      borderBottom: `2pt solid ${schoolInfo.accentColor || "#1e3a8a"}`,
      paddingBottom: 10,
    },
    schoolHeaderContent: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 8,
    },
    schoolLogo: {
      width: 50,
      height: 50,
      marginRight: 15,
    },
    schoolTextContainer: {
      flex: 1,
      alignItems: "center",
    },
    schoolName: {
      fontSize: 16,
      fontFamily: "Helvetica-Bold",
      color: "#1e3a8a",
      marginBottom: 3,
      textAlign: "center",
    },
    schoolAddress: {
      fontSize: 8,
      color: "#475569",
      textAlign: "center",
    },

    // Title Section
    titleSection: {
      textAlign: "center",
      marginBottom: 12,
      paddingVertical: 8,
      backgroundColor: `${schoolInfo.accentColor || "#1e3a8a"}`,
      borderRadius: 3,
    },
    mainTitle: {
      fontSize: 13,
      fontFamily: "Helvetica-Bold",
      color: "white",
      marginBottom: 2,
    },
    subTitle: {
      fontSize: 9,
      fontFamily: "Helvetica-Bold",
      color: "#dbeafe",
    },

    // Student Info Box
    studentInfoBox: {
      border: "1.5pt solid #cbd5e1",
      padding: 12,
      marginBottom: 12,
      backgroundColor: "#f8fafc",
      borderRadius: 3,
    },
    studentInfoRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 4,
    },
    infoLabel: {
      fontFamily: "Helvetica-Bold",
      fontSize: 9,
      color: `${schoolInfo.accentColor || "#1e3a8a"}`,
      width: "40%",
    },
    infoValue: {
      fontSize: 9,
      color: "#334155",
      width: "60%",
    },

    // Section Header
    sectionHeader: {
      backgroundColor: "#3b82f6",
      color: "white",
      padding: 6,
      textAlign: "center",
      fontFamily: "Helvetica-Bold",
      fontSize: 11,
      marginTop: 12,
      marginBottom: 8,
      borderRadius: 2,
    },

    // Primary Table Styles
    primaryTableHeader: {
      flexDirection: "row",
      backgroundColor: "#dbeafe",
      borderTop: "1.5pt solid #1e3a8a",
      borderBottom: "1.5pt solid #1e3a8a",
      paddingVertical: 6,
      paddingHorizontal: 0,
      alignItems: "center",
    },
    primaryHeaderText: {
      fontFamily: "Helvetica-Bold",
      fontSize: 8,
      color: "#1e3a8a",
      textAlign: "center",
    },
    subjectNameCol: { width: "22%", textAlign: "left" },
    midtermCol: { width: "13%", textAlign: "center" },
    classworkCol: { width: "13%", textAlign: "center" },
    homeworkCol: { width: "13%", textAlign: "center" },
    examCol: { width: "13%", textAlign: "center" },
    totalCol: { width: "13%", textAlign: "center" },
    gradeCol: { width: "13%", textAlign: "center" },

    // Primary Table Row
    primaryTableRow: {
      flexDirection: "row",
      borderBottom: "0.5pt solid #e5e7eb",
      paddingVertical: 4,
      paddingHorizontal: 0,
      backgroundColor: "#ffffff",
      alignItems: "center",
    },
    primaryTableRowAlt: {
      flexDirection: "row",
      borderBottom: "0.5pt solid #e5e7eb",
      paddingVertical: 4,
      paddingHorizontal: 0,
      backgroundColor: "#f8fafc",
      alignItems: "center",
    },
    primaryCellText: {
      fontSize: 8,
      color: "#334155",
      textAlign: "left",
    },
    primaryScoreText: {
      fontSize: 8,
      fontFamily: "Helvetica-Bold",
      color: "#1e3a8a",
      textAlign: "center",
    },

    // Skills Section
    skillsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      marginBottom: 8,
    },
    skillItem: {
      width: "100%",
      flexDirection: "row",
      justifyContent: "space-between",
      border: "1pt solid #e5e7eb",
      padding: 5,
      marginBottom: 4,
      marginRight: "2%",
      borderRadius: 2,
    },
    skillName: {
      fontSize: 8,
      color: "#334155",
    },
    skillGrade: {
      fontSize: 8,
      fontFamily: "Helvetica-Bold",
      color: "#1e3a8a",
    },

    // Attendance Section
    attendanceBox: {
      flexDirection: "row",
      justifyContent: "space-around",
      border: "1pt solid #cbd5e1",
      padding: 10,
      marginBottom: 12,
      borderRadius: 3,
      backgroundColor: "#f8fafc",
    },
    attendanceItem: {
      alignItems: "center",
    },
    attendanceLabel: {
      fontSize: 8,
      color: "#64748b",
      marginBottom: 2,
    },
    attendanceValue: {
      fontSize: 12,
      fontFamily: "Helvetica-Bold",
      color: "#1e3a8a",
    },

    // Summary Box
    summaryBox: {
      border: "1.5pt solid #f59e0b",
      backgroundColor: "#fef3c7",
      padding: 10,
      marginBottom: 12,
      borderRadius: 3,
    },
    summaryRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 4,
    },
    summaryLabel: {
      fontFamily: "Helvetica-Bold",
      fontSize: 10,
      color: "#92400e",
    },
    summaryValue: {
      fontFamily: "Helvetica-Bold",
      fontSize: 10,
      color: "#b45309",
    },

    // Regular Template Styles
    tableHeader: {
      flexDirection: "row",
      backgroundColor: "#dbeafe",
      borderTop: "1.5pt solid #1e3a8a",
      borderBottom: "1.5pt solid #1e3a8a",
      paddingVertical: 6,
      paddingHorizontal: 10,
    },
    tableHeaderText: {
      fontFamily: "Helvetica-Bold",
      fontSize: 9,
      color: "#1e3a8a",
    },
    subjectColumn: {
      width: "70%",
    },
    scoreColumn: {
      width: "30%",
      textAlign: "center",
    },
    categoryHeader: {
      backgroundColor: "#3b82f6",
      color: "white",
      padding: 6,
      marginTop: 8,
      marginBottom: 0,
      fontFamily: "Helvetica-Bold",
      fontSize: 9.5,
      paddingLeft: 10,
    },
    itemRow: {
      flexDirection: "row",
      borderBottom: "0.5pt solid #e5e7eb",
      paddingVertical: 5,
      paddingHorizontal: 10,
      backgroundColor: "#ffffff",
    },
    itemRowAlt: {
      flexDirection: "row",
      borderBottom: "0.5pt solid #e5e7eb",
      paddingVertical: 5,
      paddingHorizontal: 10,
      backgroundColor: "#f8fafc",
    },
    itemText: {
      fontSize: 9,
      color: "#334155",
    },
    scoreText: {
      fontSize: 9,
      fontFamily: "Helvetica-Bold",
      color: "#1e3a8a",
    },

    // Grading Scale
    gradingSection: {
      marginTop: 12,
      marginBottom: 12,
      border: "1pt solid #cbd5e1",
      borderRadius: 3,
      padding: 10,
      backgroundColor: "#f8fafc",
    },
    gradingSectionTitle: {
      fontFamily: "Helvetica-Bold",
      fontSize: 10,
      color: "#1e3a8a",
      marginBottom: 6,
      textAlign: "center",
    },
    gradingGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-around",
    },
    gradingItem: {
      width: "18%",
      border: "1pt solid #cbd5e1",
      borderRadius: 2,
      padding: 4,
      marginBottom: 4,
      backgroundColor: "white",
      alignItems: "center",
    },
    gradingGrade: {
      fontFamily: "Helvetica-Bold",
      fontSize: 11,
      color: "#1e3a8a",
      marginBottom: 2,
    },
    gradingRange: {
      fontSize: 7,
      color: "#64748b",
    },

    // Comments
    commentBox: {
      border: "1pt solid #cbd5e1",
      padding: 10,
      marginBottom: 8,
      borderRadius: 3,
      backgroundColor: "#f8fafc",
    },
    commentTitle: {
      fontFamily: "Helvetica-Bold",
      fontSize: 9,
      marginBottom: 5,
      color: "#1e3a8a",
      textDecoration: "underline",
    },
    commentText: {
      fontSize: 9,
      lineHeight: 1.5,
      color: "#334155",
    },

    // Footer
    footer: {
      marginTop: 15,
      paddingTop: 12,
      borderTop: "1.5pt solid #cbd5e1",
    },
    signatureRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 10,
    },
    signatureBox: {
      width: "45%",
    },
    signatureLabel: {
      fontSize: 8,
      fontFamily: "Helvetica-Bold",
      marginBottom: 3,
      color: "#475569",
    },
    signatureLine: {
      borderBottom: "1pt solid #64748b",
      marginTop: 18,
    },
    signatureName: {
      fontSize: 7,
      marginTop: 3,
      color: "#64748b",
      fontStyle: "italic",
    },
    dateText: {
      fontSize: 8,
      textAlign: "center",
      marginTop: 8,
      color: "#64748b",
    },
  });

  const templateColumns = template.columns.map(col => col.id);
  //[subjectName, columnvalues]
  const resultsRows = result.scores.map(scoreRow => {
    const subject = scoreRow.subject;
    const values = templateColumns.filter(col => col !== "subjects").map(colId => {
      const colValue = scoreRow.values.find(v => v.columnId === colId)?.value;
      return colValue !== undefined ? colValue : "";
    });
    return [subject, ...values].filter((v) => v !== "");
  });

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* School Header */}
        {/* <View style={styles.schoolHeader}>
          <View style={styles.schoolHeaderContent}>
            {schoolInfo.logoUrl && (
              <Image src={schoolInfo.logoUrl} style={styles.schoolLogo} />
            )}
            <View style={styles.schoolTextContainer}>
              <Text style={styles.schoolName}>{schoolInfo.name}</Text>
              <Text style={styles.schoolAddress}>{schoolInfo.address}</Text>
            </View>

          </View>
        </View> */}
        <View
          style={{
            flexDirection: "row",
            gap: "8px",
            justifyContent: "space-between",
            // alignItems: "flex-start",
            borderBottom: "1px solid #000000",
            paddingBottom: "8px",
            marginBottom: "8px",
            ...styles.schoolTextContainer
          }}
        >
          <View style={{ width: "100px", height: "100px" }}>
            <Image
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
              }}
              src={schoolInfo.logoUrl}
            />
          </View>
          <View
            style={{
              flexGrow: 1,
              textAlign: "center",
              paddingTop: "10px",
            }}
          >
            <Text
              style={{
                // fontSize: "14px",
                fontWeight: "bold",
                textTransform: "uppercase",
                ...styles.schoolName
              }}
            >
              {schoolInfo.name}
            </Text>
            <Text style={{ fontSize: "10px", marginTop: "2px" }}>
              {schoolInfo.address}
            </Text>
            {/* <Text
                    style={{
                      fontSize: "12px",
                      marginTop: "8px",
                      fontWeight: "bold",
                    }}
                  >
                    STUDENT'S REPORT CARD
                  </Text> */}
            {/* <Text style={{ fontSize: "10px", marginTop: "2px" }}>
                    <Text style={{ fontWeight: "bold" }}>SESSION:</Text>{" "}
                    {currentSession} |{" "}
                    <Text style={{ fontWeight: "bold" }}>TERM:</Text>{" "}
                    {currentTerm}
                  </Text> */}
          </View>
          <View
            style={{
              width: "90px",
              height: "100px",
              border: "1px solid gray",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {student.profilePhoto ? (
              <Image
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                }}
                src={student.profilePhoto}
              />
            ) : (
              <Text style={{ fontSize: "8px", color: "gray" }}>
                Passport
              </Text>
            )}
          </View>
        </View>

        {/* Title */}
        <View style={styles.titleSection}>
          <Text style={styles.mainTitle}>
            SECONDARY ASSESSMENT REPORT
          </Text>
          <Text style={styles.subTitle}>
            {template?.term} - {template?.session} ACADEMIC SESSION
          </Text>
        </View>

        {/* Student Info */}
        <View style={styles.studentInfoBox}>
          <View style={styles.studentInfoRow}>
            <Text style={styles.infoLabel}>Student Name:</Text>
            <Text style={styles.infoValue}>{student?.name}</Text>
          </View>
          <View style={styles.studentInfoRow}>
            <Text style={styles.infoLabel}>Class:</Text>
            <Text style={styles.infoValue}>
              {studentClass?.name} - {studentClass?.section}
            </Text>
          </View>
          <View style={styles.studentInfoRow}>
            <Text style={styles.infoLabel}>Age:</Text>
            <Text style={styles.infoValue}>
              {calculateAge(student?.dateOfBirth ?? "")} years
            </Text>
          </View>
          <View style={styles.studentInfoRow}>
            <Text style={styles.infoLabel}>Gender:</Text>
            <Text style={styles.infoValue}>{student?.gender}</Text>
          </View>
          <View style={styles.studentInfoRow}>
            <Text style={styles.infoLabel}>Student ID:</Text>
            <Text style={styles.infoValue}>{student?.studentId}</Text>
          </View>
          <View style={styles.studentInfoRow}>
            <Text style={styles.infoLabel}>Class Teacher:</Text>
            {/* <Text style={styles.infoValue}>{teacher?.name}</Text> */}
          </View>
        </View>
        {/* Subjects Table */}
        <View style={styles.sectionHeader}>
          <Text>ACADEMIC PERFORMANCE</Text>
        </View>

        <View style={styles.primaryTableHeader}>
          {template.columns.map((col) => {
            const colWidth = col.width ? (typeof col.width === 'number' ? `${col.width}%` : col.width) : (col.id === "subject" ? "22%" : "13%");
            return (
              <Text
                style={[
                  styles.primaryHeaderText,
                  { width: colWidth },
                  { textAlign: col.id === "subject" ? "left" : "center" },
                ]}
                key={col.id}
              >
                {col.displayName}
              </Text>
            );
          })}
        </View>
        {resultsRows.map((scoreRow, idx) => {
          const isEven = idx % 2 === 0;
          return (
            <View
              key={idx}
              style={
                isEven
                  ? styles.primaryTableRow
                  : styles.primaryTableRowAlt
              }
            >
              {scoreRow.map((value, i) => {
                const column = template.columns[i];
                const isFirstCol = i === 0;
                const colWidth = column?.width ? (typeof column.width === 'number' ? `${column.width}%` : column.width) : (isFirstCol ? "22%" : "13%");
                return (
                  <Text
                    style={[
                      isFirstCol ? styles.primaryCellText : styles.primaryScoreText,
                      { width: colWidth },
                      { textAlign: isFirstCol ? "left" : "center" },
                      // {backgroundColor:"red"}
                    ]}
                    key={i}
                  >
                    {value}
                  </Text>
                );
              })}
            </View>
          );
        })}

        <View style={styles.summaryBox}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Subjects:</Text>
            <Text style={styles.summaryValue}>
              {resultsRows.length}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Score:</Text>
            <Text style={styles.summaryValue}>
              {resultsRows.reduce((sum, row) => {
                const totalColIndex = template.columns.findIndex(col => col.id === "total");
                const score = row[totalColIndex] as number;
                return sum + (typeof score === "number" ? score : 0);
              }, 0)}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Average:</Text>
            <Text style={styles.summaryValue}>
              {resultsRows.length > 0 ? (resultsRows.reduce((sum, row) => {
                const totalColIndex = template.columns.findIndex(col => col.id === "total");
                const score = row[totalColIndex] as number;
                return sum + (typeof score === "number" ? score : 0);
              }, 0) / resultsRows.length).toFixed(2) : "0.00"}
            </Text>
          </View>
        </View>

        <View
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 8,
            width: "100%",
          }}
        >
          <View
            style={{
              width: "48%",
            }}
          >
            {/* Behavioural Skills */}
            {Object.keys(result.behaviouralSkills).length > 0 && (
              <>
                <View style={styles.sectionHeader}>
                  <Text>BEHAVIOURAL SKILLS</Text>
                </View>
                <View style={styles.skillsGrid}>
                  {result.behaviouralSkills.map(
                    (skill, id) => (
                      <View key={id} style={styles.skillItem}>
                        <Text style={styles.skillName}>
                          {skill.skillId
                            .split("-")
                            .map(
                              (w) =>
                                w.charAt(0).toUpperCase() + w.slice(1)
                            )
                            .join(" ")}
                        </Text>
                        <Text style={styles.skillGrade}>
                          {skill.grade}
                        </Text>
                      </View>
                    )
                  )}
                </View>
              </>
            )}
          </View>

          <View
            style={{
              width: "48%",
            }}
          >
            {/* Psychomotor Skills */}
            {result.psychomotorSkills.length > 0 && (
              <>
                <View style={styles.sectionHeader}>
                  <Text>PSYCHOMOTOR SKILLS</Text>
                </View>
                <View style={styles.skillsGrid}>
                  {result.psychomotorSkills.map(
                    (skill, id) => (
                      <View key={id} style={styles.skillItem}>
                        <Text style={styles.skillName}>
                          {skill.skillId
                            .split("-")
                            .map(
                              (w) =>
                                w.charAt(0).toUpperCase() + w.slice(1)
                            )
                            .join(" ")}
                        </Text>
                        <Text style={styles.skillGrade}>
                          {skill.grade}
                        </Text>
                      </View>
                    )
                  )}
                </View>
              </>
            )}
          </View>
        </View>

        {/* Attendance */}
        {result.attendance.schoolOpen && (
          <>
            <View style={styles.sectionHeader}>
              <Text>ATTENDANCE RECORD</Text>
            </View>
            <View style={styles.attendanceBox}>
              <View style={styles.attendanceItem}>
                <Text style={styles.attendanceLabel}>School Days</Text>
                <Text style={styles.attendanceValue}>
                  {result.attendance.schoolOpen}
                </Text>
              </View>
              <View style={styles.attendanceItem}>
                <Text style={styles.attendanceLabel}>Present</Text>
                <Text style={styles.attendanceValue}>
                  {result.attendance.present}
                </Text>
              </View>
              <View style={styles.attendanceItem}>
                <Text style={styles.attendanceLabel}>Absent</Text>
                <Text style={styles.attendanceValue}>
                  {result.attendance.absent}
                </Text>
              </View>
            </View>
          </>
        )}


        {/* Grading Scale */}
        {Object.keys(template.gradingSystem).length > 0 && (
          <View style={styles.gradingSection}>
            <Text style={styles.gradingSectionTitle}>GRADING SCALE</Text>
            <View style={styles.gradingGrid}>
              {template.gradingSystem.map((grdsys, id) => (
                <View key={id} style={styles.gradingItem}>
                  <Text style={styles.gradingGrade}>{grdsys.score}</Text>
                  <Text style={styles.gradingRange}>
                    {grdsys.range} ({grdsys.GPA})
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Comments */}
        {Object.keys(result.comments).length > 0 && (
          <View>
            {Object.entries(result.comments).map(([key, value]) => (
              <View key={key} style={styles.commentBox}>
                <Text style={styles.commentTitle}>{formatLabel(key)}</Text>
                <Text style={styles.commentText}>
                  {(value as string) || "No comments provided."}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.signatureRow}>
            <View style={styles.signatureBox}>
              <Text style={styles.signatureLabel}>Teacher's Signature</Text>
              <Image
                source={{ uri: media?.teacherSignature }}
                style={{ width: 80, height: 40, marginTop: 5, objectFit: "contain" }}
              />
              <View style={styles.signatureLine} />
              {/* <Text style={styles.signatureName}>{teacher?.name}</Text> */}
            </View>
            <View style={styles.signatureBox}>
              <Text style={styles.signatureLabel}>
                Principal's Signature
              </Text>
              <Image
                source={{ uri: media?.schoolSignature }}
                style={{ width: 80, height: 40, marginTop: 5, objectFit: "contain" }}
              />
              <View style={styles.signatureLine} />
            </View>
          </View>
          <Text style={styles.dateText}>
            Date Issued:{" "}
            {new Date().toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </Text>
        </View>
      </Page>
    </Document >
  )
}

export default SecondaryPDFTemplate
