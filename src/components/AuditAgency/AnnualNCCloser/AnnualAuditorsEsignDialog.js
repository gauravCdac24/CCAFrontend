import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { useSelector } from "react-redux";
import AnnualAuditService from "../../../service/AnnualAuditService/AnnualAuditService";
import EsignService from "../../../service/EsignService/EsignService";
import Esign from "../../global/pages/Esign";
import CallComponent from "../../global/common/CallComponent/CallComponent";
import showAlert from "../../global/common/MessageBox/AlertService";

const toPdfFile = async (data, fileName) => {
  const blob = data instanceof Blob ? data : new Blob([data], { type: "application/pdf" });
  const header = String.fromCharCode(...new Uint8Array(await blob.slice(0, 5).arrayBuffer()));
  if (blob.size < 100 || !header.startsWith("%PDF")) {
    throw new Error("The annual audit report could not be generated. Please try again.");
  }
  return new File([blob], fileName, { type: "application/pdf" });
};

/**
 * Lists the auditors of the annual audit; each eSigns the same audit report in turn.
 * The first signs a freshly generated report, every later one signs the previous signed copy.
 */
const MIN_AUDITOR_SIGNATURES = 2;

const AnnualAuditorsEsignDialog = ({ applicantUserName, buildReportFormData, returnUrl, doneUrl, onAllComplete }) => {
  const signerFullName = useSelector((state) => state.jwtAuthentication.name);
  const signerUserName = useSelector((state) => state.jwtAuthentication.username);
  const [loading, setLoading] = useState(true);
  const [signingId, setSigningId] = useState(null);
  const [progress, setProgress] = useState({ auditors: [], completedCount: 0, allComplete: false });

  const loadProgress = useCallback(async () => {
    setLoading(true);
    try {
      const response = await AnnualAuditService.getAnnualAuditorEsignStatus(applicantUserName);
      const data = response.data || { auditors: [] };
      setProgress(data);
      if (data.allComplete && typeof onAllComplete === "function") {
        onAllComplete();
      }
    } catch (err) {
      console.error(err);
      showAlert({
        messageTitle: "Error",
        messageContent: "Unable to load the auditor eSign progress.",
        confirmText: "Ok",
      });
    } finally {
      setLoading(false);
    }
  }, [applicantUserName, onAllComplete]);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  const startAuditorEsign = async (auditor) => {
    setSigningId(auditor.appAuditorId);
    try {
      const { data: prep } = await AnnualAuditService.prepareAnnualAuditorEsign(
        applicantUserName,
        auditor.appAuditorId
      );

      let pdfFile;
      if (prep.needsFreshReport || !prep.previousSignedDocId) {
        const formData = buildReportFormData?.();
        if (!formData) {
          throw new Error("Please upload the Audit Cover Report on the page before the first auditor eSigns.");
        }
        const report = await AnnualAuditService.downloadAnnualAuditReport(formData);
        pdfFile = await toPdfFile(report.data, `AnnualAuditReport_${prep.auditScheduleId}.pdf`);
      } else {
        const signed = await EsignService.viewDigitallySignedDocument(prep.previousSignedDocId);
        pdfFile = await toPdfFile(signed, `AnnualAuditReport_Signed_${prep.auditScheduleId}.pdf`);
      }

      const othersPending = (progress.auditors || []).some(
        (row) =>
          String(row.esignStatus).toUpperCase() !== "COMPLETED" &&
          String(row.appAuditorId) !== String(auditor.appAuditorId)
      );

      CallComponent({
        component: (
          <Esign
            efile={pdfFile}
            fullName={(signerFullName || auditor.auditorName || signerUserName || "").trim()}
            maxFileSize={15}
            serviceName="/annual-audit-service"
            serviceUrl="/annual-auditor-esign-report"
            documentPath="/AnnualAuditReport"
            orgFileId={prep.orgFileId}
            redirectUrl={othersPending ? returnUrl : doneUrl}
          />
        ),
      });
    } catch (err) {
      console.error(err);
      const apiMessage =
        typeof err?.response?.data === "string" ? err.response.data : err?.response?.data?.message;
      showAlert({
        messageTitle: "Error",
        messageContent: apiMessage || err?.message || "Unable to start eSign for this auditor.",
        confirmText: "Ok",
      });
    } finally {
      setSigningId(null);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
        <CircularProgress size={32} />
      </Box>
    );
  }

  const auditors = progress.auditors || [];
  const tooFewAuditors = auditors.length < MIN_AUDITOR_SIGNATURES;

  return (
    <Box sx={{ minWidth: { xs: "100%", sm: 520 }, p: 1 }}>
      <Typography variant="body2" sx={{ mb: 2 }}>
        Each auditor listed for this annual audit must eSign the audit report (minimum {MIN_AUDITOR_SIGNATURES}).
      </Typography>
      {tooFewAuditors && (
        <Alert severity="error" sx={{ mb: 2 }}>
          At least {MIN_AUDITOR_SIGNATURES} auditors must be listed in the undertaking to eSign the audit report.
        </Alert>
      )}
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ backgroundColor: "tablecolor.main", color: "tablecolor.text" }}>
              <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Sl. No.</TableCell>
              <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Auditor Name</TableCell>
              <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Certificate Type</TableCell>
              <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {auditors.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} sx={{ border: 0.5 }}>
                  No auditors found for this annual audit.
                </TableCell>
              </TableRow>
            ) : (
              auditors.map((row, index) => (
                <TableRow key={row.appAuditorId || index}>
                  <TableCell sx={{ border: 0.5 }}>{index + 1}</TableCell>
                  <TableCell sx={{ border: 0.5 }}>{row.auditorName || "—"}</TableCell>
                  <TableCell sx={{ border: 0.5 }}>{row.certificateType || "—"}</TableCell>
                  <TableCell sx={{ border: 0.5 }}>
                    {String(row.esignStatus).toUpperCase() === "COMPLETED" ? (
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                        <CheckCircleIcon color="success" fontSize="small" />
                        <Typography variant="body2" color="success.main">
                          eSign successful
                        </Typography>
                      </Box>
                    ) : (
                      <Button
                        variant="contained"
                        size="small"
                        disabled={Boolean(signingId) || tooFewAuditors}
                        onClick={() => startAuditorEsign(row)}
                      >
                        {signingId === row.appAuditorId ? "Starting…" : "eSign"}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: "block" }}>
        Completed: {progress.completedCount || 0} / {auditors.length}
        {progress.allComplete ? " — all auditors signed. The report is with the licensee for acceptance." : ""}
      </Typography>
    </Box>
  );
};

export default AnnualAuditorsEsignDialog;
