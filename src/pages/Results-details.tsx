import { useParams } from "react-router-dom";
import { useFetchReportCardMedia, useFetchStudentResult } from "../services/queries";
import {
  Document,
  Page,
  View,
  Text,
  StyleSheet,
  PDFViewer,
  Image,
} from "@react-pdf/renderer";
import type { ISchool } from "../types/TypeChecks";

interface SubjectScore {
  midterm: string;
  classwork: string;
  homework: string;
  exam: string;
  total: number;
  gpa: string;
}

interface CategoryItem {
  label: string;
  value: string;
}

interface Category {
  id: string;
  name: string;
  items: CategoryItem[];
}

const ResultDetails = () => {
  const { id, resultId } = useParams();
  const { data: resultDataQuery, isLoading } = useFetchStudentResult(
    id || "",
    resultId || ""
  );

  const { data:reportCardMedia, isLoading: isReportCardMediaLoading, } = useFetchReportCardMedia(id || "");


  if (isLoading || !resultDataQuery || isReportCardMediaLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    )
  };
  const resultData = resultDataQuery?.data;
  const parsedData = JSON.parse(resultData?.data || "{}");
  const student = resultData?.studentId;
  const template = resultData?.template;
  const teacher = resultData?.teacherId;
  const classInfo = resultData?.classId;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const schoolInfoRes = (resultData as any)?.schoolId as ISchool;
  const accentColor = schoolInfoRes.accentColor || "#1e3a8a";

  // Check template type
  const isPrimary = template?.templateType === "Primary";

  // Primary template data
  const subjects = parsedData?.subjects || {};
  const behaviouralSkills = parsedData?.behaviouralSkills || {};
  const psychomotorSkills = parsedData?.psychomotorSkills || {};
  const attendance = parsedData?.attendance || {};
  const comments = parsedData?.comments || {};

  // Regular template data (Midterm/Custom/Nursery)
  const categories: Category[] = parsedData?.categories || [];

  const gradingScale =
    template?.gradingScale || template?.structure.gradingSystem || {};


  // Calculate age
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

  // Calculate totals for Primary template
  const calculatePrimaryTotals = () => {
    const subjectArray: SubjectScore[] = Object.values(subjects);
    const total = subjectArray.reduce(
      (sum: number, sub) => sum + (sub.total || 0),
      0
    );
    const count = subjectArray.length;
    const average = count > 0 ? (total / count).toFixed(2) : "0.00";
    return { total, average, count };
  };

  // Format comment label
  const formatLabel = (key: string) => {
    return key
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  };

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
      borderBottom: `2pt solid ${accentColor}`,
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
      backgroundColor: `${accentColor}`,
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
      color: `${accentColor}`,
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
      paddingHorizontal: 8,
    },
    primaryHeaderText: {
      fontFamily: "Helvetica-Bold",
      fontSize: 8,
      color: "#1e3a8a",
    },
    subjectNameCol: { width: "22%" },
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
      paddingHorizontal: 8,
      backgroundColor: "#ffffff",
    },
    primaryTableRowAlt: {
      flexDirection: "row",
      borderBottom: "0.5pt solid #e5e7eb",
      paddingVertical: 4,
      paddingHorizontal: 8,
      backgroundColor: "#f8fafc",
    },
    primaryCellText: {
      fontSize: 8,
      color: "#334155",
    },
    primaryScoreText: {
      fontSize: 8,
      fontFamily: "Helvetica-Bold",
      color: "#1e3a8a",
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

  const primaryTotals = isPrimary ? calculatePrimaryTotals() : null;
  console.log("Parsed Result Data subjects:", subjects);
  return (
    <div className="w-full h-[90vh] overflow-y-auto">
      <button
        onClick={() => window.history.back()}
        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
      >
        Back
      </button>

      <PDFViewer width="100%" height="100%">
        <Document>
          <Page size="A4" style={styles.page}>
            {/* School Header */}
            {/* <View style={styles.schoolHeader}>
              <View style={styles.schoolHeaderContent}>
                {schoolInfoRes.logoUrl && (
                  <Image src={schoolInfoRes.logoUrl} style={styles.schoolLogo} />
                )}
                <View style={styles.schoolTextContainer}>
                  <Text style={styles.schoolName}>{schoolInfoRes.name}</Text>
                  <Text style={styles.schoolAddress}>{schoolInfoRes.address}</Text>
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
              src={schoolInfoRes.logoUrl}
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
              {schoolInfoRes.name}
            </Text>
            <Text style={{ fontSize: "10px", marginTop: "2px" }}>
              {schoolInfoRes.address}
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
            {student?.profilePhoto ? (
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
                {template?.templateName?.toUpperCase() || "ASSESSMENT REPORT"}
              </Text>
              <Text style={styles.subTitle}>
                {resultData?.term} - {resultData?.session} ACADEMIC SESSION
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
                  {classInfo?.name} - {classInfo?.section}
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
                <Text style={styles.infoValue}>{teacher?.name}</Text>
              </View>
            </View>

            {/* PRIMARY TEMPLATE RENDERING */}
            {isPrimary ? (
              <>
                {/* Subjects Table */}
                <View style={styles.sectionHeader}>
                  <Text>ACADEMIC PERFORMANCE</Text>
                </View>

                <View style={styles.primaryTableHeader}>
                  <Text
                    style={[styles.primaryHeaderText, styles.subjectNameCol]}
                  >
                    Subject
                  </Text>
                  <Text style={[styles.primaryHeaderText, styles.midtermCol]}>
                    Mid (20)
                  </Text>
                  <Text style={[styles.primaryHeaderText, styles.classworkCol]}>
                    CW (10)
                  </Text>
                  <Text style={[styles.primaryHeaderText, styles.homeworkCol]}>
                    HW (10)
                  </Text>
                  <Text style={[styles.primaryHeaderText, styles.examCol]}>
                    Exam (60)
                  </Text>
                  <Text style={[styles.primaryHeaderText, styles.totalCol]}>
                    Total
                  </Text>
                  <Text style={[styles.primaryHeaderText, styles.gradeCol]}>
                    Grade
                  </Text>
                </View>

                {Object.entries(subjects as Record<string, SubjectScore>).map(
                  ([key, sub], idx) => {
                    const isEven = idx % 2 === 0;
                    // Get subject name from template structure
                    const subjectName = key
                      .split("-")
                      .map(
                        (word) => word.charAt(0).toUpperCase() + word.slice(1)
                      )
                      .join(" ");

                    return (
                      <View
                        key={key}
                        style={
                          isEven
                            ? styles.primaryTableRow
                            : styles.primaryTableRowAlt
                        }
                      >
                        <Text
                          style={[
                            styles.primaryCellText,
                            styles.subjectNameCol,
                          ]}
                        >
                          {subjectName}
                        </Text>
                        <Text
                          style={[styles.primaryScoreText, styles.midtermCol]}
                        >
                          {sub.midterm}
                        </Text>
                        <Text
                          style={[styles.primaryScoreText, styles.classworkCol]}
                        >
                          {sub.classwork}
                        </Text>
                        <Text
                          style={[styles.primaryScoreText, styles.homeworkCol]}
                        >
                          {sub.homework}
                        </Text>
                        <Text style={[styles.primaryScoreText, styles.examCol]}>
                          {sub.exam}
                        </Text>
                        <Text
                          style={[styles.primaryScoreText, styles.totalCol]}
                        >
                          {sub.total}
                        </Text>
                        <Text
                          style={[styles.primaryScoreText, styles.gradeCol]}
                        >
                          {sub.gpa}
                        </Text>
                      </View>
                    );
                  }
                )}

                {/* Summary */}
                {primaryTotals && (
                  <View style={styles.summaryBox}>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Total Subjects:</Text>
                      <Text style={styles.summaryValue}>
                        {primaryTotals.count}
                      </Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Total Score:</Text>
                      <Text style={styles.summaryValue}>
                        {primaryTotals.total}
                      </Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Average:</Text>
                      <Text style={styles.summaryValue}>
                        {primaryTotals.average}
                      </Text>
                    </View>
                  </View>
                )}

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
                    {Object.keys(behaviouralSkills).length > 0 && (
                      <>
                        <View style={styles.sectionHeader}>
                          <Text>BEHAVIOURAL SKILLS</Text>
                        </View>
                        <View style={styles.skillsGrid}>
                          {Object.entries(behaviouralSkills).map(
                            ([key, grade]) => (
                              <View key={key} style={styles.skillItem}>
                                <Text style={styles.skillName}>
                                  {key
                                    .split("-")
                                    .map(
                                      (w) =>
                                        w.charAt(0).toUpperCase() + w.slice(1)
                                    )
                                    .join(" ")}
                                </Text>
                                <Text style={styles.skillGrade}>
                                  {grade as string}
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
                    {Object.keys(psychomotorSkills).length > 0 && (
                      <>
                        <View style={styles.sectionHeader}>
                          <Text>PSYCHOMOTOR SKILLS</Text>
                        </View>
                        <View style={styles.skillsGrid}>
                          {Object.entries(psychomotorSkills).map(
                            ([key, grade]) => (
                              <View key={key} style={styles.skillItem}>
                                <Text style={styles.skillName}>
                                  {key
                                    .split("-")
                                    .map(
                                      (w) =>
                                        w.charAt(0).toUpperCase() + w.slice(1)
                                    )
                                    .join(" ")}
                                </Text>
                                <Text style={styles.skillGrade}>
                                  {grade as string}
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
                {attendance.schoolOpen && (
                  <>
                    <View style={styles.sectionHeader}>
                      <Text>ATTENDANCE RECORD</Text>
                    </View>
                    <View style={styles.attendanceBox}>
                      <View style={styles.attendanceItem}>
                        <Text style={styles.attendanceLabel}>School Days</Text>
                        <Text style={styles.attendanceValue}>
                          {attendance.schoolOpen}
                        </Text>
                      </View>
                      <View style={styles.attendanceItem}>
                        <Text style={styles.attendanceLabel}>Present</Text>
                        <Text style={styles.attendanceValue}>
                          {attendance.present}
                        </Text>
                      </View>
                      <View style={styles.attendanceItem}>
                        <Text style={styles.attendanceLabel}>Absent</Text>
                        <Text style={styles.attendanceValue}>
                          {attendance.absent}
                        </Text>
                      </View>
                    </View>
                  </>
                )}
              </>
            ) : (
              /* REGULAR TEMPLATE RENDERING (Midterm/Custom/Nursery) */
              <>
                <View style={styles.sectionHeader}>
                  <Text>ASSESSMENT</Text>
                </View>

                <View style={styles.tableHeader}>
                  <Text style={[styles.tableHeaderText, styles.subjectColumn]}>
                    {(template?.skillCategories?.length ?? 0) > 0
                      ? "SKILLS"
                      : "SUBJECTS"}
                  </Text>
                  <Text style={[styles.tableHeaderText, styles.scoreColumn]}>
                    SCORE/RATING
                  </Text>
                </View>

                {categories.map((category) => (
                  <View key={category.id}>
                    <View style={styles.categoryHeader}>
                      <Text>{category.name}</Text>
                    </View>
                    {category.items.map((item, itemIndex: number) => {
                      const isEven = itemIndex % 2 === 0;
                      return (
                        <View
                          key={itemIndex}
                          style={isEven ? styles.itemRow : styles.itemRowAlt}
                        >
                          <Text style={[styles.itemText, styles.subjectColumn]}>
                            {item.label}
                          </Text>
                          <Text style={[styles.scoreText, styles.scoreColumn]}>
                            {item.value || "N/A"}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                ))}

                {/* Attendance for Nursery/Midterm/Custom templates */}
                {attendance.schoolOpen && (
                  <>
                    <View style={styles.sectionHeader}>
                      <Text>ATTENDANCE RECORD</Text>
                    </View>
                    <View style={styles.attendanceBox}>
                      <View style={styles.attendanceItem}>
                        <Text style={styles.attendanceLabel}>School Days</Text>
                        <Text style={styles.attendanceValue}>
                          {attendance.schoolOpen}
                        </Text>
                      </View>
                      <View style={styles.attendanceItem}>
                        <Text style={styles.attendanceLabel}>Present</Text>
                        <Text style={styles.attendanceValue}>
                          {attendance.present}
                        </Text>
                      </View>
                      <View style={styles.attendanceItem}>
                        <Text style={styles.attendanceLabel}>Absent</Text>
                        <Text style={styles.attendanceValue}>
                          {attendance.absent}
                        </Text>
                      </View>
                    </View>
                  </>
                )}
              </>
            )}

            {/* Grading Scale */}
            {Object.keys(gradingScale).length > 0 && (
              <View style={styles.gradingSection}>
                <Text style={styles.gradingSectionTitle}>GRADING SCALE</Text>
                <View style={styles.gradingGrid}>
                  {Object.entries(gradingScale).map(([grade, range]) => (
                    <View key={grade} style={styles.gradingItem}>
                      <Text style={styles.gradingGrade}>{grade}</Text>
                      <Text style={styles.gradingRange}>
                        {typeof range === "object"
                          ? `${range?.range} (${range?.gpa})`
                          : (range as string)}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Comments */}
            {Object.keys(comments).length > 0 && (
              <View>
                {Object.entries(comments).map(([key, value]) => (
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
                    source={{ uri: reportCardMedia?.data?.teacherSignature }}
                    style={{ width: 80, height: 40, marginTop: 5, objectFit: "contain" }}
                  />
                  <View style={styles.signatureLine} />
                  <Text style={styles.signatureName}>{teacher?.name}</Text>
                </View>
                <View style={styles.signatureBox}>
                  <Text style={styles.signatureLabel}>
                    Principal's Signature
                  </Text>
                  <Image
                    source={{ uri: reportCardMedia?.data?.schoolSignature }}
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
        </Document>
      </PDFViewer>
    </div>
  );
};

export default ResultDetails;
