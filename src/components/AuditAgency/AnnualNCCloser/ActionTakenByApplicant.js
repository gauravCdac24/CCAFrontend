import React, { useEffect, useMemo, useState } from "react";
import { Alert, Box, Typography, IconButton, Collapse, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button, FormControlLabel, Radio, Grid, TextField } from "@mui/material";
import NCTableContainer from "../../global/common/NCTableContainer";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { styled } from "@mui/material/styles";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import AuditControlService from "../../../service/AdminService/AuditControlService";
import showAlert from "../../global/common/MessageBox/AlertService";
import LoaderProgress from "../../global/common/LoaderProgress";
import FormWrapper from "../../global/util/FormWrapper";
import useAnnualAuditRoute from "../../global/util/useAnnualAuditRoute";
import AnnualAuditService from "../../../service/AnnualAuditService/AnnualAuditService";
import { approveButton, rejectButton } from '../../global/common/decisionButtonStyles';
import DownloadButton from '../../global/common/DownloadButton';
import AnnualAuditorsEsignDialog from './AnnualAuditorsEsignDialog';
import AnnexureA2Main from '../UploadUndertaking/AnnexureA2/AnnexureA2Main';

const ANNEXURE_UPLOADS = [
  { label: "Annexure A5 - DSC Compliance", key: "annexureA5", number: 5 },
  { label: "Annexure A6 - eSign API Compliance", key: "annexureA6", number: 6 },
  { label: "Annexure VI - Security Evaluation", key: "annexureVI", number: 7 },
];

const formatDate = (value) => {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString("en-GB");
};

const LIST_PATH = "/auditagency/ncreports";

const VisuallyHiddenInput = styled("input")({
  position: "absolute",
  width: "1px",
  height: "1px",
  padding: "0",
  margin: "-1px",
  overflow: "hidden",
  clip: "rect(0,0,0,0)",
  border: "0",
});

const extractMasterControlId = (auditControlId) => {
  if (auditControlId == null) {
    return "";
  }
  const value = String(auditControlId).trim();
  const lastDash = value.lastIndexOf("-");
  if (lastDash >= 0 && lastDash < value.length - 1) {
    return value.substring(lastDash + 1).trim();
  }
  return value;
};

const filterTreeByControlIds = (tree, idSet) => {
  if (!Array.isArray(tree) || !(idSet instanceof Set) || idSet.size === 0) {
    return [];
  }

  return tree
    .map((criteria) => ({
      ...criteria,
      auditSubCriteria: (criteria.auditSubCriteria || [])
        .map((subCriteria) => ({
          ...subCriteria,
          auditParameterPayload: (subCriteria.auditParameterPayload || [])
            .map((parameter) => ({
              ...parameter,
              auditControlPayload: (parameter.auditControlPayload || []).filter((control) => {
                const masterId = String(control?.auditControllId ?? "").trim();
                return masterId && idSet.has(masterId);
              }),
            }))
            .filter((parameter) => (parameter.auditControlPayload || []).length > 0),
        }))
        .filter((subCriteria) => (subCriteria.auditParameterPayload || []).length > 0),
    }))
    .filter((criteria) => (criteria.auditSubCriteria || []).length > 0);
};

const collectRelevantMasterControlIds = (criteriaRows, actionRows) => {
  const ids = new Set();

  (criteriaRows || []).forEach((item) => {
    const masterId = extractMasterControlId(item?.auditControlId);
    if (masterId) {
      ids.add(masterId);
    }
  });

  (actionRows || []).forEach((item) => {
    const raw = item?.auditReportCriteriaEntity?.auditControlId;
    const masterId = extractMasterControlId(raw);
    if (masterId) {
      ids.add(masterId);
    }
  });

  return ids;
};

