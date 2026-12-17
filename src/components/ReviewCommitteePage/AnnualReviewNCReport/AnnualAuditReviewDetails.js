import React, { useEffect, useMemo, useState } from "react";
import { Alert, Box, Button, Collapse, IconButton, Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@mui/material";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import showAlert from "../../global/common/MessageBox/AlertService";
import NCTableContainer from "../../global/common/NCTableContainer";
import FormWrapper from "../../global/util/FormWrapper";
import { getAuditorFilledControls } from "../../global/util/auditorFilledControls";
import AuditControlService from "../../../service/AdminService/AuditControlService";
import AnnualAuditService from "../../../service/AnnualAuditService/AnnualAuditService";
import { ACCEPTANCE_LETTER_CARD, card, DocumentsSection, RemarksSection, sectionTitle, useDocumentViewer } from "../ncReviewParts";

const REPORT = {
  title: "Annual Audit Report",
  description: "Audit controls and documents filled by the auditor",
  fileName: "AnnualAuditReport.pdf",
  load: async (userName) => (await AnnualAuditService.downloadAuditorReport(userName)).data,
  getError: (error, action) => `Unable to ${action} the Annual Audit Report.`,
};

const ACCEPTANCE_LETTER = { ...ACCEPTANCE_LETTER_CARD, load: AnnualAuditService.getAcceptanceLetterBlob };

const COLUMNS = ["Control No.", "Control", "Audit Checks", "Control Type", "References", "Compliance", "Document", "Auditor Remarks"];
const cell = { border: 0.5 };
const headCell = { border: 0.5, fontWeight: "bold" };

export const showError = (messageContent) => showAlert({ messageTitle: "Error", messageContent, confirmText: "Ok" });

/** Downloads a file of the annual audit. `fetchFile` is the service call that returns it. */
const downloadFile = async (fetchFile, fileName) => {
  try {
    const response = await fetchFile(fileName);
    const url = window.URL.createObjectURL(new Blob([response.data], { type: response.headers["content-type"] }));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Error downloading file:", error);
    showError("Unable to download the document. Please try again.");
  }
};

const ControlsTable = ({ subCriteria }) => (
  <NCTableContainer columns={COLUMNS.length}>
    <Table size="small">
      <TableHead>
        <TableRow sx={{ backgroundColor: "tablecolor.main", color: "tablecolor.text" }}>
          {COLUMNS.map((column) => <TableCell key={column} sx={headCell}>{column}</TableCell>)}
        </TableRow>
      </TableHead>
      <TableBody>
        {subCriteria.auditParameterPayload.map((parameter, parameterIndex) => (
          <React.Fragment key={parameterIndex}>
            {parameter.auditParameter && parameter.auditParameter !== "No Any Parameter Available" && (
              <TableRow>
                <TableCell colSpan={COLUMNS.length} sx={headCell}>{parameter.auditParameter}</TableCell>
              </TableRow>
            )}
            {parameter.auditControlPayload.map((control) => (
              <TableRow key={control.number}>
                <TableCell sx={cell}>{control.number}</TableCell>
                <TableCell sx={cell}><div dangerouslySetInnerHTML={{ __html: control.auditControl }} /></TableCell>
                <TableCell sx={cell}><div dangerouslySetInnerHTML={{ __html: control.auditCheck }} /></TableCell>
                <TableCell sx={cell}>{control.controlType}</TableCell>
                <TableCell sx={cell}>{control.references}</TableCell>
                <TableCell sx={cell}>{control.saved.compliance || "-"}</TableCell>
                <TableCell sx={cell}>
                  {control.saved.document ? (
                    <Button
                      type="button"
                      variant="text"
                      size="small"
                      onClick={() => downloadFile(AnnualAuditService.viewDocumentName, control.saved.document)}
                      sx={{ p: 0, minWidth: 0, textAlign: "left", textTransform: "none", overflowWrap: "anywhere", color: "tracker.link" }}
                    >
                      {control.saved.document}
                    </Button>
                  ) : "-"}
                </TableCell>
                <TableCell sx={{ ...cell, whiteSpace: "pre-wrap" }}>{control.saved.remarks || "-"}</TableCell>
              </TableRow>
            ))}
          </React.Fragment>
        ))}
      </TableBody>
    </Table>
  </NCTableContainer>
);

const CriteriaSection = ({ criteria }) => {
  const [open, setOpen] = useState(false);
  const title = `${criteria.number}. ${criteria.auditCriteria}`;

  return (
    <Box sx={card}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Box sx={{ flexGrow: 1, minWidth: 0, fontWeight: 700 }}>{title}</Box>
        <IconButton
          size="small"
          aria-expanded={open}
          aria-label={`${open ? "Hide" : "Show"} ${title}`}
          onClick={() => setOpen(!open)}
          sx={{ backgroundColor: "primary.main", color: "primary.text", "&:hover": { backgroundColor: "primary.main" } }}
        >
          {open ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </IconButton>
      </Box>
      <Collapse in={open} unmountOnExit>
        {criteria.auditSubCriteria.map((subCriteria) => (
          <Box key={subCriteria.number} sx={{ mt: 2 }}>
            <Box sx={{ fontWeight: 600 }}>{`${subCriteria.number}. ${subCriteria.auditSubCriteria}`}</Box>
            <ControlsTable subCriteria={subCriteria} />
          </Box>
        ))}
      </Collapse>
    </Box>
  );
};

/** Documents, audit controls and remarks of an annual audit. `children` holds the page's decision. */
const AnnualAuditReviewDetails = ({ applicantUserName, setLoading, children }) => {
  const [controlsLoaded, setControlsLoaded] = useState(false);
  const [controlsError, setControlsError] = useState(false);
  const [controlList, setControlList] = useState([]);
  const [savedCriteria, setSavedCriteria] = useState([]);
  const [auditorRemarks, setAuditorRemarks] = useState("");
  const [applicantReport, setApplicantReport] = useState(null);
  const { viewDocument, downloadDocument, documentDialog } = useDocumentViewer(applicantUserName, setLoading);

  const filledControls = useMemo(() => getAuditorFilledControls(controlList, savedCriteria), [controlList, savedCriteria]);

  useEffect(() => {
    const read = (request, use) => request
      .then((response) => use(response.data))
      .catch((error) => console.error("Error loading the annual audit review:", error));

    setLoading(true);
    Promise.all([
      Promise.all([
        AuditControlService.data(applicantUserName),
        AnnualAuditService.getByApplicantUserNames(applicantUserName),
      ]).then(([controls, saved]) => {
        setControlList(Array.isArray(controls.data) ? controls.data : []);
        setSavedCriteria(Array.isArray(saved.data) ? saved.data : []);
      }).catch((error) => {
        console.error("Error fetching audit controls:", error);
        setControlsError(true);
      }).finally(() => setControlsLoaded(true)),
      read(AnnualAuditService.viewRemarks(applicantUserName), (data) => setAuditorRemarks(data?.applicantRemarks || "")),
      read(AnnualAuditService.auditNCReport(applicantUserName), (data) => setApplicantReport(data || null)),
    ]).finally(() => setLoading(false));
  }, [applicantUserName, setLoading]);

  return (
    <>
      <FormWrapper headingText="Review NC Details" wrapperWidth="100%">
        <DocumentsSection documents={[REPORT, ACCEPTANCE_LETTER]} onView={viewDocument} onDownload={downloadDocument} />

        <Box component="section" aria-labelledby="auditControlsTitle" sx={{ mt: 3 }}>
          <Typography component="h3" variant="body1" id="auditControlsTitle" sx={sectionTitle}>Detailed Audit Controls</Typography>
          {controlsError && <Alert severity="error">Unable to load the audit controls. Please refresh the page or try again later.</Alert>}
          {!controlsError && controlsLoaded && filledControls.length === 0 && (
            <Alert severity="info">The auditor has not filled any audit controls for this application.</Alert>
          )}
          <Box sx={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 1.5 }}>
            {filledControls.map((criteria) => <CriteriaSection key={criteria.number} criteria={criteria} />)}
          </Box>
        </Box>

        {applicantReport && (applicantReport.remarks || applicantReport.ncs) && (
          <RemarksSection
            title="Applicant Remarks"
            titleId="applicantRemarksTitle"
            items={[applicantReport]}
            getFile={(item) => item.ncs}
            onDownload={(fileName) => downloadFile(AnnualAuditService.viewAuditNCReport, fileName)}
            downloadLabel="Download NC Document"
          />
        )}

        {auditorRemarks && (
          <RemarksSection title="Auditor Remarks" titleId="auditorRemarksTitle" items={[{ remarks: auditorRemarks }]} getFile={() => null} />
        )}

        {children}
      </FormWrapper>

      {documentDialog}
    </>
  );
};

export default AnnualAuditReviewDetails;
