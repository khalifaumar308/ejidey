/* eslint-disable @typescript-eslint/no-explicit-any */
import { useParams } from "react-router-dom";
import { useFetchReportCardMedia, useFetchSecondaryResultById, useFetchSecondaryTemplateById, useFetchStudentById } from "../services/queries";
import type { ISchool } from "../types/TypeChecks";
import {
  PDFViewer,
} from "@react-pdf/renderer";
import SecondaryPDFTemplate from "./Template/SecondaryPDFTemplate";

function ViewSecondaryResult() {
  const { id, resultId, templateId } = useParams();
  const { data: studentDataQuery, isLoading, isError } = useFetchStudentById(
    id || "",
  );
  const { data: secondaryResultData, isLoading: isSecondaryResultLoading, isError: isSecondaryResultError } = useFetchSecondaryResultById(resultId || "");
  const { data: templateData, isLoading: isTemplateLoading } = useFetchSecondaryTemplateById(templateId || "");
  const school = JSON.parse(localStorage.getItem("auth") || "{}").school as ISchool;
  const { data: reportCardMedia, isLoading: isReportCardMediaLoading } = useFetchReportCardMedia(id || "");

  return (isLoading || isSecondaryResultLoading || isTemplateLoading || isReportCardMediaLoading || !studentDataQuery)?(
    <div className="flex items-center justify-center min-h-screen">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
  ): isError || isSecondaryResultError ? (
    <div>Error loading result data.</div>
  ): secondaryResultData&&(
    <div className="w-full h-[90vh] overflow-y-auto">
      <PDFViewer width="100%" height="100%">
        <SecondaryPDFTemplate schoolInfo={school} result={secondaryResultData.data} student={studentDataQuery as any} template={templateData!} studentClass={studentDataQuery.classId as any} media={reportCardMedia?.data} />
      </PDFViewer>
    </div>
  )
}

export default ViewSecondaryResult