const ActionTakenByApplicant = () => {
  const { userName: ApplicantUserName } = useAnnualAuditRoute();
  const { id: routeId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [open, setOpen] = useState([]);
  const [openSubCriteria, setOpenSubCriteria] = useState({});
  const [isLoading, setLoading] = useState(false);
  const [allAuditControlList, setAllAuditControlList] = useState([]);
  const [controlsLoadError, setControlsLoadError] = useState("");
  const [applicantCriteria, setApplicantCriteria] = useState([]);
  const [applicantActionTaken, setApplicantActionTaken] = useState([]);
  const [complianceValues, setComplianceValues] = useState({});
  const [auditorRemarksByControl, setAuditorRemarksByControl] = useState({});
  const [initialAuditorRemarks, setInitialAuditorRemarks] = useState({});
  const [closureFiles, setClosureFiles] = useState({});
  const [closureFileNames, setClosureFileNames] = useState({});
  const [ncReviewRejected, setNcReviewRejected] = useState(false);
  const [auditNCReport, setAuditNCReport] = useState({});
  // Saved on the server with each Approve, so it survives reloads and other browsers.
  const [approvedIds, setApprovedIds] = useState(() => new Set());
  const [auditEsignStatus, setAuditEsignStatus] = useState({ esignStatus: "NONE", canRetryEsign: false });
  const [reportFiles, setReportFiles] = useState({
    auditCoverReport: null,
    annexureA5: null,
    annexureA6: null,
    annexureVI: null,
  });
  const [showAnnexureA2, setShowAnnexureA2] = useState(false);
  const [undertaking, setUndertaking] = useState({ auditorDesscription: [], auditScope: [], undertakingFileName: "" });

  // Every NC control on the page; Submit & eSign needs each one approved.
  const ncMasterIds = useMemo(() => {
    const ids = [];
    allAuditControlList.forEach((criteria) =>
      (criteria.auditSubCriteria || []).forEach((sub) =>
        (sub.auditParameterPayload || []).forEach((parameter) =>
          (parameter.auditControlPayload || []).forEach((control) => ids.push(String(control.auditControllId)))
        )
      )
    );
    return ids;
  }, [allAuditControlList]);
  const allNcPointsApproved = ncMasterIds.length > 0 && ncMasterIds.every((id) => approvedIds.has(id));
  // The esign-status reply says whether the audit is still at the auditor's NC verification step.
  const awaitingVerification = auditEsignStatus.awaitingAuditorVerification !== false;
  const submitEsignDisabled = ncReviewRejected || !allNcPointsApproved || !awaitingVerification;

  const expandNcControlSections = (criteriaList) => {
    if (!Array.isArray(criteriaList) || criteriaList.length === 0) {
      setOpen([]);
      setOpenSubCriteria({});
      return;
    }

    const openCriteria = [];
    const openSubs = {};

    criteriaList.forEach((criteria, criteriaIndex) => {
      const subList = criteria?.auditSubCriteria || [];
      let criteriaHasControls = false;

      subList.forEach((subCriteria, subIndex) => {
        const controlCount = (subCriteria?.auditParameterPayload || []).reduce(
          (total, parameter) => total + (parameter?.auditControlPayload?.length || 0),
          0
        );
        if (controlCount > 0) {
          criteriaHasControls = true;
          openSubs[`${criteriaIndex}-${subIndex}`] = true;
        }
      });

      openCriteria[criteriaIndex] = criteriaHasControls || subList.length > 0;
    });

    setOpen(openCriteria);
    setOpenSubCriteria(openSubs);
  };

  useEffect(() => {
    const loadControls = async () => {
      if (!ApplicantUserName) {
        return;
      }
      setLoading(true);
      setControlsLoadError("");
      try {
        const [treeResponse, criteriaResponse, actionResponse] = await Promise.all([
          AuditControlService.data(ApplicantUserName, { includeAllControls: true }).catch(() => ({ data: [] })),
          AnnualAuditService.getReportCriteriaByApplicant(ApplicantUserName).catch(() => ({ data: [] })),
          AnnualAuditService.getApplicantActionTaken(ApplicantUserName).catch(() => ({ data: [] })),
        ]);

        const criteriaRows = Array.isArray(criteriaResponse?.data) ? criteriaResponse.data : [];
        const actionRows = Array.isArray(actionResponse?.data) ? actionResponse.data : [];
        setApplicantCriteria(criteriaRows);
        setApplicantActionTaken(actionRows);

        const idSet = collectRelevantMasterControlIds(criteriaRows, actionRows);
        const fullTree = Array.isArray(treeResponse?.data) ? treeResponse.data : [];
        const criteriaList = filterTreeByControlIds(fullTree, idSet);
        setAllAuditControlList(criteriaList);
        expandNcControlSections(criteriaList);

        const savedRemarks = {};
        actionRows.forEach((item) => {
          const masterId = extractMasterControlId(item?.auditReportCriteriaEntity?.auditControlId);
          if (masterId && item?.auditorRemarks) {
            savedRemarks[masterId] = item.auditorRemarks;
          }
        });
        setAuditorRemarksByControl(savedRemarks);
        setInitialAuditorRemarks(savedRemarks);

        // Only this audit's NC responses count; the licensee's earlier audits are ignored.
        const auditCriteriaIds = new Set(criteriaRows.map((row) => row?.criteriaId).filter(Boolean));
        const auditActions = actionRows.filter((item) =>
          auditCriteriaIds.has(item?.auditReportCriteriaEntity?.criteriaId)
        );
        setNcReviewRejected(
          auditActions.some(
            (item) =>
              String(item?.status || "").toLowerCase() === "inactive" || item?.auditorDecision === "REJECTED"
          )
        );
        setApprovedIds(
          new Set(
            auditActions
              .filter((item) => item?.auditorDecision === "APPROVED")
              .map((item) => extractMasterControlId(item?.auditReportCriteriaEntity?.auditControlId))
              .filter(Boolean)
          )
        );

        if (criteriaList.length === 0) {
          setControlsLoadError(
            "No NC detailed audit controls are available for review yet. Controls appear here after the auditor saves NC findings and the applicant submits action-taken responses."
          );
        }
      } catch (err) {
        console.error("Error loading NC audit controls:", err);
        setControlsLoadError("Error fetching audit control list. Please try again later.");
        showAlert({
          messageTitle: "Error",
          messageContent: "Error fetching audit control list. Please try again later.",
          confirmText: "OK",
        });
      } finally {
        setLoading(false);
      }
    };

    loadControls();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ApplicantUserName]);

  useEffect(() => {
    if (!ApplicantUserName) {
      return;
    }
    AnnualAuditService.auditNCReport(ApplicantUserName)
      .then((response) => setAuditNCReport(response.data || {}))
      .catch(() => setAuditNCReport({}));
  }, [ApplicantUserName]);

  const loadAuditEsignStatus = () => {
    AnnualAuditService.getAnnualAuditorEsignStatus(ApplicantUserName)
      .then((response) => setAuditEsignStatus(response.data || {}))
      .catch(() => setAuditEsignStatus({ esignStatus: "NONE", canRetryEsign: false }));
  };

  useEffect(() => {
    if (ApplicantUserName) {
      loadAuditEsignStatus();
      AnnualAuditService.getAuditorApplicationbyApplicatantUserName(ApplicantUserName)
        .then(({ data = {} }) =>
          setUndertaking({
            auditorDesscription: Array.isArray(data.auditorDesscription) ? data.auditorDesscription : [],
            auditScope: Array.isArray(data.auditScope) ? data.auditScope : [],
            undertakingFileName: data.undertakingFileName || "",
          })
        )
        .catch((err) => console.error("Failed to load the undertaking:", err));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ApplicantUserName]);

  const handleToggle = (index) => {
    setOpen((prev) => {
      const updatedOpen = [...prev];
      updatedOpen[index] = !updatedOpen[index];
      return updatedOpen;
    });
  };

  const handleToggleSubCriteria = (criteriaIndex, subIndex) => {
    const key = `${criteriaIndex}-${subIndex}`;
    setOpenSubCriteria((prevState) => ({
      ...prevState,
      [key]: !prevState[key],
    }));
  };

  const handleRadioChange = (value, parameterKey) => {
    setComplianceValues((prev) => ({
      ...prev,
      [parameterKey]: value,
    }));
  };

  const handleAuditorRemarksChange = (masterId, value) => {
    setAuditorRemarksByControl((prev) => ({
      ...prev,
      [masterId]: value,
    }));
  };

  const handleClosureFileChange = (event, masterId) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    if (file.type !== "application/pdf") {
      showAlert({
        messageTitle: "Validation Error",
        messageContent: "Only PDF files are allowed.",
        confirmText: "OK",
      });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showAlert({
        messageTitle: "Validation Error",
        messageContent: "File size should not exceed 5 MB.",
        confirmText: "OK",
      });
      return;
    }
    setClosureFiles((prev) => ({ ...prev, [masterId]: file }));
    setClosureFileNames((prev) => ({ ...prev, [masterId]: file.name }));
  };

  const downloadBlob = async (request, documentTitle) => {
    if (!documentTitle) {
      return;
    }
    try {
      const response = await request;
      const blob = new Blob([response.data], { type: response.headers["content-type"] });
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      link.setAttribute("download", documentTitle);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (error) {
      console.error("Error downloading file:", error);
    }
  };

  const reviewControl = (controlId, masterId, compliance, reject) => {
    const formData = new FormData();
    formData.append("controlId", controlId);
    formData.append("remarks", auditorRemarksByControl[masterId] || "");
    formData.append("applicantUserName", ApplicantUserName);
    if (!reject) {
      formData.append("compliance", compliance || "");
    }
    if (closureFiles[masterId]) {
      formData.append("file", closureFiles[masterId]);
    }

    setLoading(true);
    const request = reject
      ? AnnualAuditService.rejectApplicantNc(formData)
      : AnnualAuditService.approveApplicantNc(formData);

    request
      .then((response) => {
        if (reject) {
          setNcReviewRejected(true);
        } else {
          setApprovedIds((prev) => new Set(prev).add(masterId));
        }
        showAlert({
          messageTitle: "Success",
          messageContent: response.data,
          confirmText: "Ok",
        });
      })
      .catch((err) => {
        const errorMessage = err.response?.data?.message || err.response?.data || "Request failed. Please try again later.";
        showAlert({
          messageTitle: "Error",
          messageContent: typeof errorMessage === "string" ? errorMessage : "Request failed. Please try again later.",
          confirmText: "Ok",
        });
      })
      .finally(() => setLoading(false));
  };

  const handleApproveData = (e, controlId, masterId, compliance) => {
    e.preventDefault();
    if (ncReviewRejected) {
      return;
    }
    showAlert({
      messageTitle: "Confirm",
      messageContent: "Are you sure, you want to approved the data?",
      confirmText: "Yes",
      closeText: "No",
      onConfirm: () => reviewControl(controlId, masterId, compliance, false),
    });
  };

  const handleRejectData = (e, controlId, masterId) => {
    e.preventDefault();
    if (ncReviewRejected) {
      return;
    }
    showAlert({
      messageTitle: "Confirm",
      messageContent: "Are you sure, you want to rejected the data?",
      confirmText: "Yes",
      closeText: "No",
      onConfirm: () => reviewControl(controlId, masterId, "", true),
    });
  };

  const handleReset = () => {
    setAuditorRemarksByControl(initialAuditorRemarks);
    setClosureFiles({});
    setClosureFileNames({});
    setComplianceValues({});
  };

  const showError = (err, fallback) => {
    const data = err?.response?.data;
    showAlert({
      messageTitle: "Error",
      messageContent: typeof data === "string" ? data : data?.message || fallback,
      confirmText: "Ok",
    });
  };

  const handleReportFileChange = (event, key) => {
    const file = event.target.files?.[0] || null;
    event.target.value = "";
    if (file && (file.type !== "application/pdf" || file.size > 5 * 1024 * 1024)) {
      showAlert({
        messageTitle: "Validation Error",
        messageContent: "Only PDF files of up to 5 MB are allowed.",
        confirmText: "OK",
      });
      return;
    }
    setReportFiles((prev) => ({ ...prev, [key]: file }));
  };

  const requireCoverReport = () => {
    if (reportFiles.auditCoverReport) {
      return true;
    }
    showAlert({
      messageTitle: "Validation Error",
      messageContent: "Please upload the Audit Cover Report.",
      confirmText: "OK",
    });
    return false;
  };

  /** The uploads that go into the audit report; null until the cover report is chosen. */
  const buildReportFormData = () => {
    if (!reportFiles.auditCoverReport) {
      return null;
    }
    const formData = new FormData();
    formData.append("applicantUserName", ApplicantUserName);
    Object.entries(reportFiles).forEach(([key, file]) => {
      if (file) {
        formData.append(key, file);
      }
    });
    return formData;
  };

  const downloadStoredFile = (request, fileName) => downloadBlob(request, fileName);

  const handlePreview = async () => {
    if (!requireCoverReport()) {
      return;
    }
    setLoading(true);
    try {
      const response = await AnnualAuditService.downloadAnnualAuditReport(buildReportFormData());
      const previewUrl = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
      setLoading(false);
      showAlert({
        messageTitle: "Audit Report Preview",
        messageContent: (
          <Box sx={{ height: "75vh", overflow: "auto" }}>
            <iframe
              title="Audit Report Preview"
              src={previewUrl}
              width="100%"
              height="100%"
              style={{ border: "none", minWidth: "min(1100px, 100%)" }}
            />
          </Box>
        ),
        confirmText: "Close",
        enableHeaderCloseBtn: true,
        disableOutsideKeyDown: true,
        maxWidth: "lg",
        fullWidth: true,
        onConfirm: () => window.URL.revokeObjectURL(previewUrl),
      });
    } catch (err) {
      console.error("Error generating audit report preview:", err);
      showError(null, "Unable to generate the audit report preview. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const openAuditorsEsignPopup = () => {
    showAlert({
      messageTitle: "Auditors eSign",
      messageContent: (
        <AnnualAuditorsEsignDialog
          applicantUserName={ApplicantUserName}
          buildReportFormData={buildReportFormData}
          returnUrl={`${LIST_PATH}/nccloserreports/${encodeURIComponent(routeId)}?auditorsEsign=1`}
          doneUrl={LIST_PATH}
          onAllComplete={() => {
            navigate(LIST_PATH, { replace: true });
          }}
        />
      ),
      confirmText: "Close",
      enableHeaderCloseBtn: true,
      disableOutsideKeyDown: true,
      maxWidth: "md",
      fullWidth: true,
      onConfirm: loadAuditEsignStatus,
    });
  };

  // eSign redirects back here with ?auditorsEsign=1 so the next auditor can sign.
  useEffect(() => {
    if (ApplicantUserName && new URLSearchParams(location.search).get("auditorsEsign") === "1") {
      openAuditorsEsignPopup();
      navigate(location.pathname, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search, ApplicantUserName]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (ncReviewRejected) {
      return;
    }
    if (!allNcPointsApproved) {
      showAlert({
        messageTitle: "Validation Error",
        messageContent: "Please Approve all NC control points before Submit & eSign.",
        confirmText: "Ok",
      });
      return;
    }
    if (auditEsignStatus.esignStatus === "NONE" && !requireCoverReport()) {
      return;
    }
    showAlert({
      messageTitle: "Confirm",
      messageContent: "Are you sure you want to submit and eSign the audit report?",
      confirmText: "Yes",
      closeText: "No",
      onConfirm: openAuditorsEsignPopup,
    });
  };

  const forwardToLicensee = () => {
    setLoading(true);
    AnnualAuditService.forwardNcToLicensee(ApplicantUserName)
      .then((response) => {
        showAlert({
          messageTitle: "Success",
          messageContent: response.data,
          confirmText: "Ok",
          onConfirm: () => navigate(LIST_PATH, { replace: true }),
        });
      })
      .catch((err) => showError(err, "Request failed. Please try again later."))
      .finally(() => setLoading(false));
  };

  const handleForwardToLicensee = () => {
    showAlert({
      messageTitle: "Confirm",
      messageContent: "Are you sure you want to forward the NCs to the licensee?",
      confirmText: "Yes",
      closeText: "No",
      onConfirm: forwardToLicensee,
    });
  };

  let controlCounter = 0;

  return (
    <>
      <LoaderProgress open={isLoading} />
      <FormWrapper headingText="NC Closure Report" wrapperWidth="100%">
        <Box component="form" noValidate onSubmit={handleSubmit}>
          <Typography variant="h5" sx={{ color: 'tracker.link', mt: 1, mb: 1 }}>
            NC Control List
          </Typography>
          {controlsLoadError ? (
            <Alert severity="info" sx={{ mb: 2 }}>
              {controlsLoadError}
            </Alert>
          ) : null}

          {allAuditControlList.map((criteria, criteriaIndex) => (
            <React.Fragment key={`criteria-${criteriaIndex}`}>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <Typography variant="h5" sx={{ color: 'tracker.link', flexGrow: 1 }}>
                    {`3.${criteriaIndex + 1}. ${criteria.auditCriteria}`}
                  </Typography>
                  <IconButton
                    onClick={() => handleToggle(criteriaIndex)}
                    disableRipple
                    sx={{ backgroundColor: 'primary.main', color: "white" }}
                  >
                    {open[criteriaIndex] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                  </IconButton>
                </Box>
                <Collapse in={open[criteriaIndex]}>
                  {criteria.auditSubCriteria?.map((subCriteria, subIndex) => {
                    controlCounter = 0;
                    return (
                      <React.Fragment key={`subCriteria-${subIndex}`}>
                        <Box sx={{ ml: 2, mt: 1, display: "flex", alignItems: "center" }}>
                          <Typography variant="h6" sx={{ color: 'tracker.link', mb: 2, flexGrow: 1 }}>
                            {`3.${criteriaIndex + 1}.${subIndex + 1}. ${subCriteria.auditSubCriteria}`}
                          </Typography>
                          <IconButton
                            onClick={() => handleToggleSubCriteria(criteriaIndex, subIndex)}
                            size="small"
                            disableRipple
                            sx={{ backgroundColor: "info.main", color: "white" }}
                          >
                            {openSubCriteria[`${criteriaIndex}-${subIndex}`] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                          </IconButton>
                        </Box>
                        <Collapse in={openSubCriteria[`${criteriaIndex}-${subIndex}`]}>
                          <NCTableContainer columns={13}>
                            <Table>
                              <TableHead>
                                <TableRow sx={{ backgroundColor: "tablecolor.main", color: 'tablecolor.text' }}>
                                  <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Control No.</TableCell>
                                  <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Control</TableCell>
                                  <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Audit Checks</TableCell>
                                  <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Control Type</TableCell>
                                  <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>References</TableCell>
                                  <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Compliance</TableCell>
                                  <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Document</TableCell>
                                  <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Remarks</TableCell>
                                  <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Action Taken Report</TableCell>
                                  <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Applicant Remarks</TableCell>
                                  <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Auditor Remarks</TableCell>
                                  <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>NC Closure Document</TableCell>
                                  <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Action</TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {subCriteria.auditParameterPayload?.map((parameter, paramIndex) => (
                                  <React.Fragment key={`parameter-${paramIndex}`}>
                                    <TableRow>
                                      <TableCell colSpan={13} sx={{ border: 0.5, fontWeight: "bold" }}>
                                        {parameter.auditParameter === "No Any Parameter Available" ? "" : parameter.auditParameter}
                                      </TableCell>
                                    </TableRow>
                                    {parameter.auditControlPayload?.map((control, controlIndex) => {
                                      controlCounter += 1;
                                      const parameterKey = `3.${criteriaIndex + 1}.${subIndex + 1}.${controlCounter}`;
                                      const masterId = String(control.auditControllId);
                                      const matchedData = applicantCriteria.find(
                                        (item) =>
                                          extractMasterControlId(item?.auditControlId) === masterId ||
                                          item?.auditControlId === `${parameterKey}-${control.auditControllId}`
                                      );
                                      const actionTakenData = applicantActionTaken.find((item) => {
                                        const auditControlId = item?.auditReportCriteriaEntity?.auditControlId;
                                        if (!auditControlId) {
                                          return false;
                                        }
                                        return (
                                          extractMasterControlId(auditControlId) === masterId ||
                                          auditControlId === `${parameterKey}-${control.auditControllId}`
                                        );
                                      });
                                      const complianceValue =
                                        complianceValues[parameterKey] ?? matchedData?.compliance ?? "";
                                      const savedClosure = actionTakenData?.auditorClosureDocument || "";
                                      const applicantRemarkText = actionTakenData?.remarks || auditNCReport.remarks || "";
                                      const applicantActionFile = actionTakenData?.actionReport || auditNCReport.ncs || "";
                                      const downloadApplicantFile = () => {
                                        if (actionTakenData?.actionReport) {
                                          downloadBlob(
                                            AnnualAuditService.viewApplicantActionTaken(actionTakenData.actionReport),
                                            actionTakenData.actionReport
                                          );
                                          return;
                                        }
                                        downloadBlob(
                                          AnnualAuditService.viewAuditNCReport(auditNCReport.ncs),
                                          auditNCReport.ncs
                                        );
                                      };

                                      return (
                                        <TableRow key={`control-${controlIndex}`}>
                                          <TableCell sx={{ border: 0.5 }}>{parameterKey}</TableCell>
                                          <TableCell sx={{ border: 0.5 }}>
                                            <div dangerouslySetInnerHTML={{ __html: control.auditControl }} />
                                          </TableCell>
                                          <TableCell sx={{ border: 0.5 }}>
                                            <div dangerouslySetInnerHTML={{ __html: control.auditCheck }} />
                                          </TableCell>
                                          <TableCell sx={{ border: 0.5 }}>{control.controlType}</TableCell>
                                          <TableCell sx={{ border: 0.5 }}>{control.references}</TableCell>
                                          <TableCell sx={{ border: 0.5 }}>
                                            {["Yes", "No", "N/A"].map((option) => (
                                              <FormControlLabel
                                                key={option}
                                                control={
                                                  <Radio
                                                    checked={complianceValue === option}
                                                    onChange={() => handleRadioChange(option, parameterKey)}
                                                    value={option}
                                                    name={`compliance-${parameterKey}`}
                                                    disabled={ncReviewRejected}
                                                  />
                                                }
                                                label={option}
                                              />
                                            ))}
                                          </TableCell>
                                          <TableCell sx={{ border: 0.5 }}>
                                            <DownloadButton fileName={matchedData?.document || ""} onClick={() =>
                                                downloadBlob(
                                                  AnnualAuditService.viewDocumentName(matchedData?.document || ""),
                                                  matchedData?.document || ""
                                                )
                                              } />
                                          </TableCell>
                                          <TableCell sx={{ border: 0.5 }}>{matchedData?.remarks}</TableCell>
                                          <TableCell sx={{ border: 0.5 }}>
                                            <DownloadButton fileName={applicantActionFile} onClick={downloadApplicantFile} />
                                          </TableCell>
                                          <TableCell sx={{ border: 0.5 }}>{applicantRemarkText}</TableCell>
                                          <TableCell sx={{ border: 0.5 }}>
                                            <TextField
                                              multiline
                                              rows={4}
                                              variant="outlined"
                                              value={auditorRemarksByControl[masterId] ?? ""}
                                              onChange={(e) => handleAuditorRemarksChange(masterId, e.target.value)}
                                              disabled={ncReviewRejected}
                                              fullWidth
                                              InputProps={{ style: { padding: "5px", width: "160px" } }}
                                            />
                                          </TableCell>
                                          <TableCell sx={{ border: 0.5 }}>
                                            <Button
                                              component="label"
                                              variant="contained"
                                              size="small"
                                              startIcon={<CloudUploadIcon />}
                                              disabled={ncReviewRejected}
                                            >
                                              Upload file
                                              <VisuallyHiddenInput
                                                type="file"
                                                accept="application/pdf"
                                                onChange={(event) => handleClosureFileChange(event, masterId)}
                                              />
                                            </Button>
                                            <Typography variant="body2" sx={{ mt: 1, maxWidth: 160, wordBreak: "break-word" }}>
                                              {closureFileNames[masterId] || savedClosure}
                                            </Typography>
                                            {savedClosure ? (
                                              <DownloadButton onClick={() =>
                                                  downloadBlob(
                                                    AnnualAuditService.viewAuditorClosureDocument(savedClosure),
                                                    savedClosure
                                                  )
                                                } />
                                            ) : null}
                                          </TableCell>
                                          <TableCell sx={{ border: 0.5 }}>
                                            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                                              <Button
                                                variant="contained" sx={{ ...approveButton }}
                                                disabled={ncReviewRejected}
                                                onClick={(e) =>
                                                  handleApproveData(
                                                    e,
                                                    `${parameterKey}-${control.auditControllId}`,
                                                    masterId,
                                                    complianceValue
                                                  )
                                                }
                                              >
                                                Approve
                                              </Button>
                                              <Button
                                                variant="contained" sx={{ ...rejectButton }}
                                                disabled={ncReviewRejected}
                                                onClick={(e) =>
                                                  handleRejectData(
                                                    e,
                                                    `${parameterKey}-${control.auditControllId}`,
                                                    masterId
                                                  )
                                                }
                                              >
                                                Rejected
                                              </Button>
                                            </Box>
                                          </TableCell>
                                        </TableRow>
                                      );
                                    })}
                                  </React.Fragment>
                                ))}
                              </TableBody>
                            </Table>
                          </NCTableContainer>
                        </Collapse>
                      </React.Fragment>
                    );
                  })}
                </Collapse>
              </Box>
            </React.Fragment>
          ))}

          <Typography variant="h5" sx={{ color: "tracker.link", mt: 4, mb: 1 }}>
            Upload Audit Report &amp; Annexures (Only PDF and Max allowed size 5 MB)
          </Typography>

          <Box sx={{ display: "flex", alignItems: "center", my: 1, flexWrap: "wrap", gap: 1 }}>
            <Typography variant="h6" sx={{ color: "tracker.link", mb: -1, width: "40%", minWidth: "min(250px, 100%)", mr: 1 }}>
              1. Audit Cover Report: <span style={{ color: "red" }}>*</span>
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <input
                accept="application/pdf"
                id={"auditCoverReport"}
                type="file"
                style={{ display: "none" }}
                disabled={ncReviewRejected}
                onChange={(e) => handleReportFileChange(e, "auditCoverReport")}
              />
              <label htmlFor={"auditCoverReport"}>
                <Button variant="contained" component="span" sx={{ minWidth: 140 }} disabled={ncReviewRejected}>
                  Choose File
                </Button>
              </label>
              {reportFiles["auditCoverReport"] && (
                <Typography variant="body2" noWrap>
                  {reportFiles["auditCoverReport"].name}
                </Typography>
              )}
            </Box>
          </Box>

          <Box sx={{ my: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
              <Typography variant="h6" sx={{ color: "tracker.link", flexGrow: 1 }}>
                2. Main Audit Report — Annexure A2 (Approved by Auditor Remarks):
              </Typography>
              <IconButton
                onClick={() => setShowAnnexureA2((prev) => !prev)}
                size="small"
                disableRipple
                sx={{ backgroundColor: "info.main", color: "white" }}
              >
                {showAnnexureA2 ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              </IconButton>
            </Box>
            <Collapse in={showAnnexureA2} unmountOnExit>
              <Box sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1, p: 1 }}>
                <AnnexureA2Main readOnly />
              </Box>
            </Collapse>
          </Box>

          <Box sx={{ my: 2 }}>
            <Typography variant="h6" sx={{ color: "tracker.link", mb: 1 }}>
              3. Annexure A2 — CA Details (filled by auditor, approved by CA):
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: "tablecolor.main", color: "tablecolor.text" }}>
                    <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Auditor Name</TableCell>
                    <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Certificate Type</TableCell>
                    <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Certificate Expiry</TableCell>
                    <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Certificate File</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {undertaking.auditorDesscription.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} sx={{ border: 0.5 }}>No auditor / CA details available.</TableCell>
                    </TableRow>
                  ) : (
                    undertaking.auditorDesscription.map((row, index) => (
                      <TableRow key={`auditor-${row.auditorDescriptionId || index}`}>
                        <TableCell sx={{ border: 0.5 }}>{row.auditorName || ""}</TableCell>
                        <TableCell sx={{ border: 0.5 }}>{row.certificateType || ""}</TableCell>
                        <TableCell sx={{ border: 0.5 }}>{formatDate(row.certificateExpiry || row.date)}</TableCell>
                        <TableCell sx={{ border: 0.5 }}>
                          {row.certificateName ? (
                            <DownloadButton
                              fileName={row.certificateName}
                              onClick={() =>
                                downloadStoredFile(AnnualAuditService.viewFile(row.auditorDescriptionId), row.certificateName)
                              }
                            />
                          ) : (
                            "—"
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>

          <Box sx={{ my: 2 }}>
            <Typography variant="h6" sx={{ color: "tracker.link", mb: 1 }}>
              4. Annexure A4 — Audit Schedule (filled by audit agency, approved by CA):
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: "tablecolor.main", color: "tablecolor.text" }}>
                    <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Audit Title</TableCell>
                    <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Description</TableCell>
                    <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Start Date</TableCell>
                    <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>End Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {undertaking.auditScope.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} sx={{ border: 0.5 }}>No audit schedule available.</TableCell>
                    </TableRow>
                  ) : (
                    undertaking.auditScope.map((row, index) => (
                      <TableRow key={`scope-${row.auditScopeId || index}`}>
                        <TableCell sx={{ border: 0.5 }}>{row.auditTitle || ""}</TableCell>
                        <TableCell sx={{ border: 0.5 }}>{row.description || ""}</TableCell>
                        <TableCell sx={{ border: 0.5 }}>{formatDate(row.startDate)}</TableCell>
                        <TableCell sx={{ border: 0.5 }}>{formatDate(row.endDate)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>

          {ANNEXURE_UPLOADS.map(({ label, key, number }) => (
            <React.Fragment key={key}>
          <Box sx={{ display: "flex", alignItems: "center", my: 1, flexWrap: "wrap", gap: 1 }}>
              <Typography variant="h6" sx={{ color: "tracker.link", mb: -1, width: "40%", minWidth: "min(250px, 100%)", mr: 1 }}>
                {`${number}. ${label}:`}
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <input
                  accept="application/pdf"
                  id={key}
                  type="file"
                  style={{ display: "none" }}
                  disabled={ncReviewRejected}
                  onChange={(e) => handleReportFileChange(e, key)}
                />
                <label htmlFor={key}>
                  <Button variant="contained" component="span" sx={{ minWidth: 140 }} disabled={ncReviewRejected}>
                    Choose File
                  </Button>
                </label>
                {reportFiles[key] && (
                  <Typography variant="body2" noWrap>
                    {reportFiles[key].name}
                  </Typography>
                )}
              </Box>
            </Box>
            </React.Fragment>
          ))}

          <Box sx={{ display: "flex", alignItems: "center", my: 1, flexWrap: "wrap", gap: 1 }}>
            <Typography variant="h6" sx={{ color: "tracker.link", mb: -1, width: "40%", minWidth: "min(250px, 100%)", mr: 1 }}>
              8. Annexure VIII — Auditor Undertaking:
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Button
                variant="contained"
                sx={{ minWidth: 140 }}
                disabled={!undertaking.undertakingFileName}
                onClick={() =>
                  downloadStoredFile(AnnualAuditService.viewFiles(undertaking.undertakingFileName), undertaking.undertakingFileName)
                }
              >
                Download File
              </Button>
              <Typography variant="body2" color={undertaking.undertakingFileName ? "text.primary" : "text.secondary"} noWrap>
                {undertaking.undertakingFileName || "No undertaking file on record"}
              </Typography>
            </Box>
          </Box>

          {auditEsignStatus.esignStatus === "COMPLETED" && (
            <Alert severity="success" sx={{ mt: 3 }}>
              Annual audit report eSign is complete. The report is with the licensee for acceptance.
            </Alert>
          )}
          {!awaitingVerification && auditEsignStatus.esignStatus !== "COMPLETED" && (
            <Alert severity="info" sx={{ mt: 3 }}>
              This audit is no longer awaiting NC verification by the auditor
              {auditEsignStatus.scheduleStatus ? ` (current status: ${auditEsignStatus.scheduleStatus})` : ""}, so
              the report cannot be submitted or eSigned from this page.
            </Alert>
          )}
          {auditEsignStatus.esignStatus === "PENDING" && (
            <Alert severity="warning" sx={{ mt: 3 }}>
              eSign of the annual audit report is pending for some auditors. Use Retry eSign to continue signing.
            </Alert>
          )}

          <Grid container justifyContent="center" sx={{ mt: 4 }}>
            <Grid item>
              <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", justifyContent: "center" }}>
                <Button
                  type="button"
                  variant="contained"
                  color="primary"
                  sx={{ minWidth: "120px", px: 2 }}
                  onClick={handleForwardToLicensee}
                  disabled={!ncReviewRejected || !awaitingVerification}
                >
                  Forward To Licensee
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  color="secondary"
                  sx={{ minWidth: "120px", px: 2 }}
                  disabled={submitEsignDisabled}
                >
                  Submit &amp; eSign
                </Button>
                {auditEsignStatus.canRetryEsign && (
                  <Button
                    type="button"
                    variant="outlined"
                    color="warning"
                    sx={{ minWidth: "120px", px: 2 }}
                    onClick={handleSubmit}
                    disabled={submitEsignDisabled}
                  >
                    Retry eSign
                  </Button>
                )}
                <Button
                  type="button"
                  variant="contained"
                  disabled={ncReviewRejected}
                  onClick={handleReset}
                  sx={{ ...rejectButton, minWidth: "120px" }}
                >
                  Reset
                </Button>
              </Box>
              {!allNcPointsApproved && !ncReviewRejected && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, textAlign: "center" }}>
                  Approve all NC control points to enable Submit &amp; eSign.
                </Typography>
              )}
              <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
                <Button
                  type="button"
                  variant="outlined"
                  color="primary"
                  sx={{ minWidth: "120px", px: 2 }}
                  onClick={handlePreview}
                  disabled={ncReviewRejected}
                >
                  Preview
                </Button>
              </Box>
            </Grid>
          </Grid>
        </Box>
      </FormWrapper>
    </>
  );
};

export default ActionTakenByApplicant;
